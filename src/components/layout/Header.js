"use client";

import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";

export default function Header() {
  const pathname = usePathname();
  const { t, language, changeLanguage } = useLanguage();

  const titles = {
    "/": t.dashboard,
    "/transactions": t.transactions,
    "/calendar": t.calendar,
    "/daily": t.daily,
    "/monthly": t.monthly,
    "/status": t.status,
    "/accounts": t.accounts,
    "/loans": t.loans,
    "/bookmarks": t.bookmarks,
    "/add": t.add,
  };

  return (
    <header className="flex items-center justify-between px-4 md:px-8 xl:px-10 py-5 sticky top-0 bg-[#f6f8f7]/95 backdrop-blur z-40">
      <div>
        <p className="md:hidden text-xs font-bold text-[#123f43]">Ledger</p>
        <h2 className="text-[27px] md:text-[32px] font-bold text-[#111d17]">
          {titles[pathname] || t.appName}
        </h2>
      </div>

      <div className="flex bg-white border border-[#e3eae4] rounded-full p-1">
        <button
          onClick={() => changeLanguage("en")}
          className={`px-4 py-1.5 rounded-full text-sm font-bold transition ${
            language === "en" ? "bg-[#123f43] text-white" : "text-gray-500"
          }`}
        >
          EN
        </button>
        <button
          onClick={() => changeLanguage("bn")}
          className={`px-4 py-1.5 rounded-full text-sm font-bold transition ${
            language === "bn" ? "bg-[#123f43] text-white" : "text-gray-500"
          }`}
        >
          বাংলা
        </button>
      </div>
    </header>
  );
}