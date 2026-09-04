import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const signOutButton = readFileSync(new URL("../src/app/_components/SignOutButton.tsx", import.meta.url), "utf8");
const portalShell = readFileSync(new URL("../src/app/_components/PortalShell.tsx", import.meta.url), "utf8");
const signOutRoute = readFileSync(new URL("../src/app/auth/signout/route.ts", import.meta.url), "utf8");

describe("sign-out navigation", () => {
  it("ends the session through the existing POST route before returning the hydrated browser to the public homepage", () => {
    expect(signOutButton).toContain('fetch("/auth/signout"');
    expect(signOutButton).toContain('method: "POST"');
    expect(signOutButton).toContain('credentials: "same-origin"');
    expect(signOutButton).toContain('window.location.replace("/")');
    expect(signOutButton).toContain('action="/auth/signout" method="post"');
  });

  it("keeps the server route responsible for invalidating the Supabase session and returning a public redirect", () => {
    expect(signOutRoute).toContain("supabase.auth.signOut()");
    expect(signOutRoute).toContain('request.headers.get("origin")');
    expect(signOutRoute).toContain('request.headers.get("x-forwarded-host")');
    expect(signOutRoute).toContain("NextResponse.redirect(publicHomeUrl(request)");
    expect(signOutRoute).toContain("status: 303");
  });

  it("uses the resilient sign-out control in protected portal pages", () => {
    expect(portalShell).toContain('import { SignOutButton } from "./SignOutButton"');
    expect(portalShell).toContain("<SignOutButton />");
    expect(portalShell).not.toContain('<form action="/auth/signout" method="post">');
  });
});
