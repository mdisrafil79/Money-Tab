"use client";

import { usePathname } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import BottomNav from "@/components/layout/BottomNav";
import Header from "@/components/layout/Header";

export default function AppFrame({ children }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/sign-in" || pathname === "/sign-up";

  if (isAuthPage) return children;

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
