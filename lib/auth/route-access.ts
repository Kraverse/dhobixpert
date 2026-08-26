import type { AppRole } from "./server";

export type ProtectedArea = "account" | "admin" | "delivery";

export function getProtectedArea(path: string): ProtectedArea | null {
  if (path.startsWith("/account")) return "account";
  if (path === "/admin/login") return null;
  if (path.startsWith("/admin")) return "admin";
  if (path.startsWith("/delivery")) return "delivery";
  return null;
}

export function signInRedirectPath(path: string) {
  return `/auth/login?next=${encodeURIComponent(path)}`;
}

export function hasRouteRoleAccess(area: ProtectedArea | null, role: AppRole | null) {
  if (!area) return true;
  if (!role) return false;
  if (area === "account") return true;
  if (area === "admin") return role === "admin";
  return role === "admin" || role === "delivery_partner";
}
