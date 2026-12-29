"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import {
  defaultIncomeCategories,
  defaultExpenseCategories,
  defaultAccounts,
} from "@/lib/categories";
import { canRepayLoan } from "@/lib/calculations";
import { isValidMoneyData } from "@/lib/money-data";
import { authClient } from "@/lib/auth-client";
import { useLanguage } from "@/context/LanguageContext";
import { showToast } from "@/components/ui/Toast";

const MoneyContext = createContext();

const DEMO_IDS = {
  transactions: new Set(["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8", "t9", "t10"]),
  transfers: new Set(["tr1"]),
  loans: new Set(["l1", "l2"]),
  deposits: new Set(),
};
const EMPTY_DATA = {
  transactions: [],
  transfers: [],
  loans: [],
  deposits: [],
  accounts: defaultAccounts,
  incomeCategories: defaultIncomeCategories,
  expenseCategories: defaultExpenseCategories,
  storageError: false,
};
let clientSnapshot = EMPTY_DATA;
let isStoreInitialized = false;
let activeUserId = null;
let writeQueue = Promise.resolve();
let loadGeneration = 0;
const storeListeners = new Set();

function createId() {
  return globalThis.crypto?.randomUUID?.() || Date.now().toString();
}

function notifyStore() {
  storeListeners.forEach((listener) => listener());
}

function withoutDemoRows(rows, demoIds) {
  if (!Array.isArray(rows)) return [];
  return rows.filter((row) => row && !demoIds.has(row.id));
}

function isValidBackup(data) {
  return (
    data?.format === "money-tab-backup" &&
    data.version === 1 &&
    isValidMoneyData(data)
  );
}

function subscribeToStore(listener) {
  storeListeners.add(listener);
  return () => storeListeners.delete(listener);
}

function toRemoteData(data) {
  return {
    transactions: data.transactions,
    transfers: data.transfers,
    loans: data.loans,
    deposits: data.deposits,
    accounts: data.accounts,
    incomeCategories: data.incomeCategories,
    expenseCategories: data.expenseCategories,
  };
}

function persistSnapshot(data, userId) {
  const snapshot = toRemoteData(data);
  writeQueue = writeQueue
    .catch(() => {})
    .then(async () => {
      const response = await fetch("/api/money-data", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-money-user-id": userId,
        },
        body: JSON.stringify(snapshot),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || "Unable to save your data.");
      }

      if (activeUserId === userId && clientSnapshot.storageError) {
        clientSnapshot = { ...clientSnapshot, storageError: false };
        notifyStore();
      }
      return true;
    })
    .catch((error) => {
      console.error("Unable to save Money Tab data to MongoDB.", error);
      if (activeUserId === userId) {
        clientSnapshot = { ...clientSnapshot, storageError: true };
        notifyStore();
      }
      return false;
    });
  return writeQueue;
}

function persistOperation(operation, userId) {
  writeQueue = writeQueue
    .catch(() => {})
    .then(async () => {
      const response = await fetch("/api/money-data", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-money-user-id": userId,
        },
        body: JSON.stringify(operation),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || "Unable to save your data.");
      }

      if (activeUserId === userId && clientSnapshot.storageError) {
        clientSnapshot = { ...clientSnapshot, storageError: false };
        notifyStore();
      }
      return true;
    })
    .catch((error) => {
      console.error("Unable to update Money Tab data in MongoDB.", error);
      if (activeUserId === userId) {
        clientSnapshot = { ...clientSnapshot, storageError: true };
        notifyStore();
      }
      return false;
    });
  return writeQueue;
}

function updateStore(updater, operation) {
  if (!isStoreInitialized || !activeUserId) return false;
  const next = updater(clientSnapshot);
  if (next === clientSnapshot) return true;
  clientSnapshot = { ...next, storageError: false };
  const userId = activeUserId;
  if (operation) void persistOperation(operation, userId);
  else void persistSnapshot(clientSnapshot, userId);
  notifyStore();
  return true;
}

