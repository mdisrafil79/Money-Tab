"use client";
import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import TransactionForm from "@/components/forms/TransactionForm";
import TransferForm from "@/components/forms/TransferForm";
import LoanForm from "@/components/forms/LoanForm";

export default function AddPage() {
  const { t } = useLanguage();
  const [tab, setTab] = useState("transaction");
  const tabs = [
    { id: "transaction", label: `${t.income} / ${t.expense}` },
    { id: "transfer", label: t.transfer },
    { id: "loan", label: t.loans },
  ];
  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-5">
      <div className="flex bg-white border border-[#e3eae4] rounded-full p-1">
        {tabs.map((item) => (
          <button key={item.id} onClick={() => setTab(item.id)}
            className={`flex-1 py-2.5 rounded-full text-xs md:text-sm font-bold ${tab === item.id ? "bg-[#14532d] text-white" : "text-gray-500"}`}>
            {item.label}
          </button>
        ))}
      </div>
      {tab === "transaction" && <TransactionForm />}
      {tab === "transfer" && <TransferForm />}
      {tab === "loan" && <LoanForm />}
    </div>
  );
}