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
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  icons: {
    // Return a real PNG from a stable same-origin URL; Google Search does not currently support SVG favicons.
    icon: [{ url: "/brand-icon", type: "image/png", sizes: "64x64" }],
    apple: [{ url: MARKETING_ASSET_PATHS.logo, type: "image/png" }],
  },
  openGraph: {
    title: `${SITE_NAME} | Laundry, Dry Cleaning & Iron Press`,
    description: DEFAULT_DESCRIPTION,
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [{ url: absoluteSiteUrl(DEFAULT_OG_IMAGE), width: 512, height: 512, alt: `${SITE_NAME} mark` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Laundry, Dry Cleaning & Iron Press`,
    description: DEFAULT_DESCRIPTION,
    images: [absoluteSiteUrl(DEFAULT_OG_IMAGE)],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
