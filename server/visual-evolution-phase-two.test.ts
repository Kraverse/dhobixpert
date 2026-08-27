import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..");
const read = (relativePath: string) => readFileSync(resolve(root, relativePath), "utf8");

describe("Visual Evolution Phase 2 presentation boundaries", () => {
  it("keeps the approved hero image while loading an isolated desktop-only scene", () => {
    const hero = read("client/src/components/HeroVisual.tsx");
    const tokens = read("client/src/components/3d/scene-tokens.ts");
    expect(hero).toContain("assetUrls.hero");
    expect(hero).toContain("ScrollSceneHost");
    expect(hero).toContain("canUse3d");
    expect(hero).toContain("FABRIC_SCENE.desktopQuery");
    expect(tokens).toContain("prefers-reduced-motion: no-preference");
  });

  it("uses a lazy, pointer-safe canvas with demand rendering and a fallback boundary", () => {
    const host = read("client/src/components/3d/ScrollSceneHost.tsx");
    const scene = read("client/src/components/3d/FabricScrollScene.tsx");
    const fallback = read("client/src/components/3d/SceneFallback.tsx");
    expect(host).toContain("lazy(() => import");
    expect(host).toContain("SceneErrorBoundary");
    expect(host).toContain("pointer-events-none");
    expect(scene).toContain('frameloop="demand"');
    expect(scene).toContain("performance={{ min: 0.5 }}");
    expect(scene).toContain("requestAnimationFrame");
    expect(scene).toContain("webglcontextlost");
    expect(scene).toContain("gl.getContext().isContextLost()");
    expect(host).toContain("sceneFailed");
    expect(host).toContain("onSceneFailure");
    expect(fallback).toContain("data-scene-fallback");
  });

  it("keeps the scene disabled for reduced-motion visitors while the global motion clamp remains in force", () => {
    const hero = read("client/src/components/HeroVisual.tsx");
    const css = read("client/src/index.css");
    expect(hero).toContain("useReducedMotion");
    expect(hero).toContain("{canUse3d ? <ScrollSceneHost /> : null}");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });

  it("keeps the scene isolated from application data and protected-route behavior", () => {
    const sceneSources = [
      read("client/src/components/3d/FabricScrollScene.tsx"),
      read("client/src/components/3d/ScrollSceneHost.tsx"),
      read("client/src/components/3d/SceneFallback.tsx"),
    ].join("\n");
    expect(sceneSources).not.toMatch(/supabase|\/api\/|booking|payment|order_status|role/i);
  });
});
