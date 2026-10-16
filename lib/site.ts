import { MARKETING_ASSET_PATHS } from "./marketing-assets";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://dhobixpert.com").replace(/\/$/, "");

export const SITE_NAME = "DhobiXpert";
export const DEFAULT_DESCRIPTION =
  "DhobiXpert offers convenient doorstep laundry, dry cleaning and ironing with pickup and delivery.";
export const DEFAULT_OG_IMAGE = MARKETING_ASSET_PATHS.logo;

export function absoluteSiteUrl(path = "/") {
  return new URL(path, `${SITE_URL}/`).toString();
}
