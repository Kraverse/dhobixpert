export type NavigationRole = "customer" | "admin" | "delivery_partner";
export type NavigationStatus = "loading" | "anonymous" | "authenticated";
export type SessionAction = "loading" | "login" | "customer-account" | "admin-dashboard" | "delivery-dashboard";

export function getSessionAction(status: NavigationStatus, role: NavigationRole | undefined): SessionAction {
  if (status === "loading") return "loading";
  if (status === "anonymous" || !role) return "login";
  if (role === "admin") return "admin-dashboard";
  if (role === "delivery_partner") return "delivery-dashboard";
  return "customer-account";
}
