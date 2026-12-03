import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const authPanel = readFileSync(new URL("../app/_components/AuthPanel.tsx", import.meta.url), "utf8");

describe("authentication navigation", () => {
  it("uses a browser-level redirect only after Supabase confirms an email/password session", () => {
    expect(authPanel).toContain("supabase.auth.signInWithPassword({ email, password })");
    expect(authPanel).toContain("if (signInError) throw signInError;");
    expect(authPanel).toContain("window.location.replace(safeNextPath())");
  });

  it("keeps return-path validation local and avoids the App Router client navigation hook", () => {
    expect(authPanel).toContain('!next.startsWith("/") || next.startsWith("//")');
    expect(authPanel).toContain("new URL(next, window.location.origin)");
    expect(authPanel).toContain("target.origin !== window.location.origin");
    expect(authPanel).not.toContain('import { useRouter } from "next/navigation"');
    expect(authPanel).not.toContain("router.replace(");
  });

  it("tolerates password-manager attributes added before hydration without hiding the sign-in form", () => {
    expect(authPanel).toContain("<input suppressHydrationWarning");
    expect(authPanel).toContain("<button suppressHydrationWarning");
  });
});
