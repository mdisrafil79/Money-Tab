"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import NavIcon from "@/components/ui/NavIcon";

export default function BottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const leftMenu = [
    { href: "/", label: t.dashboard, icon: "dashboard" },
    { href: "/calendar", label: t.calendar, icon: "calendar" },
  ];

  const rightMenu = [
    { href: "/status", label: t.status, icon: "status" },
    { href: "/accounts", label: t.accounts, icon: "accounts" },
  ];

  function NavItem({ item }) {
    const active = pathname === item.href;
    return (
      <Link
        href={item.href}
        className={`flex flex-col items-center gap-0.5 flex-1 py-2 text- ${
          active ? "text-[#14532d] font-bold" : "text-gray-500"
        }`}
      >
        <NavIcon name={item.icon} className="h-5 w-5" />
        {item.label}
      </Link>
    );
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#e3eae4] flex items-end px-2 pb-2 z-50 shadow-[0_-6px_20px_rgba(28,79,76,0.06)]">
      {leftMenu.map((item) => (
        <NavItem key={item.href} item={item} />
      ))}

      <Link
        href="/add"
        className="w-14 h-14 -mt-6 rounded-full bg-[#14532d] text-white text-3xl flex items-center justify-center shadow-lg shadow-green-900/30 shrink-0"
      >
        +
      </Link>

      {rightMenu.map((item) => (
        <NavItem key={item.href} item={item} />
      ))}
    </nav>
  );
}