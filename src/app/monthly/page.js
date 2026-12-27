"use client";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { getMonthlySummary } from "@/lib/calculations";
import { formatMoney } from "@/lib/format";

export default function MonthlyPage() {
  const { t, language } = useLanguage();
  const { transactions } = useMoney();
  const months = [...new Set(transactions.map((item) => item.date.slice(0, 7)))].sort((a, b) => b.localeCompare(a));
  return (
    <div className="flex flex-col gap-3 max-w-270 mx-auto">
      {months.map((item) => {
        const summary = getMonthlySummary(transactions, item);
        const total = summary.income + summary.expense;
        const incomePercent = total ? (summary.income / total) * 100 : 0;
        const label = new Date(`${item}-01T00:00:00`).toLocaleDateString(
          language === "bn" ? "bn-BD" : "en-US",
          { month: "long", year: "numeric" }
        );
        return (
          <div key={item} className="bg-white rounded-[14px] border border-[#e8edea] px-5 py-4">
            <div className="flex justify-between items-center mb-3">
              <p className="text-xs font-bold">{label}</p>
              <p className="text-[10px]">
                <span className="text-[#168c66]">{t.income}: {formatMoney(summary.income)}</span>
                <span className="text-[#d5685e] ml-3">{t.expense}: {formatMoney(summary.expense)}</span>
                <span className="ml-3">{t.net}: {formatMoney(summary.savings)}</span>
              </p>
            </div>
            <div className="h-2.5 flex rounded-full overflow-hidden bg-[#edf1ef]">
              <div className="h-full bg-[#18a77a]" style={{ width: `${incomePercent}%` }} />
              <div className="h-full bg-[#ed6358] flex-1" />
            </div>
          </div>
        );
      })}
      {months.length === 0 && (
        <p className="bg-white rounded-[14px] border border-[#e8edea] p-8 text-center text-sm text-gray-400">
          {t.noTransactions}
        </p>
      )}
    </div>
  );
}