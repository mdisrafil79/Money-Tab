"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { authClient } from "@/lib/auth-client";
import { getPostAuthPath } from "@/lib/useRequireAuth";

export default function AuthForm({ mode }) {
  const { t } = useLanguage();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSignUp = mode === "sign-up";

  async function submit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const result = isSignUp
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password });

      if (result.error) {
        setError(result.error.message || t.authGenericError);
        return;
      }

      router.replace(getPostAuthPath());
      router.refresh();
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : t.authGenericError);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function signInWithGoogle() {
    setError("");
    setIsSubmitting(true);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: getPostAuthPath(),
      });
      if (result.error) setError(result.error.message || t.authGenericError);
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : t.authGenericError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f8f7] px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-[#e3eae4] bg-white p-6 shadow-[0_16px_50px_rgba(28,79,76,0.09)] sm:p-8">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#123f43] text-2xl text-white">
            ৳
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#56877d]">
            Money Tab
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[#18211d]">
            {isSignUp ? t.createAccount : t.welcomeBack}
          </h1>
          <p className="mt-2 text-sm text-[#7d8c84]">
            {isSignUp ? t.signUpDescription : t.signInDescription}
          </p>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-3">
          {isSignUp && (
            <>
              <label htmlFor="auth-name" className="text-xs font-bold text-gray-600">
                {t.name}
              </label>
              <input
                id="auth-name"
                autoComplete="name"
                required
                maxLength={80}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-xl border border-[#e3eae4] bg-white px-4 py-3 text-sm"
              />
            </>
          )}
          <label htmlFor="auth-email" className="text-xs font-bold text-gray-600">
            {t.email}
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-xl border border-[#e3eae4] bg-white px-4 py-3 text-sm"
          />
          <label htmlFor="auth-password" className="text-xs font-bold text-gray-600">
            {t.password}
          </label>
          <input
            id="auth-password"
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-xl border border-[#e3eae4] bg-white px-4 py-3 text-sm"
          />
          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 rounded-xl bg-[#123f43] py-3.5 text-sm font-bold text-white transition hover:bg-[#0d3437] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? t.pleaseWait : isSignUp ? t.signUp : t.signIn}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-[#9aa79f]">
          <span className="h-px flex-1 bg-[#e8edea]" />
          {t.orContinueWith}
          <span className="h-px flex-1 bg-[#e8edea]" />
        </div>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={signInWithGoogle}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e3eae4] bg-white py-3 text-sm font-bold text-[#26362e] hover:bg-[#f7f9f8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span aria-hidden="true" className="text-base font-bold text-[#4285f4]">G</span>
          {t.continueWithGoogle}
        </button>

        <p className="mt-6 text-center text-sm text-[#66776f]">
          {isSignUp ? t.alreadyHaveAccount : t.dontHaveAccount}{" "}
          <Link
            href={isSignUp ? "/sign-in" : "/sign-up"}
            className="font-bold text-[#123f43] hover:underline"
          >
            {isSignUp ? t.signIn : t.signUp}
          </Link>
        </p>
      </section>
    </main>
  );
}
