import Link from "next/link";
import { Home, LogOut, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

/** Shared protected-shell presentation only; authentication and route behavior remain unchanged. */
export function PortalShell({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: ReactNode }) {
  return <main className="portal-shell min-h-screen bg-[#F7FBFB] px-5 py-6 text-[#102C45] sm:px-8 lg:px-12"><header className="portal-shell__header mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl border border-white/80 bg-white/85 px-5 py-4 shadow-[0_8px_28px_rgba(16,44,69,0.05)] backdrop-blur"><Link href="/" className="portal-shell__brand font-serif text-xl tracking-[-0.06em]">DhobyExpert</Link><nav aria-label="Account navigation" className="flex items-center gap-4"><Link href="/" className="portal-shell__link inline-flex items-center gap-2 text-sm font-bold text-[#31596F] hover:text-[#1667D9]"><Home className="h-4 w-4" /> Home</Link><form action="/auth/signout" method="post"><button className="portal-shell__link inline-flex items-center gap-2 text-sm font-bold text-[#31596F] hover:text-[#1667D9]"><LogOut className="h-4 w-4" /> Sign out</button></form></nav></header><section className="portal-shell__content mx-auto max-w-6xl py-14"><p className="text-[11px] font-extrabold tracking-[0.19em] text-[#537685]">{eyebrow}</p><h1 className="mt-3 max-w-2xl font-serif text-5xl tracking-[-0.055em]">{title}</h1><p className="mt-4 max-w-2xl text-base leading-7 text-[#5C7180]">{description}</p><div className="portal-shell__panel mt-9 rounded-[1.75rem] border border-[#D7E7E9] bg-white p-6 shadow-[0_16px_45px_rgba(16,44,69,0.06)] sm:p-8">{children}</div></section></main>;
}

export function AccessNotice({ title, detail }: { title: string; detail: string }) {
  return <div className="flex gap-4 rounded-2xl bg-[#EAF8FA] p-5 text-[#215269]"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1667D9]" /><div><h2 className="font-serif text-2xl text-[#102C45]">{title}</h2><p className="mt-2 text-sm leading-6">{detail}</p></div></div>;
}
