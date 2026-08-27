import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const portalShell = readFileSync(new URL("../app/_components/PortalShell.tsx", import.meta.url), "utf8");

describe("authenticated portal navigation", () => {
  it("keeps a visible Home link and the secure sign-out form in the account header", () => {
    expect(portalShell).toContain('aria-label="Account navigation"');
    expect(portalShell).toContain('<Home className="h-4 w-4" /> Home');
    expect(portalShell).toContain('<Link href="/"');
    expect(portalShell).toContain('<form action="/auth/signout" method="post">');
  });
});
