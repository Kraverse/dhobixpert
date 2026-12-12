import { ClientRouteGuard } from "../_components/ClientRouteGuard";
import { AccessNotice, PortalShell } from "../_components/PortalShell";
import { requireRole } from "../../lib/auth/server";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Delivery partner access",
  robots: { index: false, follow: false },
};

export default async function DeliveryPage() {
  await requireRole(["delivery_partner", "admin"], "/delivery");
  return <ClientRouteGuard nextPath="/delivery" allowedRoles={["delivery_partner", "admin"]}><PortalShell eyebrow="DELIVERY ACCESS" title="Partner access is secured." description="This protected space establishes role-aware access without introducing delivery-management operations prematurely."><AccessNotice title="Delivery-partner authorization verified" detail="Assignments, routing, and status updates remain outside Phase C and will be added only after approval." /></PortalShell></ClientRouteGuard>;
}
