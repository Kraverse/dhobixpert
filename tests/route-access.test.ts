import { describe, expect, it } from "vitest";
import { getProtectedArea, hasRouteRoleAccess, signInRedirectPath } from "../src/lib/auth/route-access";

describe("server route authorization rules", () => {
  it("redirects unauthenticated account, admin, and delivery requests to their safe sign-in destinations", () => {
    expect(signInRedirectPath("/account")).toBe("/auth/login?next=%2Faccount");
    expect(signInRedirectPath("/admin")).toBe("/auth/login?next=%2Fadmin");
    expect(signInRedirectPath("/delivery")).toBe("/auth/login?next=%2Fdelivery");
  });

  it("denies wrong-role access while allowing customer account and assigned operational roles", () => {
    expect(getProtectedArea("/account/preferences")).toBe("account");
    expect(getProtectedArea("/admin/login")).toBeNull();
    expect(getProtectedArea("/admin/catalog")).toBe("admin");
    expect(getProtectedArea("/delivery/today")).toBe("delivery");
    expect(hasRouteRoleAccess("account", "customer")).toBe(true);
    expect(hasRouteRoleAccess("admin", "customer")).toBe(false);
    expect(hasRouteRoleAccess("delivery", "customer")).toBe(false);
    expect(hasRouteRoleAccess("admin", "delivery_partner")).toBe(false);
    expect(hasRouteRoleAccess("delivery", "delivery_partner")).toBe(true);
    expect(hasRouteRoleAccess("admin", "admin")).toBe(true);
  });
});
