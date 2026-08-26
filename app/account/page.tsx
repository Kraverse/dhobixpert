import { ClientRouteGuard } from "../_components/ClientRouteGuard";
import { PortalShell } from "../_components/PortalShell";
import { AccountManager } from "../_components/AccountManager";
import { AccountEngagement } from "../_components/AccountEngagement";
import { requireUser } from "../../lib/auth/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const { user } = await requireUser("/account");

  return <ClientRouteGuard nextPath="/account"><PortalShell eyebrow="YOUR CARE SPACE" title="Account, made simple." description="Keep the details that make every pickup feel considered, accurate, and close at hand."><AccountManager email={user.email ?? null} /><AccountEngagement /></PortalShell></ClientRouteGuard>;
}
