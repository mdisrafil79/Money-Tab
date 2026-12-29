import "./globals.css";
import AppFrame from "@/components/layout/AppFrame";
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
            <AppFrame>{children}</AppFrame>
            <Toast />
          </MoneyProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}