"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { todayString } from "@/lib/format";
import { useRequireAuth } from "@/lib/useRequireAuth";

export default function LoanForm() {
  const { t } = useLanguage();
  const { accounts, addLoan } = useMoney();
  const router = useRouter();
  const { requireSignIn } = useRequireAuth();
  const [type, setType] = useState("given");
  const [form, setForm] = useState({ personName: "", amount: "", accountId: "cash", date: todayString(), returnDate: todayString(), notes: "" });
  const inputClass = "w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm";
  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => {
      e.preventDefault();
      if (!requireSignIn()) return;
      if (form.returnDate < form.date) return;
      addLoan({ ...form, type, amount: Number(form.amount) });
      router.push("/loans");
    }}>
      <div className="flex bg-white border border-[#e3eae4] rounded-full p-1">
        {["given", "taken"].map((x) => (
          <button type="button" key={x} onClick={() => setType(x)}
            className={`flex-1 py-2.5 rounded-full text-sm font-bold ${type === x ? "bg-[#14532d] text-white" : "text-gray-500"}`}>
            {x === "given" ? t.loanGiven : t.loanTaken}
          </button>
        ))}
      </div>
      <label className="text-xs font-bold text-gray-500">{t.personName}</label>
      <input required value={form.personName} onChange={(e) => setForm({ ...form, personName: e.target.value })} className={inputClass} />
      <label className="text-xs font-bold text-gray-500">{t.amount}</label>
      <input type="number" required min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputClass} />
      <label className="text-xs font-bold text-gray-500">{t.accountType}</label>
      <select value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })} className={inputClass}>
        {accounts.map((a) => <option key={a.id} value={a.id}>{a.icon} {t[a.id] || a.name}</option>)}
      </select>
      <label className="text-xs font-bold text-gray-500">{t.date}</label>
      <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />
      <label className="text-xs font-bold text-gray-500">{t.returnDate}</label>
      <input type="date" required value={form.returnDate} onChange={(e) => setForm({ ...form, returnDate: e.target.value })} className={inputClass} />
      <label className="text-xs font-bold text-gray-500">{t.notes}</label>
      <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputClass} />
      <button className="bg-[#14532d] text-white font-bold py-3.5 rounded-xl mt-2">{t.save}</button>
    </form>
  );
}