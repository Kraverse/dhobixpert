import { redirect } from "next/navigation";
import { createClient } from "../supabase/server";

export type AppRole = "customer" | "admin" | "delivery_partner";

export async function requireUser(nextPath = "/account") {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect(`/auth/login?next=${encodeURIComponent(nextPath)}`);
  return { supabase, user };
}

export async function requireRole(allowedRoles: AppRole[], nextPath: "/admin" | "/delivery") {
  const { supabase, user } = await requireUser(nextPath);
  const { data: profile } = await supabase.from("profiles").select("role, full_name").eq("id", user.id).single();

  if (!profile || !allowedRoles.includes(profile.role as AppRole)) redirect("/account");
  return { supabase, user, profile };
}
