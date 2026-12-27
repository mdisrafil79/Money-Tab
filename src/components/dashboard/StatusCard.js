"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { getStatus } from "@/lib/calculations";
import { formatMoney, currentMonthString } from "@/lib/format";

export default function StatusCard() {
  const { t } = useLanguage();
  const { transactions } = useMoney();

  const { income, expense, savings, savingsRate, isOverspent } = getStatus(
    transactions,
    currentMonthString()
  );

  const expensePercent =
    income > 0 ? Math.min(100, Math.round((expense / income) * 100)) : 0;

  return (
    <Link
      href="/status"
      className="block bg-white rounded-[15px] px-5 py-4 border border-[#e3eae4] hover:shadow-md transition"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-bold">📊 {t.status}</h3>
        <span
          className={`text-xs font-bold px-3 py-1 rounded-full ${
            isOverspent
              ? "bg-red-100 text-red-600"
              : "bg-green-100 text-green-700"
          }`}
        >
          {t.savings}: {savingsRate}%
        </span>
      </div>

      <p className="text-2xl font-bold mt-3">{formatMoney(savings)}</p>
      <p className="text-sm text-gray-500 mt-1">
        {isOverspent ? t.overspent : t.savedWell}
      </p>

      <div className="h-3 bg-gray-100 rounded-full mt-4 overflow-hidden">
        <div
          className={`h-full rounded-full ${isOverspent ? "bg-red-500" : "bg-[#16a34a]"}`}
          style={{ width: `${expensePercent}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-2">
        <span>
          {t.expense}: {formatMoney(expense)}
        </span>
        <span>
          {t.income}: {formatMoney(income)}
        </span>
      </div>
    </Link>
  );
}