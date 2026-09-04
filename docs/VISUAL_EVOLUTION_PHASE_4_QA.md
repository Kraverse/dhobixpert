# DhobiExpert Visual Evolution — Phase 4 QA Record

## Scope and preserved boundaries

Phase 4 is the final presentation-only polish pass. It extends the established Fabric Orb and editorial garment-care language through public storytelling, the How It Works journey, the Why DhobiExpert panel, the tracking display, closing CTA, navigation, and protected account shell. No authentication, Supabase, database/RLS, server authorization, booking, pricing, orders, tracking lookup logic, notifications, reviews/moderation, administrator/delivery access, payment/Razorpay boundary, routes, environment variables, security headers/CSP, or deployment architecture changed.

| Surface | Presentation refinement | Functional preservation |
|---|---|---|
| Home story | Contours, soft section depth, card hierarchy, a textile-thread Why panel, and a refined closing CTA | Existing copy, CTA labels, `href` values, serviceability request, section order, and hero image remain intact. |
| How It Works | Strengthened timeline markers, journey-card depth, asymmetric visual rhythm, and closing panel treatment | All six stages, their copy, service-image mapping, and booking destination remain unchanged. |
| Tracking | Decorative search rail, tactile empty/sign-in states, and CSS-only current-status beacon | `/api/orders/:reference` lookup, `401` sign-in boundary, private-order messaging, and data rendering are unchanged. |
| Navigation and account shell | Scroll-surface refinement, active-link underline, account/profile hover lift, and page-settle transition | Role logic, session fetch, login/admin/delivery destinations, signout action, and protected routes are unchanged. |

## Validation results

| Check | Result | Evidence |
|---|---|---|
| TypeScript | Passed | Final `pnpm check` completed successfully after all visual changes. |
| Lint | Passed with maintenance notice | Final `pnpm lint` completed successfully. The only output was the existing `baseline-browser-mapping` data-age notice. |
| Focused visual regression tests | Passed | Phase 2, Phase 3, Phase 4, and marketing-asset suites: **4 files, 14 tests passed**. The new Phase 4 suite guards efficient Motion-value drift, public/track/navigation boundaries, Fabric Orb isolation, and Phase 3 imagery retention. |
| Complete suite | Environment-blocked, no new Phase 4 failure | `pnpm test`: **11 passing files, 1 skipped file, 7 failed integration files**; **31 passed tests, 1 skipped test, 7 failed tests**. All failures remain the documented disabled legacy Supabase-key condition. |
| Production build | Passed | `NODE_OPTIONS=--max-old-space-size=768 pnpm build` compiled, type-checked, collected data, and generated all **25 local routes**. The heap setting is a sandbox stability control only. |
| Desktop visual review | Passed | Full-page 1280px checks covered Home, How It Works, Tracking, booking, account, administrator, and delivery entry surfaces. The visual hierarchy, Fabric Orb, Phase 3 images, section contours, timeline, tracking empty state, and closing CTA all rendered without obscuring controls. |
| Mobile visual review | Passed | Full-page 375px checks show legible stacked service and timeline cards, the static hero path, responsive tracking form/empty state, unchanged menu entry, and no required horizontal drift. |
| Browser-level reduced motion | Passed | Controlled Chromium emulation reported `reducedMotion: true`, `canvasCount: 0`, `heroPresent: true`, `serviceVisualCount: 4`, `driftTransform: none`, and clamped `1e-05s` page/status durations; the booking action remained present. |
| Fabric Orb and Phase 3 asset preservation | Passed | Normal desktop browser inspection found one scene canvas with the original hero image and four service visuals. Reduced-motion emulation disabled the canvas as designed; all four editorial service images remained. |
| Public functional-boundary checks | Passed at the anonymous boundary | `/book` continued to show the existing secure sign-in gate and `/auth/login?next=/book` handoff. `/account`, `/admin`, and `/delivery` redirected to their existing secure sign-in destinations. A non-existent `/tracking?ref=DE-PHASE4-SMOKE` showed the customer sign-in prompt without order data. |
| Console and network review | Passed with documented local notices | The interactive browser console was empty after Home rendering. Project logs showed expected anonymous `401` profile calls, the known local storage/Forge fallback event followed by image `307` fallbacks, and the upstream non-blocking `THREE.Clock` deprecation. No Phase 4 browser error was observed. |

## Visual-regression result

The deployed Phase 3 baseline and Phase 4 capture retain the same product, headline, navigation, hero actions, pickup-availability control, service set, public section order, booking/tracking destinations, and footer. The final version adds premium depth and continuity through transform/opacity-only decorative motion, while the browser-level reduced-motion result proves that no essential information or action depends on those effects. No second 3D style or new paid dependency was introduced.

## Known validation limitation

The seven complete-suite integration failures are still caused by the local protected runtime holding disabled legacy Supabase keys. They affect secret/configuration, authentication/RLS, reviews, notifications, and order integration setup—not the presentation code. The separate local secret-backed authentication and authenticated booking-return follow-ups remain open; this phase did not alter keys, security controls, or credentials to mask that condition.

## Production release

The approved final visual polish was committed to `Kraverse/dhobyexpert` main as [`fdda2c1`](https://github.com/Kraverse/dhobyexpert/commit/fdda2c17ed6183f5befc17d590ca2b46a3d36ffc), **Polish final visual storytelling experience**. Vercel completed production deployment `dpl_88Pjg9czeCWcHWj6aZp4RtzVG4uW` as **Ready** at `https://dhobyexpert-qtsyeyvfm-kk1dgca-5078s-projects.vercel.app`.

The stable `https://dhobyexpert.vercel.app/` homepage was browser-verified after hydration: the original hero image, Fabric Orb canvas, four Phase 3 service-image paths, navigation, pickup-availability input, and booking actions were all present. The settled production browser console was empty. The reconciled GitHub worktree passed TypeScript, lint, the 14 focused Phase 2–4/asset tests, and its 34-route production build before release.
