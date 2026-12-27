"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  defaultIncomeCategories,
  defaultExpenseCategories,
  defaultAccounts,
} from "@/lib/categories";

const MoneyContext = createContext();

const STORAGE_KEY = "money-manager-data";
const DEMO_IDS = {
  transactions: new Set(["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8", "t9", "t10"]),
  transfers: new Set(["tr1"]),
  loans: new Set(["l1", "l2"]),
};

function withoutDemoRows(rows, demoIds) {
  if (!Array.isArray(rows)) return [];
  return rows.filter((row) => row && !demoIds.has(row.id));
}

function readStoredData() {
  if (typeof window === "undefined") return null;
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (!stored || typeof stored !== "object") return null;
    return {
      ...stored,
      transactions: withoutDemoRows(stored.transactions, DEMO_IDS.transactions),
      transfers: withoutDemoRows(stored.transfers, DEMO_IDS.transfers),
      loans: withoutDemoRows(stored.loans, DEMO_IDS.loans),
    };
  } catch {
    return null;
  }
}

export function MoneyProvider({ children }) {
  const [initialData] = useState(readStoredData);
  const [transactions, setTransactions] = useState(initialData?.transactions || []);
  const [transfers, setTransfers] = useState(initialData?.transfers || []);
  const [loans, setLoans] = useState(initialData?.loans || []);
  const [accounts, setAccounts] = useState(initialData?.accounts || defaultAccounts);
  const [incomeCategories, setIncomeCategories] = useState(initialData?.incomeCategories || defaultIncomeCategories);
  const [expenseCategories, setExpenseCategories] = useState(initialData?.expenseCategories || defaultExpenseCategories);

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        transactions,
        transfers,
        loans,
        accounts,
        incomeCategories,
        expenseCategories,
      })
    );
  }, [transactions, transfers, loans, accounts, incomeCategories, expenseCategories]);

  const allCategories = [...incomeCategories, ...expenseCategories];

  function addTransaction(data) {
    setTransactions((prev) => [
      { ...data, id: Date.now().toString(), bookmarked: false },
      ...prev,
    ]);
  }

  function deleteTransaction(id) {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }

  function updateTransaction(id, data) {
    setTransactions((prev) =>
      prev.map((transaction) =>
        transaction.id === id ? { ...transaction, ...data } : transaction
      )
    );
  }

  function toggleBookmark(id) {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, bookmarked: !t.bookmarked } : t))
    );
  }

  function addTransfer(data) {
    setTransfers((prev) => [{ ...data, id: Date.now().toString() }, ...prev]);
  }

  function addLoan(data) {
    setLoans((prev) => [
      { ...data, id: Date.now().toString(), repaid: 0 },
      ...prev,
    ]);
  }

  function updateLoan(id, data) {
    setLoans((prev) =>
      prev.map((loan) => (loan.id === id ? { ...loan, ...data } : loan))
    );
  }

  function deleteLoan(id) {
    setLoans((prev) => prev.filter((loan) => loan.id !== id));
  }

  function repayLoan(id, amount) {
    setLoans((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, repaid: Number(l.repaid || 0) + Number(amount) } : l
      )
    );
  }

  function addAccount(data) {
    setAccounts((prev) => [...prev, { ...data, id: Date.now().toString() }]);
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
    if (type === "income") setIncomeCategories((prev) => [...prev, newCategory]);
    else setExpenseCategories((prev) => [...prev, newCategory]);
    return newCategory;
  }

  return (
    <MoneyContext.Provider
      value={{
        transactions,
        transfers,
        loans,
        accounts,
        incomeCategories,
        expenseCategories,
        allCategories,
        addTransaction,
        deleteTransaction,
        updateTransaction,
        toggleBookmark,
        addTransfer,
        addLoan,
        updateLoan,
        deleteLoan,
        repayLoan,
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