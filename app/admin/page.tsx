import { ClientRouteGuard } from "../_components/ClientRouteGuard";
import { AccessNotice, PortalShell } from "../_components/PortalShell";
import { requireRole } from "../../lib/auth/server";

export default async function AdminPage() {
  await requireRole(["admin"], "/admin");
  return <ClientRouteGuard nextPath="/admin" allowedRoles={["admin"]}><PortalShell eyebrow="ADMIN ACCESS" title="Operations foundation." description="This protected space confirms server and client role enforcement before operational tools are introduced."><AccessNotice title="Administrator authorization verified" detail="Catalog, pricing, order, and staff-management tools are intentionally deferred to their approved delivery phases." /></PortalShell></ClientRouteGuard>;
}