export function MoneyProvider({ children }) {
  const { t } = useLanguage();
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id || null;
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [loadState, setLoadState] = useState({
    userId: null,
    attempt: -1,
    status: "idle",
  });
  const loadError =
    Boolean(userId) &&
    loadState.userId === userId &&
    loadState.attempt === loadAttempt &&
    loadState.status === "error";
  const isLoading =
    isPending ||
    (Boolean(userId) &&
      !loadError &&
      (!isStoreInitialized ||
        loadState.userId !== userId ||
        loadState.attempt !== loadAttempt ||
        loadState.status !== "ready"));
  const data = useSyncExternalStore(
    subscribeToStore,
    () => clientSnapshot,
    () => EMPTY_DATA
  );
  const visibleData =
    userId && activeUserId === userId ? data : EMPTY_DATA;

  useEffect(() => {
    const generation = ++loadGeneration;
    if (isPending) {
      activeUserId = null;
      isStoreInitialized = false;
      clientSnapshot = EMPTY_DATA;
      notifyStore();
      return;
    }

    activeUserId = userId;
    isStoreInitialized = false;
    clientSnapshot = EMPTY_DATA;
    notifyStore();

    if (!userId) {
      return;
    }

    fetch("/api/money-data", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          const result = await response.json().catch(() => null);
          throw new Error(result?.error || "Unable to load your data.");
        }
        return response.json();
      })
      .then(({ data: storedData }) => {
        if (generation !== loadGeneration || activeUserId !== userId) return;
        const loadedData = {
          ...EMPTY_DATA,
          ...storedData,
          deposits: Array.isArray(storedData.deposits) ? storedData.deposits : [],
          accounts:
            Array.isArray(storedData.accounts) && storedData.accounts.length > 0
              ? storedData.accounts
              : defaultAccounts,
          incomeCategories:
            Array.isArray(storedData.incomeCategories) &&
            storedData.incomeCategories.length > 0
              ? storedData.incomeCategories
              : defaultIncomeCategories,
          expenseCategories:
            Array.isArray(storedData.expenseCategories) &&
            storedData.expenseCategories.length > 0
              ? storedData.expenseCategories
              : defaultExpenseCategories,
          storageError: false,
        };
        const isNewUser = Object.values(storedData).every(
          (rows) => Array.isArray(rows) && rows.length === 0
        );
        if (!isValidMoneyData(loadedData)) {
          throw new Error("The stored money data is invalid.");
        }
        clientSnapshot = loadedData;
        isStoreInitialized = true;
        if (isNewUser) void persistSnapshot(loadedData, userId);
        setLoadState({ userId, attempt: loadAttempt, status: "ready" });
        notifyStore();
      })
      .catch((error) => {
        console.error("Unable to load Money Tab data from MongoDB.", error);
        if (generation !== loadGeneration || activeUserId !== userId) return;
        setLoadState({ userId, attempt: loadAttempt, status: "error" });
      });

    return () => {
      if (generation === loadGeneration) loadGeneration += 1;
    };
  }, [isPending, userId, loadAttempt]);

  useEffect(() => {
    if (data.storageError) showToast(t.storageError, "error");
  }, [data.storageError, t.storageError]);

  function retryLoad() {
    setLoadAttempt((attempt) => attempt + 1);
  }

  const {
    transactions,
    transfers,
    loans,
    deposits,
    accounts,
    incomeCategories,
    expenseCategories,
    storageError,
  } = visibleData;

  const allCategories = [...incomeCategories, ...expenseCategories];

  function addTransaction(data) {
    const transaction = { ...data, id: createId(), bookmarked: false };
    updateStore((prev) => ({
      ...prev,
      transactions: [transaction, ...prev.transactions],
    }), { action: "insert", collection: "transactions", record: transaction });
  }

  function deleteTransaction(id) {
    updateStore((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((transaction) => transaction.id !== id),
    }), { action: "delete", collection: "transactions", id });
  }

  function updateTransaction(id, data) {
    updateStore((prev) => ({
      ...prev,
      transactions: prev.transactions.map((transaction) =>
        transaction.id === id ? { ...transaction, ...data } : transaction
      ),
    }), { action: "update", collection: "transactions", id, changes: data });
  }

  function toggleBookmark(id) {
    const transaction = clientSnapshot.transactions.find((item) => item.id === id);
    if (!transaction) return;
    const bookmarked = !transaction.bookmarked;
    updateStore((prev) => ({
      ...prev,
      transactions: prev.transactions.map((transaction) =>
        transaction.id === id
          ? { ...transaction, bookmarked }
          : transaction
      ),
    }), {
      action: "update",
      collection: "transactions",
      id,
      changes: { bookmarked },
    });
  }

  function addTransfer(data) {
    const transfer = { ...data, id: createId() };
    updateStore((prev) => ({
      ...prev,
      transfers: [transfer, ...prev.transfers],
    }), { action: "insert", collection: "transfers", record: transfer });
  }

  function addLoan(data) {
    const loan = { ...data, id: createId(), repaid: 0 };
    updateStore((prev) => ({
      ...prev,
      loans: [loan, ...prev.loans],
    }), { action: "insert", collection: "loans", record: loan });
  }

  function addDeposit(data) {
    const deposit = { ...data, id: createId() };
    updateStore((prev) => ({
      ...prev,
      deposits: [deposit, ...prev.deposits],
    }), { action: "insert", collection: "deposits", record: deposit });
  }

  function deleteDeposit(id) {
    updateStore((prev) => ({
      ...prev,
      deposits: prev.deposits.filter((deposit) => deposit.id !== id),
    }), { action: "delete", collection: "deposits", id });
  }

  function updateDeposit(id, data) {
    updateStore((prev) => ({
      ...prev,
      deposits: prev.deposits.map((deposit) =>
        deposit.id === id ? { ...deposit, ...data } : deposit
      ),
    }), { action: "update", collection: "deposits", id, changes: data });
  }

  function updateLoan(id, data) {
    updateStore((prev) => ({
      ...prev,
      loans: prev.loans.map((loan) => (loan.id === id ? { ...loan, ...data } : loan)),
    }), { action: "update", collection: "loans", id, changes: data });
  }

  function deleteLoan(id) {
    updateStore((prev) => ({
      ...prev,
      loans: prev.loans.filter((loan) => loan.id !== id),
    }), { action: "delete", collection: "loans", id });
  }

  function repayLoan(id, amount) {
    const repayment = Number(amount);
    const loan = clientSnapshot.loans.find((item) => item.id === id);
    if (!loan || !canRepayLoan(loan, repayment)) {
      return false;
    }
    updateStore((prev) => ({
      ...prev,
      loans: prev.loans.map((item) =>
        item.id === id
          ? {
              ...item,
              repaid: Math.min(
                Number(item.amount),
                Number(item.repaid || 0) + repayment
              ),
            }
          : item
      ),
    }), {
      action: "update",
      collection: "loans",
      id,
      changes: {
          repaid: Math.min(
            Number(loan.amount),
            Number(loan.repaid || 0) + repayment
          ),
      },
    });
    return true;
  }

  function createBackup() {
    return {
      format: "money-tab-backup",
      version: 1,
      transactions,
      transfers,
      loans,
      deposits,
      accounts,
      incomeCategories,
      expenseCategories,
    };
  }

  async function importBackup(data) {
    if (!isValidBackup(data)) return false;

    const persisted = updateStore(() => ({
      transactions: withoutDemoRows(data.transactions, DEMO_IDS.transactions),
      transfers: withoutDemoRows(data.transfers, DEMO_IDS.transfers),
      loans: withoutDemoRows(data.loans, DEMO_IDS.loans),
      deposits: withoutDemoRows(data.deposits, DEMO_IDS.deposits),
      accounts: data.accounts,
      incomeCategories: data.incomeCategories,
      expenseCategories: data.expenseCategories,
      storageError: false,
    }));
    if (!persisted) return "storage-error";
    return (await writeQueue) ? true : "storage-error";
  }

  function addAccount(data) {
    const account = { ...data, id: createId() };
    updateStore((prev) => ({
      ...prev,
      accounts: [...prev.accounts, account],
    }), { action: "insert", collection: "accounts", record: account });
  }

  // ইউজার নিজে Category বানালে
  function addCategory(type, name) {
    const newCategory = {
      id: createId(),
      name,
      type,
      icon: "🏷️",
      color: "#64748b",
    };
    updateStore(
      (prev) =>
        type === "income"
          ? { ...prev, incomeCategories: [...prev.incomeCategories, newCategory] }
          : { ...prev, expenseCategories: [...prev.expenseCategories, newCategory] },
      {
        action: "insert",
        collection: type === "income" ? "incomeCategories" : "expenseCategories",
        record: newCategory,
      }
    );
    return newCategory;
  }

  return (
    <MoneyContext.Provider
      value={{
        transactions,
        transfers,
        loans,
        deposits,
        accounts,
        incomeCategories,
        expenseCategories,
        allCategories,
        storageError,
        isLoading,
        loadError,
        retryLoad,
        addTransaction,
        deleteTransaction,
        updateTransaction,
        toggleBookmark,
        addTransfer,
        addLoan,
        updateLoan,
        deleteLoan,
        repayLoan,
        addDeposit,
        deleteDeposit,
        updateDeposit,
        createBackup,
        importBackup,
        addAccount,
        addCategory,
      }}
    >
      {children}
    </MoneyContext.Provider>
  );
}

export function useMoney() {
  return useContext(MoneyContext);
}