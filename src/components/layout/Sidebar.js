"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import NavIcon from "@/components/ui/NavIcon";

export default function Sidebar() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const menu = [
    { href: "/", label: t.dashboard, icon: "dashboard" },
    { href: "/transactions", label: t.transactions, icon: "transactions" },
    { href: "/calendar", label: t.calendar, icon: "calendar" },
    { href: "/daily", label: t.daily, icon: "daily" },
    { href: "/monthly", label: t.monthly, icon: "monthly" },
    { href: "/status", label: t.status, icon: "status" },
    { href: "/accounts", label: t.accounts, icon: "accounts" },
    { href: "/deposits", label: t.deposits, icon: "deposits" },
    { href: "/loans", label: t.loans, icon: "loans" },
    { href: "/bookmarks", label: t.bookmarks, icon: "bookmarks" },
  ];

  return (
    <aside className="hidden md:flex w-52.5 shrink-0 min-h-screen flex-col bg-white border-r border-[#edf1ee] px-4 py-5 sticky top-0 h-screen">
      <div className="flex items-center gap-3 mb-8 px-1">
        <div className="relative h-10 w-10 shrink-0 overflow-hidden">
          <Image
            src="/brand-logo.png"
            alt="Money Tab"
            width={60}
            height={60}
            className="absolute left-1/2 top-1/2 h-15 w-15 max-w-none -translate-x-1/2 -translate-y-1/2"
            priority
          />
        </div>
        <div>
          <h1 className="font-sans! font-bold text-[15px] leading-tight text-[#18211d]">Money Tab</h1>
          <p className="text-[10px] text-[#7d8c84] mt-0.5">Track every money, every day</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1.5">
        {menu.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] transition ${
                active
                  ? "bg-[#123f43] text-white font-bold"
                  : "text-[#26362e] hover:bg-[#edf3ef]"
              }`}
            >
              <NavIcon name={item.icon} className="h-4.5 w-4.5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <Link
        href="/add"
        className="mt-auto bg-[#123f43] hover:bg-[#0d3437] text-white text-center text-[13px] font-bold py-3 rounded-lg transition"
      >
        + {t.add}
      </Link>
    </aside>
  );
}