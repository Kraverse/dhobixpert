"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalRouteError({
  error,
  reset,
}: Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>) {
  useEffect(() => {
    console.error("Route rendering error", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-[#FAFCFC] px-6 py-12 text-[#102F4A] sm:py-20">
      <section className="mx-auto max-w-2xl rounded-[2rem] border border-[#D9E9ED] bg-white px-7 py-10 shadow-[0_18px_52px_rgba(16,47,74,0.08)] sm:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#417A91]">DhobyExpert</p>
        <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">A thoughtful pause.</h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-[#537083]">
          We could not complete that view just now. Your account, order, and payment status have not been changed.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-[#0F6179] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0A5267] focus:outline-none focus:ring-2 focus:ring-[#0F6179] focus:ring-offset-2"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-full border border-[#B9D7DF] px-5 py-3 text-sm font-semibold text-[#174B63] transition hover:border-[#0F6179] hover:bg-[#F1F8FA] focus:outline-none focus:ring-2 focus:ring-[#0F6179] focus:ring-offset-2"
          >
            Return home
          </Link>
        </div>
      </section>
    </main>
  );
}
