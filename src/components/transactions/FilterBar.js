"use client";

import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { getCategoryName } from "@/lib/categories";

export default function FilterBar({ filters, setFilters }) {
  const { t } = useLanguage();
  const { allCategories, accounts } = useMoney();

  const selectClass =
    "bg-white border border-[#edf1ee] rounded-lg px-3 py-2.5 text-xs flex-1 min-w-[8rem]";

  return (
    <div className="flex flex-col gap-3 bg-white rounded-[14px] border border-[#e8edea] p-4">
      <input
        type="text"
        value={filters.search}
        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        placeholder={`🔍 ${t.searchPlaceholder}`}
        className="w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm"
      />

      <div className="flex flex-wrap gap-2">
        <select
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          className={selectClass}
        >
          <option value="all">{t.all}</option>
          <option value="income">{t.income}</option>
          <option value="expense">{t.expense}</option>
        </select>

        <select
          value={filters.categoryId}
          onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
          className={selectClass}
        >
          <option value="all">
            {t.all} {t.category}
          </option>
          {allCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.icon} {getCategoryName(category, t)}
            </option>
          ))}
        </select>

        <select
          value={filters.accountId}
          onChange={(e) => setFilters({ ...filters, accountId: e.target.value })}
          className={selectClass}
        >
          <option value="all">
            {t.all} {t.account}
          </option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.icon} {account.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

// Filter প্রয়োগ করার লজিক, Transactions আর Bookmarks দুই পেজেই লাগবে
export function applyFilters(transactions, filters) {
  return transactions.filter((transaction) => {
    const searchText =
      `${transaction.notes} ${transaction.description}`.toLowerCase();
    if (filters.search && !searchText.includes(filters.search.toLowerCase()))
      return false;
    if (filters.type !== "all" && transaction.type !== filters.type) return false;
    if (filters.categoryId !== "all" && transaction.categoryId !== filters.categoryId)
      return false;
    if (filters.accountId !== "all" && transaction.accountId !== filters.accountId)
      return false;
    return true;
  });
}