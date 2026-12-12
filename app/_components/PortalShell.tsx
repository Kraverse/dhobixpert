import Link from "next/link";
import { Home, LogOut, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

/** Shared protected-shell presentation only; authentication and route behavior remain unchanged. */
export function PortalShell({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: ReactNode }) {
  return (
    <main className="portal-shell min-h-screen bg-[#F7F8FA] px-4 py-5 text-[#172033] sm:px-7 lg:px-10">
      <header className="portal-shell__header mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl border border-[#ECEEF2] bg-white px-5 py-4 shadow-[0_8px_28px_rgba(23,32,51,0.05)]">
        <Link href="/" aria-label="DhobiXpert home" className="inline-flex items-center gap-2">
          <span className="flex flex-col font-sans text-[1.1rem] font-black leading-[0.78] tracking-[-0.075em] text-[#F36B1D]">
            <span>DHOBI</span>
            <span className="mt-1">XPERT</span>
          </span>
        </Link>
        <nav aria-label="Account navigation" className="flex items-center gap-4">
          <Link href="/" className="portal-shell__link inline-flex items-center gap-2 text-sm font-bold text-[#48556A] hover:text-[#F36B1D]"><Home className="h-4 w-4" /> Home</Link>
          <form action="/auth/signout" method="post"><button className="portal-shell__link inline-flex items-center gap-2 text-sm font-bold text-[#48556A] hover:text-[#F36B1D]"><LogOut className="h-4 w-4" /> Sign out</button></form>
        </nav>
      </header>
      <section className="portal-shell__content mx-auto max-w-6xl py-10 sm:py-14">
        <p className="text-[11px] font-extrabold tracking-[0.19em] text-[#F36B1D]">{eyebrow}</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-black tracking-[-0.055em] text-[#172033] sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#667085]">{description}</p>
        <div className="portal-shell__panel mt-8 rounded-[1.5rem] border border-[#ECEEF2] bg-white p-5 shadow-[0_16px_45px_rgba(23,32,51,0.05)] sm:p-8">{children}</div>
      </section>
    </main>
  );
}

export function AccessNotice({ title, detail }: { title: string; detail: string }) {
  return <div className="flex gap-4 rounded-2xl bg-[#FFF2E9] p-5 text-[#7A3715]"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#F36B1D]" /><div><h2 className="text-2xl font-bold text-[#172033]">{title}</h2><p className="mt-2 text-sm leading-6">{detail}</p></div></div>;
}
