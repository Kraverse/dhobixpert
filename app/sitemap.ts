import type { MetadataRoute } from "next";

const publicPaths = ["", "/services", "/how-it-works", "/about", "/contact", "/faq"];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dhobyexpert.example";

  return publicPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
  }));
}
