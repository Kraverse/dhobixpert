"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, KeyRound, LoaderCircle, Mail, ShieldCheck } from "lucide-react";
import { createClient } from "../../lib/supabase/client";

type AuthMode = "login" | "signup" | "recover" | "reset";
type AuthAudience = "customer" | "admin";

const copy: Record<AuthMode, { eyebrow: string; title: string; description: string; action: string }> = {
  login: { eyebrow: "CUSTOMER ACCESS", title: "Welcome back.", description: "Sign in to review your care details and saved pickup preferences.", action: "Sign in" },
  signup: { eyebrow: "CREATE YOUR ACCOUNT", title: "Care, made personal.", description: "Create an account to keep your care history and preferences in one quiet place.", action: "Create account" },
  recover: { eyebrow: "ACCOUNT RECOVERY", title: "Reset with confidence.", description: "We will send a secure password-reset link to your verified email address.", action: "Send reset link" },
  reset: { eyebrow: "NEW PASSWORD", title: "Choose a new password.", description: "Use a strong password you do not reuse elsewhere.", action: "Update password" },
};

function safeNextPath() {
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/account";

  try {
    const target = new URL(next, window.location.origin);
    if (target.origin !== window.location.origin) return "/account";
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return "/account";
  }
}

function friendlyError(mode: AuthMode, caught: unknown) {
  if (mode === "login") return "We couldn’t sign you in with those details. Check your email and password, then try again.";
  if (caught instanceof Error && ["Use at least 10 characters for your new password.", "Your password confirmation does not match."].includes(caught.message)) return caught.message;
  if (mode === "recover") return "We couldn’t send a reset link right now. Please try again shortly.";
  return "We couldn’t complete that request. Please try again.";
}

