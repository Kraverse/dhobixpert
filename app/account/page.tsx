import { ClientRouteGuard } from "../_components/ClientRouteGuard";
import { PortalShell } from "../_components/PortalShell";
import { AccountManager } from "../_components/AccountManager";
import { AccountEngagement } from "../_components/AccountEngagement";
import { requireUser } from "../../lib/auth/server";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const { user } = await requireUser("/account");

  return <ClientRouteGuard nextPath="/account"><PortalShell eyebrow="YOUR CARE SPACE" title="Account, made simple." description="Keep the details that make every pickup feel considered, accurate, and close at hand."><nav aria-label="Account sections" className="mb-8 flex flex-wrap gap-2 rounded-2xl border border-[#D7E7E9] bg-[#F7FBFB] p-3 text-sm font-bold text-[#31596F]">{[["Profile", "#profile"], ["Orders", "#orders"], ["Addresses", "#addresses"], ["Notifications", "#notifications"], ["Reviews", "#reviews"]].map(([label, href]) => <a key={href} href={href} className="rounded-xl px-3 py-2 transition hover:bg-white hover:text-[#1667D9]">{label}</a>)}</nav><AccountManager email={user.email ?? null} /><AccountEngagement /></PortalShell></ClientRouteGuard>;
}
