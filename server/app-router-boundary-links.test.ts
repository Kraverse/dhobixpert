import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const bookPage = readFileSync(new URL("../client/src/pages/Book.tsx", import.meta.url), "utf8");
const trackingPage = readFileSync(new URL("../client/src/pages/Tracking.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../client/src/components/Footer.tsx", import.meta.url), "utf8");

describe("preserved-app links to App Router routes", () => {
  it("uses native anchors for booking authentication and account paths", () => {
    expect(bookPage).toContain('<a href="/auth/login?next=/book"');
    expect(bookPage).toContain('<a href="/auth/sign-up?next=/book"');
    expect(bookPage).toContain('<a href="/account"');
    expect(bookPage).not.toContain('<Link href="/auth/login?next=/book"');
  });

  it("uses a native anchor for tracking authentication", () => {
    expect(trackingPage).toContain('<a href={`/auth/login?next=${encodeURIComponent(next)}`}');
    expect(trackingPage).not.toContain('<Link href={`/auth/login?next=${encodeURIComponent(next)}`}');
  });

  it("uses a Next.js footer-only Admin Login link for the protected administrator route", () => {
    expect(footer).toContain('<NextLink href="/auth/login?next=%2Fadmin"');
    expect(footer).toContain("Admin Login");
    expect(footer).not.toContain("Owner access");
    expect(footer).not.toContain('<Link href="/auth/login?next=%2Fadmin"');
  });
});
