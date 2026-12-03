import { describe, expect, it } from "vitest";
import { hasSupabaseTestCredentials } from "./test-helpers/supabase-test-env";

function getProjectUrl() {
  const value = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!value) throw new Error("NEXT_PUBLIC_SUPABASE_URL is unavailable to the test runtime.");
  return value.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "");
}

describe("Supabase environment configuration", () => {
  it.skipIf(!hasSupabaseTestCredentials)("accepts the public anon key and server-only service role key", async () => {
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    expect(anonKey).toBeTruthy();
    expect(serviceRoleKey).toBeTruthy();

    const projectUrl = getProjectUrl();
    const settingsResponse = await fetch(`${projectUrl}/auth/v1/settings`, {
      headers: { apikey: anonKey! },
    });
    expect(settingsResponse.ok).toBe(true);

    const adminResponse = await fetch(`${projectUrl}/auth/v1/admin/users?page=1&per_page=1`, {
      headers: {
        apikey: serviceRoleKey!,
        Authorization: `Bearer ${serviceRoleKey!}`,
      },
    });
    expect(adminResponse.ok).toBe(true);
  });
});
