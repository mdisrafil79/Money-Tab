"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import {
  defaultIncomeCategories,
  defaultExpenseCategories,
  defaultAccounts,
} from "@/lib/categories";
import { canRepayLoan } from "@/lib/calculations";

const MoneyContext = createContext();

const STORAGE_KEY = "money-manager-data";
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
const storeListeners = new Set();

function notifyStore() {
  storeListeners.forEach((listener) => listener());
}

function persistSnapshot(data) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        transactions: data.transactions,
        transfers: data.transfers,
        loans: data.loans,
        deposits: data.deposits,
        accounts: data.accounts,
        incomeCategories: data.incomeCategories,
        expenseCategories: data.expenseCategories,
      })
    );
    return true;
  } catch (error) {
    console.error("Unable to save Money Tab data to local storage.", error);
    return false;
  }
}

function withoutDemoRows(rows, demoIds) {
  if (!Array.isArray(rows)) return [];
  return rows.filter((row) => row && !demoIds.has(row.id));
}

function validRows(rows, isValidRow) {
  if (!Array.isArray(rows)) return false;
  const ids = new Set();
  return rows.every((row) => {
    if (!isValidRow(row) || ids.has(row.id)) return false;
    ids.add(row.id);
    return true;
  });
}

function isValidBackup(data) {
  const isRecord = (value) => value && typeof value === "object" && !Array.isArray(value);
  const hasId = (row) => isRecord(row) && typeof row.id === "string" && row.id.length > 0;
  const hasDate = (row) => typeof row.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(row.date);
  const hasPositiveAmount = (row) =>
    Number.isFinite(Number(row.amount)) && Number(row.amount) > 0;
  const validCategory = (row) =>
    hasId(row) &&
    (row.type === "income" || row.type === "expense") &&
    typeof row.icon === "string" &&
    typeof row.color === "string";

  return (
    data?.format === "money-tab-backup" &&
    data.version === 1 &&
    validRows(
      data.transactions,
      (row) =>
        hasId(row) &&
        (row.type === "income" || row.type === "expense") &&
        hasPositiveAmount(row) &&
        typeof row.categoryId === "string" &&
        typeof row.accountId === "string" &&
        hasDate(row)
    ) &&
    validRows(
      data.transfers,
      (row) =>
        hasId(row) &&
        hasPositiveAmount(row) &&
        typeof row.fromAccountId === "string" &&
        typeof row.toAccountId === "string" &&
        row.fromAccountId !== row.toAccountId &&
        hasDate(row)
    ) &&
    validRows(
      data.loans,
      (row) =>
        hasId(row) &&
        (row.type === "given" || row.type === "taken") &&
        typeof row.personName === "string" &&
        hasPositiveAmount(row) &&
        Number.isFinite(Number(row.repaid || 0)) &&
        typeof row.accountId === "string" &&
        hasDate(row) &&
        typeof row.returnDate === "string"
    ) &&
    validRows(
      data.deposits ?? [],
      (row) =>
        hasId(row) &&
        typeof row.name === "string" &&
        hasPositiveAmount(row) &&
        typeof row.accountId === "string" &&
        hasDate(row)
    ) &&
    validRows(
      data.accounts,
      (row) =>
        hasId(row) &&
        typeof row.name === "string" &&
        typeof row.type === "string" &&
        typeof row.icon === "string" &&
        Number.isFinite(Number(row.openingBalance))
    ) &&
    validRows(data.incomeCategories, (row) => validCategory(row) && row.type === "income") &&
    validRows(data.expenseCategories, (row) => validCategory(row) && row.type === "expense")
  );
}

function readStoredData() {
  if (typeof window === "undefined") return null;
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (!stored || typeof stored !== "object") return null;
    return {
      ...EMPTY_DATA,
      ...stored,
      transactions: withoutDemoRows(stored.transactions, DEMO_IDS.transactions),
      transfers: withoutDemoRows(stored.transfers, DEMO_IDS.transfers),
      loans: withoutDemoRows(stored.loans, DEMO_IDS.loans),
      deposits: withoutDemoRows(stored.deposits, DEMO_IDS.deposits),
      accounts: Array.isArray(stored.accounts) ? stored.accounts : defaultAccounts,
      incomeCategories: Array.isArray(stored.incomeCategories)
        ? stored.incomeCategories
        : defaultIncomeCategories,
      expenseCategories: Array.isArray(stored.expenseCategories)
        ? stored.expenseCategories
        : defaultExpenseCategories,
      storageError: false,
    };
  } catch {
    return null;
  }
}

