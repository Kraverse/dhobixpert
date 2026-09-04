import { describe, expect, it } from "vitest";
import { addressInputSchema, profileInputSchema } from "../src/lib/account/validation";

describe("Phase 4 account validation", () => {
  it("accepts normalized profile and address details suitable for a pickup account", () => {
    expect(profileInputSchema.safeParse({ fullName: "Aarav Sharma", phone: "+91 98765 43210" }).success).toBe(true);
    expect(addressInputSchema.safeParse({ label: "Home", fullName: "Aarav Sharma", phone: "+91 98765 43210", addressLine: "12 Textile Lane", apartment: "Apt 4B", landmark: "Near the park", city: "Pune", state: "Maharashtra", postalCode: "411001", isDefault: true }).success).toBe(true);
  });

  it("rejects incomplete locations and malformed contact data before any database request", () => {
    expect(profileInputSchema.safeParse({ fullName: "", phone: "no" }).success).toBe(false);
    expect(addressInputSchema.safeParse({ label: "", fullName: "A", phone: "12", addressLine: "x", city: "", state: "", postalCode: "?", isDefault: false }).success).toBe(false);
  });
});
