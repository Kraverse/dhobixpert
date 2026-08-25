import { MARKETING_ASSET_PATHS } from "./marketing-assets";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://dhobyexpert.in").replace(/\/$/, "");

export const SITE_NAME = "DhobyExpert";
export const DEFAULT_DESCRIPTION =
  "Doorstep laundry, dry cleaning and iron press with considered pickup and delivery.";
export const DEFAULT_OG_IMAGE = MARKETING_ASSET_PATHS.logo;

export function absoluteSiteUrl(path = "/") {
  return new URL(path, `${SITE_URL}/`).toString();
}
