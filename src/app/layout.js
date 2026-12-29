import "./globals.css";
import Sidebar from "@/components/layout/Sidebar";
import BottomNav from "@/components/layout/BottomNav";
import Header from "@/components/layout/Header";
import { LanguageProvider } from "@/context/LanguageContext";
import { MoneyProvider } from "@/context/MoneyContext";
import Toast from "@/components/ui/Toast";

export const metadata = {
  title: "Money Tab",
  description: "Track your income, expense, deposits, loans and accounts",
  icons: {
    icon: "/brand-logo.png",
    shortcut: "/brand-logo.png",
    apple: "/brand-logo.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <MoneyProvider>
            <div className="flex min-h-screen bg-[#f6f8f7]">
              <Sidebar />
              <div className="flex-1 min-w-0">
                <Header />
                <main className="px-4 md:px-8 xl:px-10 pb-24 md:pb-10">{children}</main>
              </div>
            </div>
            <BottomNav />
            <Toast />
          </MoneyProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}