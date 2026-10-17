import { describe, expect, it } from "vitest";
import { businessConfig } from "../client/src/config/business";
import { SITE_NAME } from "../lib/site";

describe("DhobiExpert public branding", () => {
  it("uses the corrected display name in shared website and customer configuration", () => {
    expect(SITE_NAME).toBe("DhobiXpert");
    expect(businessConfig.name).toBe("DhobiXpert");
  });
});
