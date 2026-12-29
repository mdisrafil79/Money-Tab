"use client";
import { useState, useSyncExternalStore } from "react";
import { useLanguage } from "@/context/LanguageContext";
import TransactionForm from "@/components/forms/TransactionForm";
import TransferForm from "@/components/forms/TransferForm";
import LoanForm from "@/components/forms/LoanForm";
import DepositForm from "@/components/forms/DepositForm";

function subscribeToLocation(callback) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getLocationSearch() {
  return window.location.search;
}

function getServerSearch() {
  return "";
}

export default function AddPage() {
  const { t } = useLanguage();
  const search = useSyncExternalStore(
    subscribeToLocation,
    getLocationSearch,
    getServerSearch
  );
  const params = new URLSearchParams(search);
  const requestedTab = params.get("tab");
  const requestedType = params.get("type");
  const [selectedTab, setSelectedTab] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const tab =
    selectedTab ||
    (["transaction", "transfer", "deposit", "loan"].includes(requestedTab)
      ? requestedTab
      : "transaction");
  const initialType =
    selectedType ||
    (requestedType === "income" || requestedType === "expense"
      ? requestedType
      : "expense");
  const tabs = [
    { id: "transaction", label: `${t.income} / ${t.expense}` },
    { id: "transfer", label: t.transfer },
    { id: "deposit", label: t.deposits },
    { id: "loan", label: t.loans },
  ];
  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-5">
      <div className="flex bg-white border border-[#e3eae4] rounded-full p-1">
        {tabs.map((item) => (
          <button key={item.id} onClick={() => setSelectedTab(item.id)}
            className={`flex-1 py-2.5 rounded-full text-xs md:text-sm font-bold ${tab === item.id ? "bg-[#14532d] text-white" : "text-gray-500"}`}>
            {item.label}
          </button>
        ))}
      </div>
      {tab === "transaction" && <TransactionForm key={initialType} initialType={initialType} />}
      {tab === "transfer" && <TransferForm />}
      {tab === "deposit" && <DepositForm />}
      {tab === "loan" && <LoanForm />}
    </div>
  );
}