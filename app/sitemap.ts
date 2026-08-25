import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/site";

const publicPaths = ["", "/services", "/how-it-works", "/about", "/contact", "/faq", "/reviews", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
  }));
}
