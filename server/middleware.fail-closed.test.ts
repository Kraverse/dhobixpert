import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { updateSession } from "../lib/supabase/middleware";

const envKeys = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"] as const;
const originalEnv = new Map<string, string | undefined>();

beforeEach(() => {
  originalEnv.clear();
  for (const key of envKeys) {
    originalEnv.set(key, process.env[key]);
    delete process.env[key];
  }
});

afterEach(() => {
  for (const key of envKeys) {
    const value = originalEnv.get(key);
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("middleware fails closed without Supabase configuration", () => {
  it("redirects protected pages to sign-in", async () => {
    for (const path of ["/account", "/admin", "/delivery"]) {
      const response = await updateSession(new NextRequest(`http://localhost:3000${path}`));
      expect(response.status).toBe(307);
      expect(new URL(response.headers.get("location")!).searchParams.get("next")).toBe(path);
    }
  });

  it("returns 503 for protected API routes instead of passing through", async () => {
    for (const path of ["/api/admin/bookings", "/api/orders"]) {
      const response = await updateSession(new NextRequest(`http://localhost:3000${path}`));
      expect(response.status).toBe(503);
      expect(response.headers.get("cache-control")).toBe("no-store");
    }
  });

  it("leaves public pages available", async () => {
    const response = await updateSession(new NextRequest("http://localhost:3000/"));
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });
});
