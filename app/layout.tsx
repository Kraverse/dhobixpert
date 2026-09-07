import type { Metadata } from "next";
import "./globals.css";
import { DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL, absoluteSiteUrl } from "../lib/site";
import { MARKETING_ASSET_PATHS } from "../lib/marketing-assets";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Laundry, Dry Cleaning & Iron Press`,
    template: `%s | ${SITE_NAME}`,
  },
  description: "DhobiXpert makes laundry effortless with professional care, doorstep pickup, and fresh delivery.",
  applicationName: SITE_NAME,
  icons: {
    icon: [{ url: MARKETING_ASSET_PATHS.logo, type: "image/png" }],
    apple: [{ url: MARKETING_ASSET_PATHS.logo, type: "image/png" }],
  },
  openGraph: {
    title: `${SITE_NAME} | Laundry, Dry Cleaning & Iron Press`,
    description: "DhobiXpert makes laundry effortless with professional care, doorstep pickup, and fresh delivery.",
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [{ url: absoluteSiteUrl(DEFAULT_OG_IMAGE), width: 512, height: 512, alt: `${SITE_NAME} mark` }],
  },
  twitter: {
    card: "summary",
    title: `${SITE_NAME} | Laundry, Dry Cleaning & Iron Press`,
    description: "DhobiXpert makes laundry effortless with professional care, doorstep pickup, and fresh delivery.",
    images: [absoluteSiteUrl(DEFAULT_OG_IMAGE)],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="bg-[#f7f9fc]">
      <body>{children}</body>
    </html>
  );
}
