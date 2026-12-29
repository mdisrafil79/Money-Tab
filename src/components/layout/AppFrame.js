"use client";

import { usePathname } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import BottomNav from "@/components/layout/BottomNav";
import Header from "@/components/layout/Header";
import { useLanguage } from "@/context/LanguageContext";
import { useMoney } from "@/context/MoneyContext";

export default function AppFrame({ children }) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { isLoading, loadError, retryLoad } = useMoney();
  const isAuthPage = pathname === "/sign-in" || pathname === "/sign-up";

  if (isAuthPage) return children;
  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <p role="status" className="text-sm font-semibold text-[#52756a]">
          {t.loadingData}
        </p>
      </main>
    );
  }
  if (loadError) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <p role="alert" className="text-sm font-semibold text-red-700">
          {t.dataLoadError}
        </p>
        <button
          type="button"
          onClick={retryLoad}
          className="rounded-xl bg-[#123f43] px-5 py-3 text-sm font-bold text-white"
        >
          {t.retry}
        </button>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f6f8f7]">
      <Sidebar />
      <div className="flex-1 min-w-0">
        <Header />
        <main className="px-4 md:px-8 xl:px-10 pb-24 md:pb-10">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
