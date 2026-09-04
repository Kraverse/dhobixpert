import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const route = readFileSync(new URL("../src/app/api/admin/bookings/route.ts", import.meta.url), "utf8");

describe("administrator recent-bookings route", () => {
  it("requires the established administrator boundary and limits the operational list", () => {
    expect(route).toContain("requireAdminApiUser()");
    expect(route).toContain('.from("orders")');
    expect(route).toContain(".limit(50)");
  });

  it("returns operational summaries without customer contact or address snapshots", () => {
    expect(route).toContain('select("id, order_reference, status, payment_status, total_amount, created_at, pickup_slot_id")');
    expect(route).not.toContain("pickup_address_snapshot");
    expect(route).not.toContain("email");
    expect(route).not.toContain("phone");
  });
});
