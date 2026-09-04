import { describe, expect, it } from "vitest";
import { bookingInputSchema, orderReferenceSchema } from "../src/lib/orders/validation";

const valid = { addressId: "11111111-1111-4111-8111-111111111111", pickupSlotId: "22222222-2222-4222-8222-222222222222", deliverySlotId: "33333333-3333-4333-8333-333333333333", items: [{ serviceId: "44444444-4444-4444-8444-444444444444", quantity: 2 }], specialInstructions: "Handle delicate fabric" };

describe("Phase 5 booking validation", () => {
  it("accepts a bounded, structurally valid booking payload without any client-provided price fields", () => {
    expect(bookingInputSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects missing items, zero quantities, duplicate pickup/delivery slots, and malformed order references", () => {
    expect(bookingInputSchema.safeParse({ ...valid, items: [] }).success).toBe(false);
    expect(bookingInputSchema.safeParse({ ...valid, items: [{ ...valid.items[0], quantity: 0 }] }).success).toBe(false);
    expect(bookingInputSchema.safeParse({ ...valid, deliverySlotId: valid.pickupSlotId }).success).toBe(false);
    expect(orderReferenceSchema.safeParse("DHX1024").success).toBe(false);
    expect(orderReferenceSchema.safeParse("DE-240825-ABC1234").success).toBe(true);
  });
});
