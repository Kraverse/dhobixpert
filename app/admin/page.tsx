import { ClientRouteGuard } from "../_components/ClientRouteGuard";
import { AdminOperations } from "../_components/AdminOperations";
import { requireRole } from "../../lib/auth/server";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "DhobiXpert owner workspace",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await requireRole(["admin"], "/admin");
  return (
    <ClientRouteGuard nextPath="/admin" allowedRoles={["admin"]}>
      <AdminOperations />
    </ClientRouteGuard>
  );
}
