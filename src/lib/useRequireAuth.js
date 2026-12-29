"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useLanguage } from "@/context/LanguageContext";
import { showToast } from "@/components/ui/Toast";

const RETURN_TO_KEY = "money-tab-return-to";

export function useRequireAuth() {
  const router = useRouter();
  const { t } = useLanguage();
  const { data: session } = authClient.useSession();

  function requireSignIn() {
    if (session?.user) return true;
    const returnTo = `${window.location.pathname}${window.location.search}`;
    sessionStorage.setItem(RETURN_TO_KEY, returnTo);
    showToast(t.signInRequired, "error");
    router.push("/sign-in");
    return false;
  }

  return { isAuthenticated: Boolean(session?.user), requireSignIn };
}

export function getPostAuthPath() {
  const path = sessionStorage.getItem(RETURN_TO_KEY);
  sessionStorage.removeItem(RETURN_TO_KEY);
  return path && path.startsWith("/") && !path.startsWith("//") && !path.includes("\\")
    ? path
    : "/";
}
