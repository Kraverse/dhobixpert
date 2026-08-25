import "server-only";

import { NextResponse } from "next/server";
import { createClient } from "../supabase/server";
import { createAdminClient } from "../supabase/admin";

export async function requireAdminApiUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { response: NextResponse.json({ error: "Authentication is required." }, { status: 401 }) };
  const { data: profile, error } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (error || profile?.role !== "admin") return { response: NextResponse.json({ error: "Administrator authorization is required." }, { status: 403 }) };
  return { user, supabase, admin: createAdminClient() };
}
