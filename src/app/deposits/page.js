"use client";

import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { formatMoney, formatDate } from "@/lib/format";
import { showToast } from "@/components/ui/Toast";
import { useRequireAuth } from "@/lib/useRequireAuth";

export default function DepositsPage() {
  const { t, language } = useLanguage();
  const { deposits, accounts, deleteDeposit, updateDeposit } = useMoney();
  const { requireSignIn } = useRequireAuth();
  const router = useRouter();
  const total = deposits.reduce((sum, deposit) => sum + Number(deposit.amount), 0);

  function removeDeposit(deposit) {
    if (!requireSignIn()) return;
    deleteDeposit(deposit.id);
    showToast(t.depositWithdrawn);
  }

  return (
    <div className="flex flex-col gap-4 max-w-270 mx-auto">
      <div className="flex items-center justify-between">
        <div className="rounded-[14px] border border-[#dfece6] bg-white px-5 py-4 min-w-44">
          <p className="text-[11px] font-bold text-[#56877d]">{t.totalDeposits}</p>
          <p className="text-xl font-bold mt-1">{formatMoney(total)}</p>
        </div>
        <button
          type="button"
          onClick={() => router.push("/add?tab=deposit")}
          className="bg-[#123f43] text-white text-xs font-bold px-4 py-2.5 rounded-lg"
        >
          + {t.addDeposit}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        {deposits.map((deposit) => {
          const account = accounts.find((item) => item.id === deposit.accountId);
          return (
            <div key={deposit.id} className="bg-white rounded-[14px] p-5 border border-[#e8edea]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#edf4f1] flex items-center justify-center text-lg">
                    {account?.icon || "💰"}
                  </div>
                  <div>
                    <p className="font-bold text-sm">🏦 {deposit.name}</p>
                    <p className="text-[10px] text-[#9aa79f] mt-1">
                      {account ? (t[account.id] || account.name) : t.account} · {formatDate(deposit.date, language)}
                    </p>
                  </div>
                </div>
                <p className="font-bold text-sm text-[#14532d]">+{formatMoney(deposit.amount)}</p>
              </div>
              {deposit.notes && (
                <p className="mt-4 text-xs text-[#66776f] border-t border-[#f1f4f2] pt-3">
                  {deposit.notes}
                </p>
              )}
              <div className="flex items-center justify-between gap-3 mt-4 border-t border-[#f1f4f2] pt-3">
                <div className="flex items-center gap-2 min-w-0">
                  <label className="text-[10px] font-bold text-[#7d8c84] whitespace-nowrap">
                    {t.moveDepositTo}
                  </label>
                  <select
                    value={deposit.accountId}
                    onChange={(event) => {
                      if (!requireSignIn()) return;
                      updateDeposit(deposit.id, { accountId: event.target.value });
                    }}
                    className="min-w-0 max-w-36 rounded-lg border border-[#e3eae4] bg-white px-2 py-2 text-xs"
                  >
                    {accounts.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.icon} {t[item.id] || item.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => removeDeposit(deposit)}
                  className="shrink-0 text-xs font-semibold text-red-500 hover:text-red-700"
                >
                  {t.withdrawDeposit}
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {deposits.length === 0 && (
        <p className="text-center text-gray-400 py-10">{t.noDeposits}</p>
      )}
    </div>
  );
}
