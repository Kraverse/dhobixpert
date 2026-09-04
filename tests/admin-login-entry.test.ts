import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const footer = readFileSync(new URL("../src/components/Footer.tsx", import.meta.url), "utf8");
const adminLoginPage = readFileSync(new URL("../src/app/admin/login/page.tsx", import.meta.url), "utf8");
const authPanel = readFileSync(new URL("../src/app/_components/AuthPanel.tsx", import.meta.url), "utf8");
const adminPage = readFileSync(new URL("../src/app/admin/page.tsx", import.meta.url), "utf8");

describe("administrator login entry", () => {
  it("keeps the administrator entry subtle and footer-only", () => {
    expect(footer).toContain('href="/admin/login"');
    expect(footer).toContain("Admin Login");
    expect(footer).not.toContain("Owner access");
  });

  it("uses the existing authentication panel with an administrator presentation rather than a second credential system", () => {
    expect(adminLoginPage).toContain('<AuthPanel mode="login" audience="admin" />');
    expect(authPanel).toContain('type AuthAudience = "customer" | "admin"');
    expect(authPanel).toContain("DhobiExpert Admin.");
    expect(authPanel).toContain("supabase.auth.signInWithPassword");
  });

  it("keeps only the sign-in entry public while the administrator dashboard remains role-protected", () => {
    const routeAccess = readFileSync(new URL("../src/lib/auth/route-access.ts", import.meta.url), "utf8");
    expect(routeAccess).toContain('if (path === "/admin/login") return null;');
    expect(routeAccess).toContain('if (path.startsWith("/admin")) return "admin";');
  });

  it("retains server-side administrator role enforcement on the dashboard", () => {
    expect(adminPage).toContain('requireRole(["admin"], "/admin")');
    expect(adminPage).toContain('allowedRoles={["admin"]}');
  });
});
