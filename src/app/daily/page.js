"use client";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import TransactionList from "@/components/transactions/TransactionList";
import { getDailySummary } from "@/lib/calculations";
import { formatMoney, formatDate } from "@/lib/format";

export default function DailyPage() {
  const { t, language } = useLanguage();
  const { transactions } = useMoney();
  const days = [
    ...new Set(transactions.map((item) => item.date)),
  ].sort((a, b) => b.localeCompare(a));

  return (
    <div className="flex flex-col gap-4 max-w-270 mx-auto">
      {days.map((day) => {
        const summary = getDailySummary(transactions, day);
        const list = transactions.filter((item) => item.date === day);
        return (
          <div key={day} className="bg-white rounded-[14px] border border-[#e8edea] overflow-hidden">
            <div className="px-4 py-3 flex justify-between items-center border-b border-[#f1f4f2]">
              <p className="text-xs font-bold">{formatDate(day, language)}</p>
              <p className="text-[10px]">
                <span className="text-[#168c66]">{t.income}: {formatMoney(summary.income)}</span>
                <span className="text-[#d5685e] ml-3">{t.expense}: {formatMoney(summary.expense)}</span>
                <span className="ml-3">{t.net}: {formatMoney(summary.savings)}</span>
              </p>
            </div>
            <div className="p-2">
              <TransactionList transactions={list} />
            </div>
          </div>
        );
      })}
      {days.length === 0 && (
        <p className="bg-white rounded-[14px] border border-[#e8edea] p-8 text-center text-sm text-gray-400">
          {t.noTransactions}
        </p>
      )}
    </div>
  );
}