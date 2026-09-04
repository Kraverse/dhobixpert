import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const route = readFileSync(new URL("../src/app/api/admin/bookings/[orderId]/route.ts", import.meta.url), "utf8");

describe("administrator order detail route", () => {
  it("requires an administrator and uses the validated transition RPC", () => {
    expect(route).toContain("requireAdminApiUser()");
    expect(route).toContain("transition_order_status");
    expect(route).toContain("p_actor_id: adminContext.user.id");
    expect(route).toContain("adminOrderStatusSchema");
  });

  it("returns operational order detail only after authorization", () => {
    expect(route).toContain("pickup_address_snapshot");
    expect(route).toContain("order_status_history");
    expect(route).toContain("service_name_snapshot");
    expect(route).toContain('"Cache-Control": "private, no-store"');
    expect(route).not.toContain(".select(\"email");
    expect(route).not.toContain(".select(\"phone");
  });
});
