"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { todayString } from "@/lib/format";
import { useRequireAuth } from "@/lib/useRequireAuth";

export default function TransferForm() {
  const { t } = useLanguage();
  const { accounts, addTransfer } = useMoney();
  const router = useRouter();
  const { requireSignIn } = useRequireAuth();
  const [form, setForm] = useState({ fromAccountId: "bank", toAccountId: "bkash", amount: "", date: todayString(), notes: "" });
  const [error, setError] = useState("");
  const inputClass = "w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm";
  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => {
      e.preventDefault();
      if (!requireSignIn()) return;
      if (form.fromAccountId === form.toAccountId) {
        setError(t.transferAccountsMustDiffer);
        return;
      }
      setError("");
      addTransfer({ ...form, amount: Number(form.amount) });
      router.push("/accounts");
    }}>
      <label className="text-xs font-bold text-gray-500">{t.fromAccount}</label>
      <select value={form.fromAccountId} onChange={(e) => setForm({ ...form, fromAccountId: e.target.value })} className={inputClass}>
        {accounts.map((a) => <option key={a.id} value={a.id}>{a.icon} {t[a.id] || a.name}</option>)}
      </select>
      <label className="text-xs font-bold text-gray-500">{t.toAccount}</label>
      <select value={form.toAccountId} onChange={(e) => setForm({ ...form, toAccountId: e.target.value })} className={inputClass}>
        {accounts.map((a) => <option key={a.id} value={a.id}>{a.icon} {t[a.id] || a.name}</option>)}
      </select>
      <label className="text-xs font-bold text-gray-500">{t.amount}</label>
      <input type="number" required min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputClass} />
      <label className="text-xs font-bold text-gray-500">{t.date}</label>
      <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />
      <label className="text-xs font-bold text-gray-500">{t.notes}</label>
      <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputClass} />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button className="bg-[#14532d] text-white font-bold py-3.5 rounded-xl mt-2">{t.save}</button>
    </form>
  );
}