import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const nav = readFileSync(new URL("../client/src/components/NavBar.tsx", import.meta.url), "utf8");

describe("public navigation authentication states", () => {
  it("loads the signed-in role from the existing authorized profile API without creating a second auth mechanism", () => {
    expect(nav).toContain('fetch("/api/account/profile"');
    expect(nav).toContain('credentials: "same-origin"');
    expect(nav).toContain('status: "anonymous"');
    expect(nav).toContain('status: "authenticated"');
  });

  it("keeps customer links operationally scoped and separate from administrator controls", () => {
    expect(nav).toContain('label: "Account overview"');
    expect(nav).toContain('label: "My orders"');
    expect(nav).toContain('label: "Saved addresses"');
    expect(nav).toContain('label: "Notifications"');
    expect(nav).toContain('label: "My reviews"');
    expect(nav).not.toContain('label: "Admin dashboard"');
    expect(nav).toContain('state.profile?.role === "admin"');
    expect(nav).toContain("Admin dashboard");
  });

  it("preserves an accessible mobile account path and session-ending form", () => {
    expect(nav).toContain("function MobileSessionLinks");
    expect(nav).toContain('action="/auth/signout" method="post"');
    expect(nav).toContain('aria-label="Checking account status"');
  });
});
