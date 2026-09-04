import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const catalogue = readFileSync(new URL("../src/app/api/admin/catalogue/[serviceId]/route.ts", import.meta.url), "utf8");
const slots = readFileSync(new URL("../src/app/api/admin/slots/route.ts", import.meta.url), "utf8");
const slotAvailability = readFileSync(new URL("../src/app/api/admin/slots/[slotId]/route.ts", import.meta.url), "utf8");

describe("administrator commercial controls", () => {
  it("keeps rate changes behind the administrator boundary and the historical pricing RPC", () => {
    expect(catalogue).toContain("requireAdminApiUser()");
    expect(catalogue).toContain('rpc("admin_replace_service_price"');
    expect(catalogue).toContain("commercialRateSchema");
  });

  it("accepts only validated future slots and protects reserved slots from availability changes", () => {
    expect(slots).toContain("futureSlotSchema");
    expect(slots).toContain("Date.now() + 5 * 60 * 1000");
    expect(slots).toContain('eq("active", true)');
    expect(slotAvailability).toContain("requireAdminApiUser()");
    expect(slotAvailability).toContain("existing.booked_count > 0");
  });
});
