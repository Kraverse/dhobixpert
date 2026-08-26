"use client";

import { LogOut } from "lucide-react";
import { FormEvent, useState } from "react";

export function SignOutButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setError(null);

    try {
      const response = await fetch("/auth/signout", {
        method: "POST",
        credentials: "same-origin",
        redirect: "follow",
      });

      if (!response.ok) throw new Error("Sign-out request was not accepted.");
      window.location.replace("/");
    } catch {
      setError("We could not sign you out. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="text-right">
      <form action="/auth/signout" method="post" onSubmit={onSubmit}>
        <button type="submit" disabled={busy} className="inline-flex items-center gap-2 text-sm font-bold text-[#31596F] hover:text-[#1667D9] disabled:cursor-wait disabled:opacity-70">
          <LogOut className="h-4 w-4" /> {busy ? "Signing out…" : "Sign out"}
        </button>
      </form>
      {error && <p role="alert" className="mt-2 text-xs font-medium text-[#B54747]">{error}</p>}
    </div>
  );
}
