"use client";
import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { getAccountBalance, getTotalBalance } from "@/lib/calculations";
import { formatMoney } from "@/lib/format";

export default function AccountsPage() {
  const { t } = useLanguage();
  const { accounts, transactions, transfers, loans, addAccount } = useMoney();
  const [name, setName] = useState("");
  const [balance, setBalance] = useState("");
  const [showForm, setShowForm] = useState(false);
  const inputClass = "w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm";
  return (
    <div className="flex flex-col gap-4 max-w-[1080px] mx-auto">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShowForm((value) => !value)}
          className="bg-[#123f43] text-white rounded-lg px-4 py-2.5 text-xs font-bold"
        >
          + {t.addAccount}
        </button>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {accounts.map((account) => (
          <div key={account.id} className="bg-white rounded-[14px] p-5 border border-[#e8edea] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#edf4f1] flex items-center justify-center text-base">{account.icon}</div>
              <div>
                <p className="font-bold text-sm">{account.name}</p>
                <p className="text-[10px] text-[#9aa79f] mt-1">{transactions.filter((x) => x.accountId === account.id).length} entries</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[9px] text-[#a56a64]">Balance</p>
              <p className="font-bold">{formatMoney(getAccountBalance(account, transactions, transfers, loans))}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-[#123f43] text-white rounded-[14px] px-5 py-4 flex justify-between items-center">
        <p className="text-sm font-bold">Total Balance — Across all accounts</p>
        <p className="text-2xl font-bold">{formatMoney(getTotalBalance(accounts, transactions, transfers, loans))}</p>
      </div>
      {showForm && (
      <form id="add-account" className="bg-white rounded-[14px] p-5 border border-[#e8edea] flex flex-col gap-3"
        onSubmit={(e) => { e.preventDefault(); if (!name) return; addAccount({ name, type: "cash", icon: "👛", openingBalance: Number(balance) || 0 }); setName(""); setBalance(""); }}>
        <h3 className="font-bold">{t.addAccount}</h3>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.accountName} className={inputClass} />
        <input type="number" value={balance} onChange={(e) => setBalance(e.target.value)} placeholder={t.openingBalance} className={inputClass} />
        <button className="bg-[#14532d] text-white font-bold py-3 rounded-xl">{t.save}</button>
      </form>
      )}
    </div>
  );
}