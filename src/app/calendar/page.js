"use client";
import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import TransactionList from "@/components/transactions/TransactionList";
import { getDailySummary } from "@/lib/calculations";
import { formatMoney, formatDate, todayString } from "@/lib/format";

export default function CalendarPage() {
  const { t, language } = useLanguage();
  const { transactions } = useMoney();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selected, setSelected] = useState(todayString());

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const monthName = new Date(year, month, 1).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB", { month: "long", year: "numeric" });

  function changeMonth(step) {
    const d = new Date(year, month + step, 1);
    setYear(d.getFullYear()); setMonth(d.getMonth());
  }
  function dateString(day) {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  const summary = getDailySummary(transactions, selected);

  return (
    <div className="grid xl:grid-cols-[minmax(420px,1.05fr)_1.1fr] gap-4 max-w-270 mx-auto">
      <div className="bg-white rounded-[14px] p-5 border border-[#e8edea] h-fit">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => changeMonth(-1)} className="w-9 h-9 rounded-full bg-gray-100 font-bold">‹</button>
          <h3 className="font-bold">{monthName}</h3>
          <button onClick={() => changeMonth(1)} className="w-9 h-9 rounded-full bg-gray-100 font-bold">›</button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-gray-400 mb-2">
          {[
            t.sunday,
            t.monday,
            t.tuesday,
            t.wednesday,
            t.thursday,
            t.friday,
            t.saturday,
          ].map((day) => <div key={day}>{day}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => <div key={"e" + i} />)}
          {Array.from({ length: totalDays }).map((_, i) => {
            const day = i + 1;
            const ds = dateString(day);
            const s = getDailySummary(transactions, ds);
            return (
              <button key={day} onClick={() => setSelected(ds)}
                className={`rounded-lg py-2 text-xs ${selected === ds ? "bg-[#123f43] text-white font-bold" : "hover:bg-gray-100"}`}>
                {day}
                {s.expense > 0 && <span className={`block text-[9px] ${selected === ds ? "text-white/80" : "text-red-500"}`}>-{s.expense}</span>}
                {s.income > 0 && <span className={`block text-[9px] ${selected === ds ? "text-white/80" : "text-green-600"}`}>+{s.income}</span>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="bg-white rounded-[14px] border border-[#e8edea] p-4 h-fit">
        <p className="text-xs font-bold mb-3">{formatDate(selected, language)}</p>
        <p className="text-[10px] mb-3">
          <span className="text-[#168c66]">{t.income}: {formatMoney(summary.income)}</span>
          <span className="text-[#d5685e] ml-3">{t.expense}: {formatMoney(summary.expense)}</span>
        </p>
        <TransactionList transactions={summary.transactions} />
      </div>
    </div>
  );
}