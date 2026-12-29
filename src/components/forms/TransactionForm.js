"use client";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";
import { getCategoryName } from "@/lib/categories";
import { todayString } from "@/lib/format";
import { useRequireAuth } from "@/lib/useRequireAuth";

export default function TransactionForm({ initialType = "expense" }) {
  const { t } = useLanguage();
  const { accounts, incomeCategories, expenseCategories, addTransaction, addCategory } = useMoney();
  const router = useRouter();
  const { requireSignIn } = useRequireAuth();
  const [type, setType] = useState(initialType);
  const [form, setForm] = useState({
    date: todayString(),
    amount: "",
    categoryId: initialType === "income" ? "salary" : "household",
    accountId: "cash",
    notes: "",
    description: "",
    picture: null,
  });
  const categories = type === "income" ? incomeCategories : expenseCategories;
  const inputClass = "w-full bg-white border border-[#e3eae4] rounded-xl px-4 py-3 text-sm";

  function changeType(newType) {
    setType(newType);
    setForm({ ...form, categoryId: newType === "income" ? "salary" : "household" });
  }
  function handlePicture(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, picture: reader.result }));
    reader.readAsDataURL(file);
  }
  function handleCategoryChange(value) {
    if (value === "__add__") {
      if (!requireSignIn()) return;
      const name = prompt(t.newCategory);
      if (name) { const c = addCategory(type, name); setForm({ ...form, categoryId: c.id }); }
    } else setForm({ ...form, categoryId: value });
  }

  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (!requireSignIn()) return; addTransaction({ ...form, type, amount: Number(form.amount) }); router.push("/transactions"); }}>
      <div className="flex bg-white border border-[#e3eae4] rounded-full p-1">
        {["income", "expense"].map((x) => (
          <button type="button" key={x} onClick={() => changeType(x)}
            className={`flex-1 py-2.5 rounded-full text-sm font-bold ${type === x ? (x === "income" ? "bg-green-600 text-white" : "bg-red-500 text-white") : "text-gray-500"}`}>
            {x === "income" ? t.income : t.expense}
          </button>
        ))}
      </div>
      <label className="text-xs font-bold text-gray-500">{t.date}</label>
      <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />
      <label className="text-xs font-bold text-gray-500">{t.amount}</label>
      <input type="number" required min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="৳" className={inputClass} />
      <label className="text-xs font-bold text-gray-500">{t.category}</label>
      <select value={form.categoryId} onChange={(e) => handleCategoryChange(e.target.value)} className={inputClass}>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {getCategoryName(c, t)}</option>)}
        <option value="__add__">+ {t.addCategory}</option>
      </select>
      <label className="text-xs font-bold text-gray-500">{t.accountType}</label>
      <select value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })} className={inputClass}>
        {accounts.map((a) => <option key={a.id} value={a.id}>{a.icon} {t[a.id] || a.name}</option>)}
      </select>
      <label className="text-xs font-bold text-gray-500">{t.notes}</label>
      <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputClass} />
      <label className="text-xs font-bold text-gray-500">{t.description}</label>
      <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={inputClass} />
      <label className="text-xs font-bold text-gray-500">{t.picture}</label>
      <input type="file" accept="image/*" onChange={handlePicture} className={inputClass} />
      {form.picture && (
        <Image
          src={form.picture}
          alt=""
          width={640}
          height={176}
          unoptimized
          className="w-full h-44 object-cover rounded-2xl"
        />
      )}
      <button className="bg-[#14532d] text-white font-bold py-3.5 rounded-xl mt-2">{t.save}</button>
    </form>
  );
}