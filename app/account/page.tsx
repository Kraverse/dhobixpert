import { ClientRouteGuard } from "../_components/ClientRouteGuard";
import { AccessNotice, PortalShell } from "../_components/PortalShell";
import { requireUser } from "../../lib/auth/server";

export default async function AccountPage() {
  const { supabase, user } = await requireUser("/account");
  const { data: profile } = await supabase.from("profiles").select("full_name, role").eq("id", user.id).maybeSingle();
  const displayName = profile?.full_name || user.email?.split("@")[0] || "there";

  return <ClientRouteGuard nextPath="/account"><PortalShell eyebrow="YOUR CARE SPACE" title={`Welcome, ${displayName}.`} description="Your account is protected by the same careful handling we bring to every pickup."><AccessNotice title="Account foundation is active" detail="Your authenticated profile and saved addresses are secured with account-level access rules. Account preferences and address editing will arrive in the next approved phase." /><dl className="mt-8 grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-[#D7E7E9] p-5"><dt className="text-[11px] font-bold tracking-[0.16em] text-[#537685]">SIGNED-IN EMAIL</dt><dd className="mt-2 text-base font-semibold">{user.email}</dd></div><div className="rounded-2xl border border-[#D7E7E9] p-5"><dt className="text-[11px] font-bold tracking-[0.16em] text-[#537685]">ACCESS ROLE</dt><dd className="mt-2 text-base font-semibold capitalize">{profile?.role?.replace("_", " ") || "customer"}</dd></div></dl></PortalShell></ClientRouteGuard>;
}
