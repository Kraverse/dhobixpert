# DhobiExpert Visual Evolution — Phase 3 QA Record

## Scope and immutable boundaries

Phase 3 replaces only the public service presentation imagery and adds restrained visual depth to the existing Home, Services, and How It Works marketing surfaces. The Phase 2 Fabric Orb architecture is unchanged. No authentication, Supabase, database/RLS, booking/order logic, pricing, tracking, notifications, reviews, administrator/delivery controls, payment/Razorpay boundary, routes, environment variables, security configuration, or deployment architecture was modified.

## Asset record

The four new visuals are original generated editorial garment-care assets, not third-party stock downloads. They contain no people, visible business, readable labels, watermarks, certification claims, or invented service claims. Their single replacement point is `lib/marketing-assets.ts`, so client-approved photography can later replace the set without editing public-page structure.

| Service | Project delivery asset | Delivery format | Image treatment |
|---|---|---|---|
| Laundry | `/manus-storage/dhobyexpert-phase3-laundry-editorial_7bb63d9c.webp` | 1600 × 1066 WebP, 160 KB | Folded cloud-white shirts and pale-aqua towels |
| Dry Cleaning | `/manus-storage/dhobyexpert-phase3-dry-cleaning-editorial_9bc54556.webp` | 1600 × 1066 WebP, 33 KB | Unbranded tailored garments on a neutral rail |
| Iron & Press | `/manus-storage/dhobyexpert-phase3-iron-press-editorial_8d1cf63f.webp` | 1600 × 1066 WebP, 112 KB | Crisp cuff and unbranded brushed-steel iron |
| Premium Care | `/manus-storage/dhobyexpert-phase3-premium-care-editorial_80f2cfee.webp` | 1600 × 1066 WebP, 156 KB | Silk, knit, wool, archival tissue, and natural brush |

Each image uses the shared `ServiceVisual` component, which supplies asynchronous decoding, responsive `sizes`, lazy loading except for the first Services image, a fixed image container, and CSS-only transform depth. The main asset routes returned `image/webp`; a separate no-credential Next.js fixture confirmed all new asset keys retain the pre-existing local-development fallback behavior through `307` redirects.

## Validation results

| Check | Result | Evidence |
|---|---|---|
| TypeScript | Passed | Final `pnpm check` completed successfully. |
| Lint | Passed with maintenance notice | Final `pnpm lint` completed successfully. The only message was that `baseline-browser-mapping` data is older than two months. |
| Focused presentation regression tests | Passed | `visual-evolution-phase-two.test.ts` and `visual-evolution-phase-three.test.ts`: 2 files, 8 tests passed. |
| Asset fallback regression tests | Passed | `marketing-assets.test.ts` plus the Phase 3 test: 2 files, 6 tests passed. A controlled no-credential fixture also returned the expected `307` fallback for all four new keys. |
| Production build | Passed | `NODE_OPTIONS=--max-old-space-size=768 pnpm build` compiled, type-checked, collected data, and generated all 25 local routes. The heap limit is a sandbox build-stability setting only. |
| Desktop visual review | Passed | Full-page 1280px previews of Home, Services, and How It Works showed all four imagery upgrades, existing copy/CTAs, the retained hero image, and the visible Fabric Orb. A desktop hover review confirmed the subtle image-depth treatment requires no click or state change. |
| Mobile visual review | Passed | Full-page 375px previews of Home, Services, and How It Works retained readable stacked cards, visible service imagery, unaltered content hierarchy, and the static hero presentation. |
| Browser-level reduced-motion | Passed | Controlled Chromium emulation set `prefers-reduced-motion: reduce`; the page reported `fabricCanvasCount: 0`, `serviceVisualCount: 4`, `staticHeroPresent: true`, a present booking action, and a clamped `0.00001s` image transition. |
| Fabric Orb preservation | Passed | A controlled desktop browser check reported one hero canvas while the hero image, Home copy, booking action, and four Home service visuals remained present. The existing Phase 2 focused test also passed. |
| Public booking/auth/tracking boundary | Passed | Browser checks showed the unchanged `/book` sign-in gate and `/auth/login?next=/book` handoff. A non-existent reference on `/tracking?ref=DE-PHASE3-SMOKE` showed the existing customer sign-in prompt and preserved private-order messaging; no customer data or order was accessed. The login route rendered its email/password form. |
| Browser console and network | Passed with known local-runtime notices | No Phase 3 visual runtime error was observed. Expected signed-out `401` calls to `/api/account/profile` and `/api/account/addresses` occurred. The local protected runtime also returned the documented legacy-key `500` from `/api/catalog` when the booking route loaded. Chromium emitted its software-WebGL deprecation notice; this is non-blocking and the Fabric Orb rendered. |

## Full-suite result

The complete `pnpm test` suite was run after the Phase 3 implementation. It produced **10 passing test files, 1 skipped file, and 7 failing integration-test files** (27 passing tests, 1 skipped test, and 7 failures). All failures are the previously documented local protected-runtime issue where legacy Supabase keys are disabled, affecting credential/configuration, authentication/RLS, review, notification, and order integration tests. The new Phase 3 presentation test passed; Phase 3 does not call Supabase, modify protected code, or add any new integration failure.

The outstanding authenticated-session booking-return and local secret-backed validation follow-ups remain deliberately open. They are independent from this visual release and are not represented as successful verification here.

## Production release

The approved Phase 3 visual-only code was committed to `Kraverse/dhobyexpert` main as [`0fdaef5`](https://github.com/Kraverse/dhobyexpert/commit/0fdaef50dadcf571935b2463dad673cc45cbf528), **Upgrade service imagery presentation**. Vercel completed production deployment `dpl_7zMrnpXzkVUDimRBf5eYybRf6aHY` as **Ready** at `https://dhobyexpert-9amyb556f-kk1dgca-5078s-projects.vercel.app`.

The stable `https://dhobyexpert.vercel.app/services` route was then browser-verified after hydration: all four WebP service visual paths, the established service copy, and all four booking actions were present. The settled production browser console had no output. The reconciled GitHub worktree also passed TypeScript, lint, all 10 focused Phase 2/3 and asset-fallback tests, and a 34-route production build.
