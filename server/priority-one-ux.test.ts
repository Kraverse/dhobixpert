import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const bookPage = readFileSync(new URL("../client/src/pages/Book.tsx", import.meta.url), "utf8");
const servicesPage = readFileSync(new URL("../client/src/pages/Services.tsx", import.meta.url), "utf8");
const businessConfig = readFileSync(new URL("../client/src/config/business.ts", import.meta.url), "utf8");
const schedulingRoute = readFileSync(new URL("../app/api/scheduling/route.ts", import.meta.url), "utf8");

describe("approved Priority 1 booking UX", () => {
  it("keeps the secure sign-in handoff and explains the real booking sequence", () => {
    expect(bookPage).toContain('href="/auth/login?next=/book"');
    expect(bookPage).toContain("After sign-in, choose services, address, pickup and delivery windows.");
    expect(bookPage).toContain("live service rules");
  });

  it("uses the existing server-side scheduling endpoint as the serviceability authority", () => {
    expect(bookPage).toContain("/api/scheduling?addressId=");
    expect(schedulingRoute).toContain('from("service_areas")');
    expect(schedulingRoute).toContain("This saved address is outside the current service area.");
  });

  it("replaces the duplicated public pricing phrase without introducing a client-side price", () => {
    expect(servicesPage).not.toContain("Pricing at booking");
    expect(businessConfig).not.toContain("Pricing at booking");
    expect(businessConfig).toContain("Final amount confirmed at review");
    expect(bookPage).toContain("/api/orders/quote");
  });
});
