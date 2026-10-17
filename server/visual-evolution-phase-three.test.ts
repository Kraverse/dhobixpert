import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..");
const read = (relativePath: string) => readFileSync(resolve(root, relativePath), "utf8");

describe("Visual Evolution Phase 3 presentation boundaries", () => {
  it("uses one central, replaceable, optimized service-asset registry", () => {
    const assets = read("lib/marketing-assets.ts");
    const business = read("client/src/config/business.ts");

    expect(assets).toContain("foldingdhobixpert_a732839c.png");
    expect(assets).toContain("drycleaningdh_ddd39586.png");
    expect(assets).toContain("ironpressdb_82a118cf.png");
    expect(assets).toContain("premiumcare_83c78dac.png");
    expect(business).toContain("premiumCare: MARKETING_ASSET_PATHS.premiumCare");
    expect(business).toContain("image: assetUrls.premiumCare");
  });

  it("uses lazy, asynchronously decoded images and CSS-only depth motion", () => {
    const visual = read("client/src/components/ServiceVisual.tsx");
    const css = read("client/src/index.css");

    expect(visual).toContain('loading={priority ? "eager" : "lazy"}');
    expect(visual).toContain('decoding="async"');
    expect(visual).toContain('fetchPriority={priority ? "high" : "auto"}');
    expect(visual).toContain("sizes={sizes}");
    expect(visual).not.toMatch(/onMouse|onPointer|addEventListener|useState|requestAnimationFrame/);
    expect(css).toContain("@media (hover: hover) and (pointer: fine)");
    expect(css).toContain(".group:hover .service-visual__image");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });

  it("extends only existing public presentation surfaces while preserving their actions and copy structure", () => {
    const home = read("client/src/pages/Home.tsx");
    const services = read("client/src/pages/Services.tsx");
    const howItWorks = read("client/src/pages/HowItWorks.tsx");

    expect(home).toContain("<ServiceVisual");
    expect(services).toContain("<ServiceVisual");
    expect(services).toContain('href="/book"');
    expect(services).toContain("Book Now");
    expect(services).not.toContain("Book this service");
    expect(services).toContain("Pricing basis");
    expect(services).toContain("A live estimate is shown during booking review");
    expect(services).toContain("setSelectedService(service)");
    expect(services).toContain("/api/reviews");
    expect(services).toContain("Loading service details");
    expect(services).toContain("handleShare");
    expect(services).toContain("navigatorWithShare.share");
    expect(services).toContain("Link copied");
    expect(howItWorks).toContain("const journeyVisuals");
    expect(howItWorks).toContain("<ServiceVisual");
    expect(howItWorks).toContain('href="/book"');
    expect(home).toContain("/api/serviceability");
    expect(howItWorks).not.toMatch(/supabase|\/api\/|payment|order_status|role/i);
  });

  it("keeps the Phase 2 Fabric Orb isolated and unchanged at the hero boundary", () => {
    const hero = read("client/src/components/HeroVisual.tsx");
    const scene = read("client/src/components/3d/FabricScrollScene.tsx");

    expect(hero).toContain("ScrollSceneHost");
    expect(hero).toContain("assetUrls.hero");
    expect(scene).toContain('frameloop="demand"');
    expect(scene).toContain("webglcontextlost");
  });
});
