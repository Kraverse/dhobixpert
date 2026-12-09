import { ClientRouteGuard } from "../_components/ClientRouteGuard";
import { AdminOperations } from "../_components/AdminOperations";
import { requireRole } from "../../lib/auth/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin operations",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await requireRole(["admin"], "/admin");
  return <ClientRouteGuard nextPath="/admin" allowedRoles={["admin"]}><AdminOperations /></ClientRouteGuard>;
}
