"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import BalanceCard from "@/components/dashboard/BalanceCard";
import StatusCard from "@/components/dashboard/StatusCard";
import TransactionList from "@/components/transactions/TransactionList";
import { getAccountBalance } from "@/lib/calculations";
import { formatMoney } from "@/lib/format";

export default function DashboardPage() {
  const { t } = useLanguage();
  const { transactions, accounts, transfers, loans } = useMoney();

  const recent = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-4 max-w-[1080px] mx-auto">
      <BalanceCard />

      <StatusCard />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {accounts.map((account) => (
          <div key={account.id} className="bg-white rounded-[14px] px-4 py-3 border border-[#e7ece9] flex items-center justify-between">
            <div>
              <p className="text-xs font-bold"> {account.icon} {account.name}</p>
              <p className="text-[10px] text-[#9aa79f] mt-1">
                {transactions.filter((x) => x.accountId === account.id).length} entries
              </p>
            </div>
            <p className="text-[13px] font-bold">
              {formatMoney(getAccountBalance(account, transactions, transfers, loans))}
            </p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1.7fr_1fr] gap-4">
        <div>
          <div className="flex items-center justify-between mb-2.5 px-1">
            <h3 className="!font-sans font-bold text-sm">{t.recentTransactions}</h3>
            <Link href="/transactions" className="text-xs text-[#123f43] font-bold">View all →</Link>
          </div>
          <TransactionList transactions={recent} />
        </div>
        <div>
          <div className="flex items-center justify-between mb-2.5 px-1">
            <h3 className="!font-sans font-bold text-sm">{t.loans}</h3>
            <Link href="/loans" className="text-xs text-[#123f43] font-bold">View all →</Link>
          </div>
          <div className="flex flex-col gap-2">
            {loans.filter((loan) => loan.type === "taken").slice(0, 1).map((loan) => (
              <div key={loan.id} className="rounded-[14px] border border-red-100 bg-white px-4 py-4">
                <p className="text-[11px] text-[#ce6860] font-bold">Loan Taken — Total due to repay</p>
                <p className="!font-sans text-xl font-bold mt-1">{formatMoney(Number(loan.amount) - Number(loan.repaid || 0))}</p>
              </div>
            ))}
            {loans.filter((loan) => loan.type === "given").slice(0, 1).map((loan) => (
              <div key={loan.id} className="rounded-[14px] border border-emerald-100 bg-white px-4 py-4">
                <p className="text-[11px] text-[#569789] font-bold">Loan Given — Total still to receive</p>
                <p className="!font-sans text-xl font-bold mt-1">{formatMoney(Number(loan.amount) - Number(loan.repaid || 0))}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}