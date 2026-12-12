import { ClientRouteGuard } from "../_components/ClientRouteGuard";
import { PortalShell } from "../_components/PortalShell";
import { AdminOperations } from "../_components/AdminOperations";
import { ContactMessages } from "../_components/ContactMessages";
import { requireRole } from "../../lib/auth/server";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Care operations",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await requireRole(["admin"], "/admin");
  return <ClientRouteGuard nextPath="/admin" allowedRoles={["admin"]}><PortalShell eyebrow="ADMIN ACCESS" title="Care operations." description="Review recent customer booking statuses, operational events, customer feedback, and direct customer enquiries within the existing administrator boundary."><div className="space-y-8"><AdminOperations /><ContactMessages /></div></PortalShell></ClientRouteGuard>;
}
