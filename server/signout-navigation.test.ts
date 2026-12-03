import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const signOutButton = readFileSync(new URL("../app/_components/SignOutButton.tsx", import.meta.url), "utf8");
const portalShell = readFileSync(new URL("../app/_components/PortalShell.tsx", import.meta.url), "utf8");
const signOutRoute = readFileSync(new URL("../app/auth/signout/route.ts", import.meta.url), "utf8");

describe("sign-out navigation", () => {
  it("ends the session through the existing POST route before returning the hydrated browser to the public homepage", () => {
    expect(signOutButton).toContain('fetch("/auth/signout"');
    expect(signOutButton).toContain('method: "POST"');
    expect(signOutButton).toContain('credentials: "same-origin"');
    expect(signOutButton).toContain('window.location.replace("/")');
    expect(signOutButton).toContain('action="/auth/signout" method="post"');
  });

  it("invalidates the Supabase session and redirects to the configured canonical origin", () => {
    expect(signOutRoute).toContain("supabase.auth.signOut()");
    expect(signOutRoute).toContain('new URL("/", SITE_URL)');
    expect(signOutRoute).toContain("NextResponse.redirect");
    expect(signOutRoute).toContain("status: 303");
    expect(signOutRoute).not.toContain('request.headers.get("origin")');
    expect(signOutRoute).not.toContain('request.headers.get("x-forwarded-host")');
  });

  it("uses the resilient sign-out control in protected portal pages", () => {
    expect(portalShell).toContain('<form action="/auth/signout" method="post">');
    expect(portalShell).toContain("Sign out");
    expect(portalShell).not.toContain("<SignOutButton />");
  });
});