export function AuthPanel({ mode, audience = "customer" }: { mode: AuthMode; audience?: AuthAudience }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const content = useMemo(() => audience === "admin" && mode === "login" ? { eyebrow: "ADMIN ACCESS", title: "DhobiXpert Admin.", description: "Secure operations access for authorised DhobiXpert team members.", action: "Sign in" } : copy[mode], [audience, mode]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setStatus(null);

    try {
      const supabase = createClient();
      const origin = window.location.origin;

      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        window.location.replace(safeNextPath());
        return;
      }

      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName }, emailRedirectTo: `${origin}/auth/login?verified=1` },
        });
        if (signUpError) throw signUpError;
        setStatus(data.session ? "Your account is ready. Redirecting to your account…" : "Check your email to verify your account, then return here to sign in.");
        if (data.session) window.setTimeout(() => window.location.replace("/account"), 700);
        return;
      }

      if (mode === "recover") {
        const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/reset-password` });
        if (recoveryError) throw recoveryError;
        setStatus("If an account exists for this address, a secure reset link is on its way.");
        return;
      }

      if (password.length < 10) throw new Error("Use at least 10 characters for your new password.");
      if (password !== confirmation) throw new Error("Your password confirmation does not match.");
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setStatus("Your password has been updated. You can now continue to your account.");
    } catch (caught) {
      setError(friendlyError(mode, caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7FBFB] px-5 py-8 text-[#102C45] sm:px-8 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:p-10">
      <section className="relative hidden overflow-hidden rounded-[2.5rem] bg-[#102C45] p-12 text-white lg:flex lg:min-h-[calc(100vh-5rem)] lg:flex-col lg:justify-between">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full border border-white/20" />
        <div className="absolute bottom-20 left-0 h-64 w-64 rounded-full bg-[#7DD3E8]/20 blur-3xl" />
        <Link href="/" className="relative z-10 font-serif text-2xl tracking-[-0.06em]">DhobiXpert</Link>
        <div className="relative z-10 max-w-md">
          <p className="mb-5 text-xs font-bold tracking-[0.2em] text-[#9CE5F1]">DOORSTEP TEXTILE CARE</p>
          <h1 className="font-serif text-6xl leading-[0.95] tracking-[-0.055em]">Fresh clothes.<br /><em className="text-[#9CE5F1]">Zero hassle.</em></h1>
          <p className="mt-8 max-w-sm text-base leading-7 text-slate-200">Your account keeps practical details—addresses, preferences, and future care updates—secure and close at hand.</p>
        </div>
        <p className="relative z-10 flex items-center gap-2 text-sm text-slate-300"><ShieldCheck className="h-4 w-4 text-[#9CE5F1]" /> Email and password authentication</p>
      </section>

      <section className="mx-auto flex w-full max-w-lg items-center py-8 lg:py-0">
        <div className="w-full rounded-[2rem] border border-[#D7E7E9] bg-white p-7 shadow-[0_24px_70px_rgba(16,44,69,0.09)] sm:p-10">
          <Link href="/" className="mb-12 inline-flex items-center gap-2 text-sm font-semibold text-[#31596F] transition hover:text-[#1667D9] lg:hidden"><ArrowLeft className="h-4 w-4" /> Back to DhobiXpert</Link>
          <p className="text-[11px] font-extrabold tracking-[0.19em] text-[#537685]">{content.eyebrow}</p>
          <h2 className="mt-3 font-serif text-5xl tracking-[-0.055em] text-[#102C45]">{content.title}</h2>
          <p className="mt-4 max-w-md text-base leading-7 text-[#5C7180]">{content.description}</p>

          <form className="mt-9 space-y-5" onSubmit={onSubmit}>
            {mode === "signup" && <Field label="Full name" value={fullName} onChange={setFullName} autoComplete="name" required disabled={busy} />}
            {mode !== "reset" && <Field label="Email address" value={email} onChange={setEmail} autoComplete="email" inputMode="email" type="email" required disabled={busy} />}
            {mode !== "recover" && <Field label={mode === "reset" ? "New password" : "Password"} value={password} onChange={setPassword} autoComplete={mode === "signup" ? "new-password" : "current-password"} type="password" minLength={mode === "reset" ? 10 : 8} required disabled={busy} />}
            {mode === "reset" && <Field label="Confirm new password" value={confirmation} onChange={setConfirmation} autoComplete="new-password" type="password" minLength={10} required disabled={busy} />}

            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">{error}</p>}
            {status && <p role="status" className="flex gap-3 rounded-xl border border-cyan-100 bg-cyan-50 px-4 py-3 text-sm leading-6 text-[#215269]"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1667D9]" />{status}</p>}
            {busy && <p role="status" aria-live="polite" className="flex items-center gap-2 text-sm font-semibold text-[#31596F]"><LoaderCircle className="h-4 w-4 animate-spin" />{mode === "login" ? "Signing you in securely…" : "Working securely…"}</p>}

            <button suppressHydrationWarning disabled={busy} aria-busy={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1667D9] px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_24px_rgba(22,103,217,0.18)] transition hover:bg-[#0E57B9] disabled:cursor-wait disabled:opacity-70">
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : mode === "recover" ? <Mail className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}{busy ? (mode === "login" ? "Signing in…" : "Please wait…") : content.action}
            </button>
          </form>

          <AuthLinks mode={mode} audience={audience} />
        </div>
      </section>
    </main>
  );
}

function Field({ label, value, onChange, type = "text", autoComplete, inputMode, required, minLength, disabled }: { label: string; value: string; onChange: (value: string) => void; type?: string; autoComplete?: string; inputMode?: "email"; required?: boolean; minLength?: number; disabled?: boolean }) {
  return <label className="block text-sm font-bold text-[#203B50]"><span className="mb-2 block">{label}</span><input suppressHydrationWarning value={value} onChange={(event) => onChange(event.target.value)} type={type} autoComplete={autoComplete} inputMode={inputMode} required={required} minLength={minLength} disabled={disabled} className="h-12 w-full rounded-xl border border-[#C9DCE1] bg-[#FBFDFD] px-4 text-[#102C45] outline-none transition placeholder:text-slate-400 focus:border-[#1667D9] focus:ring-4 focus:ring-blue-100 disabled:cursor-wait disabled:bg-slate-100" /></label>;
}

function AuthLinks({ mode, audience }: { mode: AuthMode; audience: AuthAudience }) {
  if (mode === "login" && audience === "admin") return <div className="mt-7 flex flex-wrap items-center justify-between gap-3 text-sm"><Link className="font-semibold text-[#1667D9] hover:underline" href="/auth/forgot-password">Forgot password?</Link><span className="text-[#607786]">Customer account? <Link className="font-bold text-[#1667D9] hover:underline" href="/auth/login">Customer login</Link></span></div>;
  if (mode === "login") return <div className="mt-7 flex flex-wrap items-center justify-between gap-3 text-sm"><Link className="font-semibold text-[#1667D9] hover:underline" href="/auth/forgot-password">Forgot password?</Link><span className="text-[#607786]">New here? <Link className="font-bold text-[#1667D9] hover:underline" href="/auth/sign-up">Create an account</Link></span></div>;
  if (mode === "signup") return <p className="mt-7 text-sm text-[#607786]">Already have an account? <Link className="font-bold text-[#1667D9] hover:underline" href="/auth/login">Sign in</Link></p>;
  if (mode === "recover") return <p className="mt-7 text-sm text-[#607786]">Remembered it? <Link className="font-bold text-[#1667D9] hover:underline" href="/auth/login">Return to sign in</Link></p>;
  return <p className="mt-7 text-sm text-[#607786]">Finished? <Link className="font-bold text-[#1667D9] hover:underline" href="/account">Continue to your account</Link></p>;
}
