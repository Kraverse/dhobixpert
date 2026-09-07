import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const bookPage = readFileSync(new URL("../client/src/pages/Book.tsx", import.meta.url), "utf8");
const servicesPage = readFileSync(new URL("../client/src/pages/Services.tsx", import.meta.url), "utf8");
const businessConfig = readFileSync(new URL("../client/src/config/business.ts", import.meta.url), "utf8");
const homePage = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
const navBar = readFileSync(new URL("../client/src/components/NavBar.tsx", import.meta.url), "utf8");
const footer = readFileSync(new URL("../client/src/components/Footer.tsx", import.meta.url), "utf8");
const schedulingRoute = readFileSync(new URL("../app/api/scheduling/route.ts", import.meta.url), "utf8");
const serviceabilityRoute = readFileSync(new URL("../app/api/serviceability/route.ts", import.meta.url), "utf8");
const orderServer = readFileSync(new URL("../lib/orders/server.ts", import.meta.url), "utf8");
const trackingPage = readFileSync(new URL("../client/src/pages/Tracking.tsx", import.meta.url), "utf8");
const cancelRoute = readFileSync(new URL("../app/api/orders/[reference]/cancel/route.ts", import.meta.url), "utf8");

describe("approved Priority 1 booking UX", () => {
  it("keeps the secure sign-in handoff and explains the real booking sequence", () => {
    expect(bookPage).toContain('href="/auth/login?next=/book"');
    expect(bookPage).toContain("After sign-in, choose services, address, pickup and delivery windows.");
    expect(bookPage).toContain("live service rules");
    expect(bookPage).toContain('aria-label="Booking progress"');
    expect(bookPage).toContain("Pickup & Delivery");
    expect(bookPage).toContain("Review & Payment");
    expect(bookPage).toContain("Your care, at a glance.");
    expect(bookPage).toContain("Server total");
    expect(trackingPage).toContain("Contact Support");
    expect(trackingPage).toContain('order.status === "pending"');
    expect(trackingPage).toContain("/cancel");
    expect(cancelRoute).toContain("cancel_order_for_customer");
    expect(cancelRoute).toContain("Only pending orders");
    expect(navBar).toContain("/api/notifications");
    expect(navBar).toContain('notification.kind === "order_status"');
  });

  it("uses the shared server-side service-area rule for booking schedules and the public availability check", () => {
    expect(bookPage).toContain("/api/scheduling?addressId=");
    expect(homePage).toContain("Pickup availability");
    expect(homePage).toContain("/api/serviceability?postalCode=");
    expect(serviceabilityRoute).toContain("findActiveServiceArea");
    expect(serviceabilityRoute).toContain('process.env.NODE_ENV === "development"');
    expect(serviceabilityRoute).toContain("https://dhobyexpert.vercel.app/api/serviceability");
    expect(serviceabilityRoute).toContain("lookupDevelopmentAvailability");
    expect(schedulingRoute).toContain("findActiveServiceArea");
    expect(orderServer).toContain("export async function findActiveServiceArea");
    expect(schedulingRoute).toContain("This saved address is outside the current service area.");
  });

  it("replaces the duplicated public pricing phrase without introducing a client-side price", () => {
    expect(servicesPage).not.toContain("Pricing at booking");
    expect(businessConfig).not.toContain("Pricing at booking");
    expect(businessConfig).toContain("Final amount confirmed at review");
    expect(bookPage).toContain("/api/orders/quote");
  });

  it("keeps public account and owner entry points discoverable while preserving their secure destinations", () => {
    expect(navBar).toContain('href="/auth/login?next=%2Faccount"');
    expect(navBar).toContain("function MobileSessionLinks");
    expect(navBar).toContain('href="/auth/login?next=%2Faccount" className="rounded-xl');
    expect(footer).toContain('href="/auth/login?next=%2Fadmin"');
    expect(footer).toContain("Admin Login");
  });
});
