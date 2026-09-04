import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const nav = readFileSync(new URL("../src/components/NavBar.tsx", import.meta.url), "utf8");
const accountPage = readFileSync(new URL("../src/app/account/page.tsx", import.meta.url), "utf8");
const route = (path: string) => readFileSync(new URL(`../src/app/${path}`, import.meta.url), "utf8");

describe("customer account route map", () => {
  it("provides customer navigation for only customer-facing account destinations", () => {
    expect(nav).toContain('href: "/account/orders"');
    expect(nav).toContain('href: "/account/addresses"');
    expect(nav).toContain('href: "/account/notifications"');
    expect(nav).toContain('href: "/account/reviews"');
    expect(nav).not.toContain('label: "Admin dashboard"');
  });

  it("reuses the protected real-data account dashboard sections rather than duplicating customer data views", () => {
    expect(route("account/profile/page.tsx")).toContain('redirect("/account#profile")');
    expect(route("account/orders/page.tsx")).toContain('redirect("/account#orders")');
    expect(route("account/addresses/page.tsx")).toContain('redirect("/account#addresses")');
    expect(route("account/notifications/page.tsx")).toContain('redirect("/account#notifications")');
    expect(route("account/reviews/page.tsx")).toContain('redirect("/account#reviews")');
    expect(accountPage).toContain('nextPath="/account"');
  });

  it("hands a selected order to the existing authenticated tracking architecture by reference", () => {
    expect(route("account/orders/[reference]/page.tsx")).toContain("/tracking?ref=${encodeURIComponent(reference)}");
  });
});
