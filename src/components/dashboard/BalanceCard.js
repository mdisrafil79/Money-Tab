"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { getTotalBalance, getMonthlySummary } from "@/lib/calculations";
import { formatMoney, currentMonthString } from "@/lib/format";

export default function BalanceCard() {
  const { t } = useLanguage();
  const { accounts, transactions, transfers, loans } = useMoney();

  const totalBalance = getTotalBalance(accounts, transactions, transfers, loans);
  const { income, expense } = getMonthlySummary(transactions, currentMonthString());

  return (
    <div className="bg-gradient-to-br from-[#174f50] to-[#123f43] text-white rounded-[18px] p-6 md:p-7 shadow-[0_14px_28px_rgba(28,79,76,0.12)]">
      <p className="text-white/80 text-xs font-bold">{t.totalBalance}</p>
      <h2 className="!font-sans text-[36px] md:text-[46px] leading-tight font-bold mt-1 tracking-tight">
        {formatMoney(totalBalance)}
      </h2>
      <p className="text-white/55 text-xs mt-1">
        Across all accounts · Cash · Bank · bKash · Nagad
      </p>

      <div className="grid grid-cols-2 gap-3 mt-5">
        <div className="bg-white/[0.08] rounded-xl px-4 py-3">
          <p className="text-white/75 text-[11px] font-semibold">
            ↗ {t.income} {t.thisMonth}
          </p>
          <p className="text-xl !font-sans font-bold mt-1">{formatMoney(income)}</p>
        </div>
        <div className="bg-white/[0.08] rounded-xl px-4 py-3">
          <p className="text-white/75 text-[11px] font-semibold">
            ↘ {t.expense} {t.thisMonth}
          </p>
          <p className="text-xl !font-sans font-bold mt-1">{formatMoney(expense)}</p>
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        <Link href="/add" className="bg-white text-[#123f43] rounded-full px-4 py-2 text-xs font-bold">+ {t.income}</Link>
        <Link href="/add" className="bg-white/10 text-white rounded-full px-4 py-2 text-xs font-bold">+ {t.expense}</Link>
        <Link href="/accounts" className="bg-white/10 text-white rounded-full px-4 py-2 text-xs font-bold">⇄ {t.transfer}</Link>
      </div>
    </div>
  );
}