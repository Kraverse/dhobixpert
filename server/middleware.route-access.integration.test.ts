import { afterEach, describe, expect, it } from "vitest";
import { hasSupabaseTestCredentials } from "./test-helpers/supabase-test-env";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server";
import { updateSession } from "../lib/supabase/middleware";

const createdIds: string[] = [];

function config() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!rawUrl || !anonKey || !serviceRoleKey) throw new Error("Supabase test credentials are unavailable.");
  return { url: rawUrl.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, ""), anonKey, serviceRoleKey };
}

async function signedInRequest(path: string, accessToken: string, refreshToken: string) {
  const { url, anonKey } = config();
  const cookies: Array<{ name: string; value: string }> = [];
  const serverClient = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => [],
      setAll: (items) => cookies.push(...items.map(({ name, value }) => ({ name, value }))),
    },
  });
  const { error } = await serverClient.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
  expect(error).toBeNull();
  return new NextRequest(`http://localhost:3000${path}`, { headers: { cookie: cookies.map(({ name, value }) => `${name}=${value}`).join("; ") } });
}

afterEach(async () => {
  if (!hasSupabaseTestCredentials) return;
  const { url, serviceRoleKey } = config();
  const admin = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
  await Promise.all(createdIds.splice(0).map((id) => admin.auth.admin.deleteUser(id)));
});

describe.skipIf(!hasSupabaseTestCredentials)("Next middleware protected routes", () => {
  it("redirects unauthenticated account, admin, and delivery requests to their corresponding sign-in URLs", async () => {
    for (const path of ["/account", "/admin", "/delivery"]) {
      const response = await updateSession(new NextRequest(`http://localhost:3000${path}`));
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(`http://localhost:3000/auth/login?next=${encodeURIComponent(path)}`);
    }
  });

  it("redirects a signed-in customer away from admin and delivery while allowing the assigned delivery role", async () => {
    const { url, anonKey, serviceRoleKey } = config();
    const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const email = `phase-c-route-${suffix}@mailinator.com`;
    const password = `PhaseC!${suffix}A9`;
    const admin = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const publicClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: userData, error: createError } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    expect(createError).toBeNull();
    createdIds.push(userData.user!.id);
    const { data: sessionData, error: sessionError } = await publicClient.auth.signInWithPassword({ email, password });
    expect(sessionError).toBeNull();

    const adminDenied = await updateSession(await signedInRequest("/admin", sessionData.session!.access_token, sessionData.session!.refresh_token));
    const deliveryDenied = await updateSession(await signedInRequest("/delivery", sessionData.session!.access_token, sessionData.session!.refresh_token));
    expect(adminDenied.headers.get("location")).toBe("http://localhost:3000/account");
    expect(deliveryDenied.headers.get("location")).toBe("http://localhost:3000/account");

    const { error: deliveryRoleError } = await admin.from("profiles").update({ role: "delivery_partner" }).eq("id", userData.user!.id);
    expect(deliveryRoleError).toBeNull();
    const deliveryAllowed = await updateSession(await signedInRequest("/delivery", sessionData.session!.access_token, sessionData.session!.refresh_token));
    expect(deliveryAllowed.status).toBe(200);
    expect(deliveryAllowed.headers.get("location")).toBeNull();
  }, 30_000);
});
