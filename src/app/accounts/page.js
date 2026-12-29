"use client";
import { useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { getAccountBalance, getTotalBalance } from "@/lib/calculations";
import { formatMoney } from "@/lib/format";
import { useRequireAuth } from "@/lib/useRequireAuth";

export default function AccountsPage() {
  const { t } = useLanguage();
  const { requireSignIn } = useRequireAuth();
  const { accounts, transactions, transfers, loans, deposits, addAccount, createBackup, importBackup, storageError } = useMoney();
  const [name, setName] = useState("");
  const [balance, setBalance] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [backupMessage, setBackupMessage] = useState("");
  const fileInputRef = useRef(null);
  const inputClass = "w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm";

  function exportData() {
    if (!requireSignIn()) return;
    const file = new Blob([JSON.stringify(createBackup(), null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `money-tab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setBackupMessage("");
  }

  async function importData(event) {
    if (!requireSignIn()) {
      event.target.value = "";
      return;
    }
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      if (!window.confirm(t.confirmImportBackup)) return;
      const backup = JSON.parse(await file.text());
      const result = await importBackup(backup);
      if (result === "storage-error") {
        setBackupMessage("");
        return;
      }
      if (!result) {
        setBackupMessage(t.invalidBackup);
        return;
      }
      setBackupMessage(t.backupImported);
    } catch {
      setBackupMessage(t.invalidBackup);
    } finally {
      event.target.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-4 max-w-270 mx-auto">
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={exportData}
          className="bg-white border border-[#dce6e0] text-[#123f43] rounded-lg px-4 py-2.5 text-xs font-bold"
        >
          {t.exportBackup}
        </button>
        <button
          type="button"
          onClick={() => {
            if (requireSignIn()) fileInputRef.current?.click();
          }}
          className="bg-white border border-[#dce6e0] text-[#123f43] rounded-lg px-4 py-2.5 text-xs font-bold"
        >
          {t.importBackup}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={importData}
          className="hidden"
          aria-label={t.importBackup}
        />
        <button
          type="button"
          onClick={() => {
            if (requireSignIn()) setShowForm((value) => !value);
          }}
          className="bg-[#123f43] text-white rounded-lg px-4 py-2.5 text-xs font-bold"
        >
          + {t.addAccount}
        </button>
      </div>
      {backupMessage && (
        <p
          role={backupMessage === t.invalidBackup ? "alert" : "status"}
          className={`text-sm ${backupMessage === t.invalidBackup ? "text-red-600" : "text-[#52756a]"}`}
        >
          {backupMessage}
        </p>
      )}
      {storageError && (
        <p role="alert" className="text-sm text-red-600">
          {t.storageError}
        </p>
      )}
      <div className="grid md:grid-cols-2 gap-3">
        {accounts.map((account) => (
          <div key={account.id} className="bg-white rounded-[14px] p-5 border border-[#e8edea] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#edf4f1] flex items-center justify-center text-base">{account.icon}</div>
              <div>
                <p className="font-bold text-sm">{t[account.id] || account.name}</p>
                <p className="text-[10px] text-[#9aa79f] mt-1">
                  {transactions.filter((x) => x.accountId === account.id).length +
                    deposits.filter((deposit) => deposit.accountId === account.id).length} {t.entries}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[9px] text-[#a56a64]">{t.balance}</p>
              <p className="font-bold">{formatMoney(getAccountBalance(account, transactions, transfers, loans, deposits))}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-[#123f43] text-white rounded-[14px] px-5 py-4 flex justify-between items-center">
        <p className="text-sm font-bold">{t.totalBalanceAcrossAccounts}</p>
        <p className="text-2xl font-bold">{formatMoney(getTotalBalance(accounts, transactions, transfers, loans, deposits))}</p>
      </div>
      {showForm && (
      <form id="add-account" className="bg-white rounded-[14px] p-5 border border-[#e8edea] flex flex-col gap-3"
        onSubmit={(e) => { e.preventDefault(); if (!requireSignIn() || !name.trim()) return; addAccount({ name: name.trim(), type: "cash", icon: "👛", openingBalance: Number(balance) || 0 }); setName(""); setBalance(""); }}>
        <h3 className="font-bold">{t.addAccount}</h3>
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder={t.accountName} className={inputClass} />
        <input type="number" min="0" step="0.01" value={balance} onChange={(e) => setBalance(e.target.value)} placeholder={t.openingBalance} className={inputClass} />
        <button className="bg-[#14532d] text-white font-bold py-3 rounded-xl">{t.save}</button>
      </form>
      )}
    </div>
  );
}