"use client";
import { useState } from "react";
import { useMoney } from "@/context/MoneyContext";
import { getMonthlySummary } from "@/lib/calculations";
import { formatMoney, currentMonthString } from "@/lib/format";

export default function MonthlyPage() {
  const { transactions } = useMoney();
  const [month, setMonth] = useState(currentMonthString());
  const months = [...new Set(transactions.map((item) => item.date.slice(0, 7)))].sort((a, b) => b.localeCompare(a));
  return (
    <div className="flex flex-col gap-3 max-w-[1080px] mx-auto">
      <div className="flex justify-end">
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)}
          className="bg-white border border-[#edf1ee] rounded-lg px-3 py-2.5 text-xs w-full md:w-52" />
      </div>
      {months.map((item) => {
        const summary = getMonthlySummary(transactions, item);
        const total = summary.income + summary.expense;
        const incomePercent = total ? (summary.income / total) * 100 : 0;
        const label = new Date(`${item}-01T00:00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" });
        return (
          <button key={item} onClick={() => setMonth(item)} className="w-full text-left bg-white rounded-[14px] border border-[#e8edea] px-5 py-4">
            <div className="flex justify-between items-center mb-3">
              <p className="text-xs font-bold">{label}</p>
              <p className="text-[10px]">
                <span className="text-[#168c66]">Income: {formatMoney(summary.income)}</span>
                <span className="text-[#d5685e] ml-3">Expense: {formatMoney(summary.expense)}</span>
                <span className="ml-3">Net: {formatMoney(summary.savings)}</span>
              </p>
            </div>
            <div className="h-2.5 flex rounded-full overflow-hidden bg-[#edf1ef]">
              <div className="h-full bg-[#18a77a]" style={{ width: `${incomePercent}%` }} />
              <div className="h-full bg-[#ed6358] flex-1" />
            </div>
          </button>
        );
      })}
    </div>
  );
}