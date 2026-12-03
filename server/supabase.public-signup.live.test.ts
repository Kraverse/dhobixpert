import { afterEach, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { hasSupabaseTestCredentials } from "./test-helpers/supabase-test-env";

const createdIds: string[] = [];

function config() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!rawUrl || !anonKey || !serviceRoleKey) throw new Error("Supabase test credentials are unavailable.");
  return { url: rawUrl.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, ""), anonKey, serviceRoleKey };
}

afterEach(async () => {
  if (!hasSupabaseTestCredentials) return;
  const { url, serviceRoleKey } = config();
  const admin = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
  await Promise.all(createdIds.splice(0).map((id) => admin.auth.admin.deleteUser(id)));
});

describe("live public customer registration", () => {
  it.skipIf(!hasSupabaseTestCredentials || process.env.PHASE_C_RUN_PUBLIC_SIGNUP !== "true")("creates an email/password customer through the browser-safe signup API and profile trigger", async () => {
    const { url, anonKey, serviceRoleKey } = config();
    const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const email = `phase-c-public-${suffix}@mailinator.com`;
    const password = `PhaseC!${suffix}A9`;
    const publicClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const admin = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });

    const { data, error } = await publicClient.auth.signUp({
      email,
      password,
      options: { data: { full_name: "Phase C Public Sign-up Test" }, emailRedirectTo: "http://localhost:3000/auth/login?verified=1" },
    });
    expect(error).toBeNull();
    expect(data.user?.id).toBeTruthy();
    createdIds.push(data.user!.id);
    const { data: profile, error: profileError } = await admin.from("profiles").select("id, role").eq("id", data.user!.id).single();
    expect(profileError).toBeNull();
    expect(profile).toMatchObject({ id: data.user!.id, role: "customer" });
  }, 30_000);
});
