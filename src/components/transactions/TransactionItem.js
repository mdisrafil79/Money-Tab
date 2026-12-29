"use client";

import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { findCategory, getCategoryName } from "@/lib/categories";
import { formatSignedMoney, formatDate } from "@/lib/format";
import Modal from "@/components/ui/Modal";
import { showToast } from "@/components/ui/Toast";
import { useRequireAuth } from "@/lib/useRequireAuth";

export default function TransactionItem({ transaction }) {
  const { t, language } = useLanguage();
  const { requireSignIn } = useRequireAuth();
  const {
    allCategories,
    incomeCategories,
    expenseCategories,
    accounts,
    toggleBookmark,
    updateTransaction,
    deleteTransaction,
  } = useMoney();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);

  const category = findCategory(allCategories, transaction.categoryId);
  const account = accounts.find((a) => a.id === transaction.accountId);
  const formCategories =
    form?.type === "income" ? incomeCategories : expenseCategories;

  function startEditing() {
    if (!requireSignIn()) return;
    setForm({
      type: transaction.type,
      date: transaction.date,
      amount: String(transaction.amount),
      categoryId: transaction.categoryId,
      accountId: transaction.accountId,
      notes: transaction.notes || "",
      description: transaction.description || "",
    });
    setEditing(true);
  }

  function saveEdit(event) {
    event.preventDefault();
    if (!requireSignIn()) return;
    updateTransaction(transaction.id, {
      ...form,
      amount: Number(form.amount),
    });
    setEditing(false);
  }

  function removeTransaction() {
    if (!requireSignIn()) return;
    deleteTransaction(transaction.id);
    showToast(t.transactionDeleted);
  }

  return (
    <div className="flex items-center gap-3 bg-white rounded-[14px] px-4 py-3.5 border border-[#edf1ee]">
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center text-lg shrink-0"
        style={{ backgroundColor: `${category?.color || "#64748b"}16`, color: category?.color || "#64748b" }}
      >
        {category?.icon || "🏷️"}
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm truncate">
          {transaction.notes || getCategoryName(category, t)}
        </p>
        <p className="text-xs text-gray-500 truncate">
          {getCategoryName(category, t)} · {account?.name} ·{" "}
          {formatDate(transaction.date, language)}
        </p>
        {transaction.description && (
          <p className="text-xs text-gray-400 truncate">
            {transaction.description}
          </p>
        )}
      </div>

      <p
        className={`font-bold text-sm shrink-0 ${
          transaction.type === "income" ? "text-green-600" : "text-red-500"
        }`}
      >
        {formatSignedMoney(transaction.amount, transaction.type)}
      </p>

      <button
        type="button"
        onClick={startEditing}
        className="text-xs font-semibold text-[#52756a] hover:text-[#123f43]"
        title={t.edit}
      >
        {t.edit}
      </button>
      <button
        type="button"
        onClick={removeTransaction}
        className="text-xs font-semibold text-red-500 hover:text-red-700"
        title={t.delete}
      >
        {t.delete}
      </button>
      <button
        type="button"
        onClick={() => {
          if (requireSignIn()) toggleBookmark(transaction.id);
        }}
        className={`text-lg shrink-0 ${transaction.bookmarked ? "text-amber-400" : "text-[#b8c1bc]"}`}
        title={t.bookmarks}
      >
        {transaction.bookmarked ? "⭐" : "☆"}
      </button>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        ariaLabel={t.editTransaction}
      >
        {form && (
          <form onSubmit={saveEdit} className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">{t.editTransaction}</h2>
            <label className="text-xs font-bold text-gray-500">{t.type}</label>
            <select
              value={form.type}
              onChange={(event) => {
                const nextType = event.target.value;
                const nextCategories =
                  nextType === "income" ? incomeCategories : expenseCategories;
                setForm({
                  ...form,
                  type: nextType,
                  categoryId: nextCategories[0]?.id || "",
                });
              }}
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            >
              <option value="income">{t.income}</option>
              <option value="expense">{t.expense}</option>
            </select>
            <label className="text-xs font-bold text-gray-500">{t.date}</label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(event) =>
                setForm({ ...form, date: event.target.value })
              }
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            />
            <label className="text-xs font-bold text-gray-500">{t.amount}</label>
            <input
              type="number"
              required
              min="1"
              value={form.amount}
              onChange={(event) =>
                setForm({ ...form, amount: event.target.value })
              }
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            />
            <label className="text-xs font-bold text-gray-500">{t.category}</label>
            <select
              required
              value={form.categoryId}
              onChange={(event) =>
                setForm({ ...form, categoryId: event.target.value })
              }
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            >
              {formCategories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.icon} {getCategoryName(item, t)}
                </option>
              ))}
            </select>
            <label className="text-xs font-bold text-gray-500">{t.accountType}</label>
            <select
              value={form.accountId}
              onChange={(event) =>
                setForm({ ...form, accountId: event.target.value })
              }
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            >
              {accounts.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.icon} {item.name}
                </option>
              ))}
            </select>
            <label className="text-xs font-bold text-gray-500">{t.notes}</label>
            <input
              value={form.notes}
              onChange={(event) =>
                setForm({ ...form, notes: event.target.value })
              }
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            />
            <label className="text-xs font-bold text-gray-500">{t.description}</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2.5 rounded-lg text-sm text-gray-600"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-lg bg-[#123f43] text-white text-sm font-bold"
              >
                {t.save}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}