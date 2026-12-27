"use client";
import { useState } from "react";
import { useMoney } from "@/context/MoneyContext";
import TransactionList from "@/components/transactions/TransactionList";
import { getDailySummary } from "@/lib/calculations";
import { formatMoney, todayString } from "@/lib/format";

export default function DailyPage() {
  const { transactions } = useMoney();
  const [date, setDate] = useState(todayString());
  return (
    <div className="flex flex-col gap-4 max-w-[1080px] mx-auto">
      <div className="flex justify-end">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
          className="bg-white border border-[#edf1ee] rounded-lg px-3 py-2.5 text-xs w-full md:w-52" />
      </div>
      {[
        ...new Set(
          transactions
            .map((item) => item.date)
            .sort((a, b) => b.localeCompare(a))
        ),
      ].map((day) => {
        const summary = getDailySummary(transactions, day);
        const list = transactions.filter((item) => item.date === day);
        return (
          <div key={day} className="bg-white rounded-[14px] border border-[#e8edea] overflow-hidden">
            <div className="px-4 py-3 flex justify-between items-center border-b border-[#f1f4f2]">
              <p className="text-xs font-bold">{day}</p>
              <p className="text-[10px]">
                <span className="text-[#168c66]">Income: {formatMoney(summary.income)}</span>
                <span className="text-[#d5685e] ml-3">Expense: {formatMoney(summary.expense)}</span>
                <span className="ml-3">Net: {formatMoney(summary.savings)}</span>
              </p>
            </div>
            <div className="p-2">
              <TransactionList transactions={list} />
            </div>
          </div>
        );
      })}
    </div>
  );
}