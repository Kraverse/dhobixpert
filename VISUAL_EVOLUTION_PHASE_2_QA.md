# DhobyExpert Visual Evolution — Phase 2 QA

## Delivered presentation layer

Phase 2 adds a single, isolated **Fabric Orb** scene inside `client/src/components/3d/`. The scene is imported lazily, renders on eligible desktop devices only, sits behind the existing hero label, cannot capture pointer input, and has no product-data, booking, payment, role, or API dependency. The approved hero image remains visible beneath the translucent aqua form and contour rings.

The static hero image remains the complete fallback when the viewport is below 1024px, reduced motion is requested, the scene has not loaded, or the scene encounters a runtime error. The existing global `prefers-reduced-motion` rule remains intact.

## Validation results

| Check | Result | Evidence |
|---|---|---|
| TypeScript | Passed | Final `pnpm check` completed successfully after correcting the typed WebGL context-health check. |
| Linting | Passed | Final `pnpm lint` completed successfully. Its only output was the package-maintenance notice that `baseline-browser-mapping` data is more than two months old. |
| Focused presentation tests | Passed | Final `pnpm exec vitest run server/visual-evolution-phase-two.test.ts` passed all four tests. They cover lazy loading, pointer safety, demand rendering, fallback boundaries, reduced-motion gating, static hero preservation, data-layer isolation, and context-loss failure signals. |
| Production build | Passed | `NODE_OPTIONS=--max-old-space-size=768 pnpm build` compiled, type-checked, and generated all 25 local routes successfully. The memory limit is a sandbox stability setting only. |
| Desktop visual check | Passed | The 1280px preview shows the subtle translucent Fabric Orb and contour rings while retaining the approved hero photograph, copy, actions, and pickup-availability card. |
| Mobile fallback | Passed | The 375px full-page preview rendered the existing static hero image, booking action, availability card, and page hierarchy without an interactive scene. |
| Browser-level reduced-motion check | Passed | A controlled Chromium session emulated `prefers-reduced-motion: reduce` before loading the public page. It reported `canvasCount: 0` while the static hero, booking action, and availability card remained present. |
| Controlled Canvas context-loss fallback | Passed | A controlled Chromium session loaded one scene canvas, dispatched a cancelable `webglcontextlost` event, and then reported `canvasCount: 0`; the static hero and booking action remained present. This validates the optional-scene failure path without a user-facing debug control. |
| Runtime console and network check | Passed with documented non-scene notices | The Fabric Orb mounted together with the static hero. The only error was an expected signed-out `401` request to `/api/account/profile`, unrelated to the scene. Warnings were the upstream `THREE.Clock` deprecation and Chromium’s software-WebGL deprecation; neither blocked rendering, fallbacks, interaction, or the production build. |

## Full-suite result

The complete `pnpm test` suite was re-run after the final Canvas-fallback work. It produced **9 passing files, 1 skipped file, and 7 failing integration-test files** (23 passing tests, 1 skipped test, and 7 failures). Each remaining failure is the documented local protected-runtime mismatch where disabled legacy Supabase keys prevent live Auth setup. The Phase 2 scene does not use Supabase and did not create any additional integration failure. The local key-synchronization follow-up remains separate and is not changed by this work.

## Production release

The validated presentation code was committed to `Kraverse/dhobyexpert` `main` as [`9ce8e67`](https://github.com/Kraverse/dhobyexpert/commit/9ce8e675a4de5c081d4149a7e3e4116b2ed0e120) (`Add Fabric Orb hero presentation layer`). Vercel deployment `dpl_HD9A4FtfaoeaHUy8sR4tgmx85qV8` reached **Ready** for that commit. A Chromium check of the stable alias, `https://dhobyexpert.vercel.app`, confirmed the hydrated public homepage, visible Fabric Orb canvas, static hero image, Login link, Book a pickup action, and Admin Login footer handoff. No protected data was accessed.

## Preserved boundaries

No database table, RLS policy, Supabase Auth flow, server pricing rule, order status, payment state, booking flow, tracking logic, API contract, permission rule, route, secret, or deployment configuration was changed. No paid service or external 3D asset was introduced.
