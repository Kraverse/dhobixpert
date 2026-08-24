import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DhobyExpert | Laundry, Dry Cleaning & Iron Press",
  description:
    "Professional laundry, dry cleaning and iron press with convenient doorstep pickup and delivery.",
  openGraph: {
    title: "DhobyExpert | Laundry, Dry Cleaning & Iron Press",
    description:
      "Professional laundry, dry cleaning and iron press with convenient doorstep pickup and delivery.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
