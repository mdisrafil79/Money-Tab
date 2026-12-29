"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import NavIcon from "@/components/ui/NavIcon";

export default function BottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [moreOpen, setMoreOpen] = useState(false);

  const leftMenu = [
    { href: "/", label: t.dashboard, icon: "dashboard" },
    { href: "/calendar", label: t.calendar, icon: "calendar" },
  ];

  const rightMenu = [
    { href: "/status", label: t.status, icon: "status" },
    { href: "/accounts", label: t.accounts, icon: "accounts" },
  ];

  const moreMenu = [
    { href: "/transactions", label: t.transactions, icon: "transactions" },
    { href: "/daily", label: t.daily, icon: "daily" },
    { href: "/monthly", label: t.monthly, icon: "monthly" },
    { href: "/deposits", label: t.deposits, icon: "deposits" },
    { href: "/loans", label: t.loans, icon: "loans" },
    { href: "/bookmarks", label: t.bookmarks, icon: "bookmarks" },
  ];
  const moreActive = moreMenu.some((item) => pathname === item.href);

  function NavItem({ item }) {
    const active = pathname === item.href;
    return (
      <Link
        href={item.href}
        onClick={() => setMoreOpen(false)}
        className={`flex min-w-0 flex-1 flex-col items-center gap-1 py-2 text-[9px] leading-none ${
          active ? "text-[#123f43] font-bold" : "text-gray-500"
        }`}
      >
        <NavIcon name={item.icon} className="h-5 w-5" />
        <span className="max-w-full truncate">{item.label}</span>
      </Link>
    );
  }

  return (
    <>
      {moreOpen && (
        <button
          type="button"
          aria-label={t.closeMenu}
          onClick={() => setMoreOpen(false)}
          className="md:hidden fixed inset-0 z-40 bg-black/10"
        />
      )}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-end border-t border-[#e3eae4] bg-white px-1 pb-2 shadow-[0_-6px_20px_rgba(28,79,76,0.06)]">
        {leftMenu.map((item) => (
          <NavItem key={item.href} item={item} />
        ))}

        <Link
          href="/add"
          aria-label={t.add}
          onClick={() => setMoreOpen(false)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#123f43] text-2xl text-white shadow-lg shadow-green-900/20"
        >
          +
        </Link>

        {rightMenu.map((item) => (
          <NavItem key={item.href} item={item} />
        ))}

        <button
          type="button"
          aria-expanded={moreOpen}
          aria-controls="mobile-more-menu"
          onClick={() => setMoreOpen((open) => !open)}
          className={`flex min-w-0 flex-1 flex-col items-center gap-1 py-2 text-[9px] leading-none ${
            moreActive || moreOpen ? "font-bold text-[#123f43]" : "text-gray-500"
          }`}
        >
          <NavIcon name="more" className="h-5 w-5" />
          <span className="max-w-full truncate">{t.more}</span>
        </button>

        {moreOpen && (
          <div
            id="mobile-more-menu"
            aria-label={t.morePages}
            className="absolute bottom-[calc(100%+8px)] right-2 w-64 max-w-[calc(100vw-1rem)] rounded-2xl border border-[#e3eae4] bg-white p-2 shadow-xl"
          >
            <p className="px-3 py-2 text-[11px] font-bold text-[#7d8c84]">
              {t.morePages}
            </p>
            {moreMenu.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${
                  pathname === item.href
                    ? "bg-[#123f43] font-bold text-white"
                    : "text-[#26362e] hover:bg-[#edf3ef]"
                }`}
              >
                <NavIcon name={item.icon} className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </nav>
    </>
  );
}