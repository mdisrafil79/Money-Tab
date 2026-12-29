"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { todayString } from "@/lib/format";
import { useRequireAuth } from "@/lib/useRequireAuth";

export default function DepositForm() {
  const { t } = useLanguage();
  const { accounts, addDeposit } = useMoney();
  const router = useRouter();
  const { requireSignIn } = useRequireAuth();
  const [form, setForm] = useState({
    name: "",
    amount: "",
    accountId: accounts[0]?.id || "cash",
    date: todayString(),
    notes: "",
  });
  const inputClass = "w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm";

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!requireSignIn()) return;
        if (!form.name.trim()) return;
        addDeposit({
          ...form,
          name: form.name.trim(),
          amount: Number(form.amount),
        });
        router.push("/deposits");
      }}
    >
      <label className="text-xs font-bold text-gray-500">{t.depositName}</label>
      <input
        required
        value={form.name}
        onChange={(event) => setForm({ ...form, name: event.target.value })}
        className={inputClass}
      />
      <label className="text-xs font-bold text-gray-500">{t.depositAmount}</label>
      <input
        type="number"
        required
        min="1"
        step="0.01"
        value={form.amount}
        onChange={(event) => setForm({ ...form, amount: event.target.value })}
        className={inputClass}
      />
      <label className="text-xs font-bold text-gray-500">{t.depositFromAccount}</label>
      <select
        value={form.accountId}
        onChange={(event) => setForm({ ...form, accountId: event.target.value })}
        className={inputClass}
      >
        {accounts.map((account) => (
          <option key={account.id} value={account.id}>
            {account.icon} {t[account.id] || account.name}
          </option>
        ))}
      </select>
      <label className="text-xs font-bold text-gray-500">{t.date}</label>
      <input
        type="date"
        required
        value={form.date}
        onChange={(event) => setForm({ ...form, date: event.target.value })}
        className={inputClass}
      />
      <label className="text-xs font-bold text-gray-500">{t.notes}</label>
      <textarea
        rows={3}
        value={form.notes}
        onChange={(event) => setForm({ ...form, notes: event.target.value })}
        className={inputClass}
      />
      <p className="text-xs text-[#52756a]">{t.depositAddedToAccount}</p>
      <button className="bg-[#14532d] text-white font-bold py-3.5 rounded-xl mt-2">
        {t.save}
      </button>
    </form>
  );
}
