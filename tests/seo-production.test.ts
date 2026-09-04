import { describe, expect, it } from "vitest";
import robots from "../src/app/robots";
import sitemap from "../src/app/sitemap";
import { SITE_URL, absoluteSiteUrl } from "../src/lib/site";

describe("production SEO configuration", () => {
  it("emits canonical public sitemap URLs without protected portal routes", () => {
    const urls = sitemap().map((entry) => entry.url);

    expect(SITE_URL).toMatch(/^https:\/\//);
    expect(urls).toContain(`${SITE_URL}/services`);
    expect(urls).toContain(`${SITE_URL}/reviews`);
    expect(urls).toContain(`${SITE_URL}/privacy`);
    expect(urls).not.toContain(`${SITE_URL}/account`);
    expect(urls).not.toContain(`${SITE_URL}/admin`);
    expect(urls).not.toContain(`${SITE_URL}/delivery`);
  });

  it("builds absolute site URLs from the configured canonical origin", () => {
    expect(absoluteSiteUrl("/sitemap.xml")).toBe(`${SITE_URL}/sitemap.xml`);
  });

  it("blocks crawlers from private portals, authentication, APIs, and private order entry points", () => {
    const directives = robots().rules;
    const primaryRule = Array.isArray(directives) ? directives[0] : directives;

    expect(primaryRule?.disallow).toEqual(
      expect.arrayContaining(["/account", "/admin", "/delivery", "/auth", "/book", "/tracking", "/api"]),
    );
  });
});
