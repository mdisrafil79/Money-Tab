"use client";

import { useState } from "react";
import { useMoney } from "@/context/MoneyContext";
import FilterBar, { applyFilters } from "@/components/transactions/FilterBar";
import TransactionList from "@/components/transactions/TransactionList";

export default function TransactionsPage() {
  const { transactions } = useMoney();
  const [filters, setFilters] = useState({
    search: "",
    type: "all",
    categoryId: "all",
    accountId: "all",
  });
  const filtered = applyFilters(transactions, filters);

  return (
    <div className="flex flex-col gap-4 max-w-[1080px] mx-auto">
      <FilterBar filters={filters} setFilters={setFilters} />
      <TransactionList transactions={filtered} />
    </div>
  );
}