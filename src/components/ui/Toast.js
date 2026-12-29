"use client";

import { useEffect, useState } from "react";

const TOAST_EVENT = "money-tab-toast";

export function showToast(message, type = "success") {
  window.dispatchEvent(
    new CustomEvent(TOAST_EVENT, {
      detail: { id: Date.now(), message, type },
    })
  );
}

export default function Toast() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    function onToast(event) {
      const toast = event.detail;
      setToasts((current) => [...current, toast]);
      window.setTimeout(() => {
        setToasts((current) => current.filter((item) => item.id !== toast.id));
      }, 3000);
    }

    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, []);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed right-4 top-20 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm font-bold shadow-lg ${
            toast.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-[#d7e7df] bg-white text-[#123f43]"
          }`}
        >
          {toast.type === "error" ? "⚠" : "✓"} {toast.message}
        </div>
      ))}
    </div>
  );
}