function initializeStore() {
  if (isStoreInitialized || typeof window === "undefined") return;
  const stored = readStoredData();
  isStoreInitialized = true;
  if (stored) {
    clientSnapshot = stored;
    if (!persistSnapshot(stored)) clientSnapshot = { ...stored, storageError: true };
  }
  notifyStore();
}

function subscribeToStore(listener) {
  storeListeners.add(listener);
  initializeStore();
  return () => storeListeners.delete(listener);
}

function updateStore(updater) {
  if (!isStoreInitialized && typeof window !== "undefined") initializeStore();
  const next = updater(clientSnapshot);
  if (next === clientSnapshot) return true;
  clientSnapshot = { ...next, storageError: false };
  const persisted =
    typeof window === "undefined" || persistSnapshot(clientSnapshot);
  if (!persisted) {
    clientSnapshot = { ...clientSnapshot, storageError: true };
  }
  notifyStore();
  return persisted;
}

export function MoneyProvider({ children }) {
  const data = useSyncExternalStore(
    subscribeToStore,
    () => clientSnapshot,
    () => EMPTY_DATA
  );
  const {
    transactions,
    transfers,
    loans,
    deposits,
    accounts,
    incomeCategories,
    expenseCategories,
    storageError,
  } = data;

  const allCategories = [...incomeCategories, ...expenseCategories];

  function addTransaction(data) {
    updateStore((prev) => ({
      ...prev,
      transactions: [
        { ...data, id: Date.now().toString(), bookmarked: false },
        ...prev.transactions,
      ],
    }));
  }

  function deleteTransaction(id) {
    updateStore((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((transaction) => transaction.id !== id),
    }));
  }

  function updateTransaction(id, data) {
    updateStore((prev) => ({
      ...prev,
      transactions: prev.transactions.map((transaction) =>
        transaction.id === id ? { ...transaction, ...data } : transaction
      ),
    }));
  }

  function toggleBookmark(id) {
    updateStore((prev) => ({
      ...prev,
      transactions: prev.transactions.map((transaction) =>
        transaction.id === id
          ? { ...transaction, bookmarked: !transaction.bookmarked }
          : transaction
      ),
    }));
  }

  function addTransfer(data) {
    updateStore((prev) => ({
      ...prev,
      transfers: [{ ...data, id: Date.now().toString() }, ...prev.transfers],
    }));
  }

  function addLoan(data) {
    updateStore((prev) => ({
      ...prev,
      loans: [{ ...data, id: Date.now().toString(), repaid: 0 }, ...prev.loans],
    }));
  }

  function addDeposit(data) {
    updateStore((prev) => ({
      ...prev,
      deposits: [{ ...data, id: Date.now().toString() }, ...prev.deposits],
    }));
  }

  function deleteDeposit(id) {
    updateStore((prev) => ({
      ...prev,
      deposits: prev.deposits.filter((deposit) => deposit.id !== id),
    }));
  }

  function updateDeposit(id, data) {
    updateStore((prev) => ({
      ...prev,
      deposits: prev.deposits.map((deposit) =>
        deposit.id === id ? { ...deposit, ...data } : deposit
      ),
    }));
  }

  function updateLoan(id, data) {
    updateStore((prev) => ({
      ...prev,
      loans: prev.loans.map((loan) => (loan.id === id ? { ...loan, ...data } : loan)),
    }));
  }

  function deleteLoan(id) {
    updateStore((prev) => ({
      ...prev,
      loans: prev.loans.filter((loan) => loan.id !== id),
    }));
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
    }));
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

  function importBackup(data) {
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
    return persisted ? true : "storage-error";
  }

  function addAccount(data) {
    updateStore((prev) => ({
      ...prev,
      accounts: [...prev.accounts, { ...data, id: Date.now().toString() }],
    }));
  }

  // ইউজার নিজে Category বানালে
  function addCategory(type, name) {
    const newCategory = {
      id: Date.now().toString(),
      name,
      type,
      icon: "🏷️",
      color: "#64748b",
    };
    updateStore((prev) =>
      type === "income"
        ? { ...prev, incomeCategories: [...prev.incomeCategories, newCategory] }
        : { ...prev, expenseCategories: [...prev.expenseCategories, newCategory] }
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