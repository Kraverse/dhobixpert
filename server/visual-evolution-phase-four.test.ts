import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..");
const read = (relativePath: string) => readFileSync(resolve(root, relativePath), "utf8");

describe("Visual Evolution Phase 4 presentation boundaries", () => {
  it("uses Motion values and desktop/reduced-motion gating for decorative scroll drift", () => {
    const drift = read("client/src/components/ScrollDrift.tsx");
    const css = read("client/src/index.css");

    expect(drift).toContain('useScroll');
    expect(drift).toContain('useTransform');
    expect(drift).toContain('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    expect(drift).not.toContain('addEventListener("scroll"');
    expect(drift).not.toContain('requestAnimationFrame');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('.scroll-drift { transform: none !important; }');
  });

  it("refines only established public storytelling surfaces without changing their actions or data calls", () => {
    const home = read("client/src/pages/Home.tsx");
    const howItWorks = read("client/src/pages/HowItWorks.tsx");
    const tracking = read("client/src/pages/Tracking.tsx");

    expect(home).toContain('home-hero');
    expect(home).toContain('why-section');
    expect(home).toContain('tracking-preview');
    expect(home).toContain('final-cta');
    expect(home).toContain('/api/serviceability');
    expect(home).toContain('href="/book"');
    expect(howItWorks).toContain('journey-route-card');
    expect(howItWorks).toContain('journey-route-visual');
    expect(howItWorks).toContain('href="/book"');
    expect(tracking).toContain('fetch(`/api/orders/${encodeURIComponent(normalized)}`)');
    expect(tracking).toContain('response.status === 401');
    expect(tracking).toContain('tracking-record__marker--current');
    expect(tracking).toContain('id="tracking-timeline-heading"');
    expect(tracking).toContain('aria-labelledby="tracking-timeline-heading"');
    expect(tracking).toContain('aria-current={isCurrent ? "step" : undefined}');
    expect([home, howItWorks].join("\n")).not.toMatch(/supabase|createOrder|insert\(|update\(/i);
    expect(tracking).not.toMatch(/createOrder|insert\(|update\(/i);
  });

  it("keeps public session routing and protected-shell actions unchanged while improving only their presentation", () => {
    const nav = read("client/src/components/NavBar.tsx");
    const portal = read("app/_components/PortalShell.tsx");

    expect(nav).toContain('fetch("/api/account/profile"');
    expect(nav).toContain('window.requestAnimationFrame(update)');
    expect(nav).toContain('window.cancelAnimationFrame(scrollFrame.current)');
    expect(nav).toContain('href="/auth/login?next=%2Faccount"');
    expect(nav).toContain('href="/admin"');
    expect(nav).toContain('href="/delivery"');
    expect(portal).toContain('action="/auth/signout"');
    expect(portal).toContain('href="/"');
    expect(portal).not.toMatch(/fetch\(|supabase|role\s*=/i);
  });

  it("retains the existing Fabric Orb and Phase 3 asset architecture without introducing a second scene", () => {
    const hero = read("client/src/components/HeroVisual.tsx");
    const scene = read("client/src/components/3d/FabricScrollScene.tsx");
    const assets = read("lib/marketing-assets.ts");
    const home = read("client/src/pages/Home.tsx");

    expect(hero).toContain('ScrollSceneHost');
    expect(scene).toContain('frameloop="demand"');
    expect(scene).toContain('webglcontextlost');
    expect(assets).toContain('foldingdhobixpert_a732839c.png');
    expect(home).toContain('<ServiceVisual');
    expect([home, read("client/src/pages/HowItWorks.tsx")].join("\n")).not.toMatch(/Canvas|three\/fiber|<canvas/i);
  });
});
