import type { Metadata } from "next";
import { AuthPanel } from "../../_components/AuthPanel";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return <AuthPanel mode="login" audience="admin" />;
}
