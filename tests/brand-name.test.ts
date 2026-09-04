import { describe, expect, it } from "vitest";
import { businessConfig } from "../src/config/business";
import { SITE_NAME } from "../src/lib/site";

describe("DhobiExpert public branding", () => {
  it("uses the corrected display name in shared website and customer configuration", () => {
    expect(SITE_NAME).toBe("DhobiExpert");
    expect(businessConfig.name).toBe("DhobiExpert");
  });
});
