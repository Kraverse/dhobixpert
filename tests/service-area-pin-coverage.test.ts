import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const schedulingRoute = readFileSync(new URL("../src/app/api/scheduling/route.ts", import.meta.url), "utf8");
const quoteServer = readFileSync(new URL("../src/lib/orders/server.ts", import.meta.url), "utf8");
const pinMigration = readFileSync(new URL("../supabase/migrations/20260825164500_service_area_pin_coverage.sql", import.meta.url), "utf8");

describe("service-area PIN coverage", () => {
  it("uses active approved postal codes rather than mutable city labels at every booking stage", () => {
    expect(schedulingRoute).not.toContain('.ilike("city", address.city)');
    expect(quoteServer).not.toContain('.ilike("city", address.city)');
    expect(schedulingRoute).toContain("findActiveServiceArea({ postalCode: address.postal_code })");
    expect(quoteServer).toContain("candidate.postal_codes.includes(input.postalCode)");
    expect(pinMigration).toContain("v_address.postal_code = any(postal_codes)");
    expect(pinMigration).not.toContain("city ilike v_address.city");
  });
});
