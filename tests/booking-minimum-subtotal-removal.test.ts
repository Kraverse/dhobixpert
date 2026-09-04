import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..");
const read = (relativePath: string) => readFileSync(resolve(root, relativePath), "utf8");

describe("booking minimum-subtotal removal", () => {
  it("does not fetch or enforce a service-area minimum in the server-authoritative quote path", () => {
    const orders = read("src/lib/orders/server.ts");

    expect(orders).toContain('select("id, name, delivery_fee, postal_codes")');
    expect(orders).toContain("const subtotal");
    expect(orders).toContain("const deliveryFee");
    expect(orders).not.toContain("minimum_order");
    expect(orders).not.toMatch(/minimum service subtotal|minimum order/i);
  });

  it("removes the subtotal guard from both fresh and existing Supabase order-function definitions", () => {
    const originalMigration = read("supabase/migrations/20260824120000_phase_5_order_lifecycle.sql");
    const removalMigration = read("supabase/migrations/20260827114500_remove_booking_minimum_subtotal.sql");
    const correctionMigration = read("supabase/migrations/20260827121500_restore_pin_coverage_after_subtotal_removal.sql");

    expect(originalMigration).not.toContain("v_subtotal < v_area.minimum_order");
    expect(removalMigration).toContain("create or replace function public.create_order_from_quote");
    expect(removalMigration).toContain("Server-side order creation only");
    expect(removalMigration).toContain("outside the current service area");
    expect(removalMigration).toContain("Pickup slot is no longer available");
    expect(removalMigration).toContain("v_address.postal_code = any(postal_codes)");
    expect(removalMigration).not.toContain("minimum_order");
    expect(removalMigration).not.toMatch(/if\s+v_subtotal\s*<\s*v_area\.minimum_order/i);
    expect(correctionMigration).toContain("v_address.postal_code = any(postal_codes)");
    expect(correctionMigration).not.toContain("minimum_order");
  });

  it("keeps booking input validation and server-only order creation intact", () => {
    const route = read("src/app/api/orders/route.ts");
    const validation = read("src/lib/orders/validation.ts");

    expect(route).toContain("requireOrderUser");
    expect(route).toContain('admin.rpc("create_order_from_quote"');
    expect(validation).toContain("bookingInputSchema");
    expect(validation).toContain("quantity");
  });
});
