"use client";
import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { getExpenseByCategory, getMonthlySummary, getStatus } from "@/lib/calculations";
import { findCategory, getCategoryName } from "@/lib/categories";
import { formatMoney, currentMonthString } from "@/lib/format";

export default function StatusPage() {
  const { t, language } = useLanguage();
  const { transactions, allCategories } = useMoney();
  const [month, setMonth] = useState(currentMonthString());
  const breakdown = getExpenseByCategory(transactions, month);
  const max = breakdown[0]?.amount || 1;
  const status = getStatus(transactions, month);
  const monthKeys = [...new Set(transactions.map((item) => item.date.slice(0, 7)))].sort().slice(-6);
  const chartSummaries = monthKeys.map((key) => ({
    key,
    ...getMonthlySummary(transactions, key),
  }));
  const chartMax = Math.max(
    1,
    ...chartSummaries.map((summary) => Math.max(summary.income, summary.expense))
  );
  return (
    <div className="flex flex-col gap-4 max-w-270 mx-auto">
      <div className="flex justify-end">
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)}
          className="bg-white border border-[#edf1ee] rounded-lg px-3 py-2.5 text-xs w-full md:w-52" />
      </div>
      <div className="grid md:grid-cols-3 gap-3">
        <div className="bg-white rounded-[14px] border border-[#e8edea] p-5">
          <p className="text-[11px] text-[#168c66]">↗ {t.incomeThisMonth}</p>
          <p className="text-2xl font-bold mt-2">{formatMoney(status.income)}</p>
        </div>
        <div className="bg-white rounded-[14px] border border-[#e8edea] p-5">
          <p className="text-[11px] text-[#d5685e]">↘ {t.expenseThisMonth}</p>
          <p className="text-2xl font-bold mt-2">{formatMoney(breakdown.reduce((sum, item) => sum + item.amount, 0))}</p>
        </div>
        <div className="bg-[#123f43] text-white rounded-[14px] p-5">
          <p className="text-[11px] text-white/70">◷ {t.savingsRate}</p>
          <p className="text-2xl font-bold mt-2">{status.savingsRate}%</p>
          <p className="text-[9px] text-white/70 mt-1">
            {status.isOverspent ? t.overspent : t.savedWell}
          </p>
        </div>
      </div>
      <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-3">
      <div className="bg-white rounded-[14px] p-5 border border-[#e8edea]">
        <h3 className="font-sans! font-bold text-sm mb-4">{t.categoryBreakdown}</h3>
        <div className="flex flex-col gap-3">
          {breakdown.map((item) => {
            const category = findCategory(allCategories, item.categoryId);
            return (
              <div key={item.categoryId}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{category?.icon} {getCategoryName(category, t)}</span>
                  <span className="font-bold">{formatMoney(item.amount)}</span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(item.amount / max) * 100}%`, backgroundColor: category?.color || "#16a34a" }} />
                </div>
              </div>
            );
          })}
          {breakdown.length === 0 && <p className="text-sm text-gray-400">{t.noTransactions}</p>}
        </div>
      </div>
      <div className="bg-white rounded-[14px] p-5 border border-[#e8edea]">
        <h3 className="font-sans! font-bold text-sm mb-5">{t.incomeVsExpense}</h3>
        <div className="h-52 flex items-end gap-3 px-2 border-b border-l border-[#edf1ee]">
          {chartSummaries.map((summary) => {
            return (
              <div key={summary.key} className="flex-1 flex items-end justify-center gap-1 h-full">
                <div className="w-[24%] rounded-t-md bg-[#18a77a]" style={{ height: `${(summary.income / chartMax) * 100}%` }} title={`${t.income} ${summary.income}`} />
                <div className="w-[24%] rounded-t-md bg-[#123f43]" style={{ height: `${(summary.expense / chartMax) * 100}%` }} title={`${t.expense} ${summary.expense}`} />
              </div>
            );
          })}
        </div>
        <div className="flex justify-around mt-2">
          {chartSummaries.map(({ key }) => (
            <span key={key} className="text-[9px] text-[#8d9a93]">
              {new Date(`${key}-01T00:00:00`).toLocaleDateString(
                language === "bn" ? "bn-BD" : "en-US",
                { month: "short" }
              )}
            </span>
          ))}
        </div>
        <div className="flex justify-center gap-4 mt-3 text-[10px]">
          <span>● {t.income}</span><span>● {t.expense}</span>
        </div>
      </div>
      </div>
    </div>
  );
}