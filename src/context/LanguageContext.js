"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { translations } from "@/lib/translations";

const LanguageContext = createContext();
const LANGUAGE_STORAGE_KEY = "language";
const LANGUAGE_CHANGE_EVENT = "languagechange";

function getLanguageSnapshot() {
  const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return saved === "bn" ? "bn" : "en";
}

function subscribeToLanguage(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener(LANGUAGE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LANGUAGE_CHANGE_EVENT, callback);
  };
}

export function LanguageProvider({ children }) {
  const language = useSyncExternalStore(
    subscribeToLanguage,
    getLanguageSnapshot,
    () => "en"
  );

  function changeLanguage(lang) {
    if (lang !== "en" && lang !== "bn") return;
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
  }

  const t = translations[language];

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}