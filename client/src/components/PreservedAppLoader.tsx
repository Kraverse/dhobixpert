"use client";

import { useEffect, useState, type ComponentType } from "react";

type AppComponent = ComponentType;

export function PreservedAppLoader() {
  const [App, setApp] = useState<AppComponent | null>(null);

  useEffect(() => {
    let active = true;

    import("@/App").then((module) => {
      if (active) setApp(() => module.default);
    });

    return () => {
      active = false;
    };
  }, []);

  return App ? (
    <App />
  ) : (
    <div className="min-h-screen bg-[#FAFCFC] px-6 py-10 text-[#102F4A]" aria-busy="true" aria-live="polite">
      <div className="mx-auto max-w-6xl rounded-[2rem] border border-[#D9E9ED] bg-white/80 px-6 py-8 shadow-[0_18px_52px_rgba(16,47,74,0.08)] sm:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#417A91]">DhobyExpert</p>
        <p className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">Thoughtful care, loading.</p>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#537083]">Preparing the DhobyExpert experience while keeping your account and order information protected.</p>
      </div>
    </div>
  );
}
