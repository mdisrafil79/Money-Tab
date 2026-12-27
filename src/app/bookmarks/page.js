"use client";
import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { applyFilters } from "@/components/transactions/FilterBar";
import TransactionList from "@/components/transactions/TransactionList";

export default function BookmarksPage() {
  const { t } = useLanguage();
  const { transactions } = useMoney();
  const [filters, setFilters] = useState({ search: "", type: "all", categoryId: "all", accountId: "all" });
  const bookmarked = applyFilters(transactions.filter((x) => x.bookmarked), filters);
  return (
    <div className="flex flex-col gap-3 max-w-[1080px] mx-auto">
      <p className="text-xs text-[#7d8c84]">Transactions you marked with a star</p>
      <TransactionList transactions={bookmarked} emptyText={t.noBookmarks} />
    </div>
  );
}