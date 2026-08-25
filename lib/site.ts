export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://dhobyexpert.in").replace(/\/$/, "");

export const SITE_NAME = "DhobyExpert";
export const DEFAULT_DESCRIPTION =
  "Doorstep laundry, dry cleaning and iron press with considered pickup and delivery.";
export const DEFAULT_OG_IMAGE = "/manus-storage/dhobyexpert-mark_45c040ff.png";

export function absoluteSiteUrl(path = "/") {
  return new URL(path, `${SITE_URL}/`).toString();
}
