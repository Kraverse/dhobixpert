import { describe, expect, it } from "vitest";
import { adminListQuerySchema, adminOrderStatusSchema, customerOrderPaymentSchema } from "../lib/admin/validation";

describe("admin dashboard validation", () => {
  it("accepts bounded order filters and canonical lifecycle statuses", () => {
    expect(adminListQuerySchema.safeParse({ q: "DE-2601", status: "processing", page: "1", pageSize: "25" }).success).toBe(true);
    expect(adminOrderStatusSchema.safeParse({ status: "ready_for_delivery", note: "Folded and ready" }).success).toBe(true);
  });

  it("rejects unsafe filters, unknown statuses, and malformed notes", () => {
    expect(adminListQuerySchema.safeParse({ page: "0" }).success).toBe(false);
    expect(adminOrderStatusSchema.safeParse({ status: "washing" }).success).toBe(false);
    expect(adminOrderStatusSchema.safeParse({ status: "pending", note: "x".repeat(601) }).success).toBe(false);
  });

  it("keeps payment method explicit while allowing gateway methods to be rejected by the server boundary", () => {
    expect(customerOrderPaymentSchema.safeParse({ paymentMethod: "cod" }).success).toBe(true);
    expect(customerOrderPaymentSchema.safeParse({ paymentMethod: "online" }).success).toBe(true);
    expect(customerOrderPaymentSchema.safeParse({ paymentMethod: "cash" }).success).toBe(false);
  });
});
