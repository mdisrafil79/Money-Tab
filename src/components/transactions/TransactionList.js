"use client";

import { useLanguage } from "@/context/LanguageContext";
import TransactionItem from "./TransactionItem";

export default function TransactionList({ transactions, emptyText }) {
  const { t } = useLanguage();

  if (!transactions || transactions.length === 0) {
    return (
      <div className="bg-white rounded-[14px] border border-dashed border-[#c4d2c7] p-10 text-center text-gray-400">
        <p className="text-4xl mb-2">🧾</p>
        <p className="text-sm">{emptyText || t.noTransactions}</p>
      </div>
    );
  }

  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="flex flex-col gap-2">
      {sorted.map((transaction) => (
        <TransactionItem key={transaction.id} transaction={transaction} />
      ))}
    </div>
  );
}