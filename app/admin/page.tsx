import { ClientRouteGuard } from "../_components/ClientRouteGuard";
import { PortalShell } from "../_components/PortalShell";
import { AdminOperations } from "../_components/AdminOperations";
import { requireRole } from "../../lib/auth/server";

export default async function AdminPage() {
  await requireRole(["admin"], "/admin");
  return <ClientRouteGuard nextPath="/admin" allowedRoles={["admin"]}><PortalShell eyebrow="ADMIN ACCESS" title="Care operations." description="Review operational events and moderate customer feedback within the existing administrator boundary."><AdminOperations /></PortalShell></ClientRouteGuard>;
}
