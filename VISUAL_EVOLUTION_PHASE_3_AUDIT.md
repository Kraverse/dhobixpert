# DhobiExpert Visual Evolution — Phase 3 Audit

## Visual baseline and approved boundary

The stable production baseline at `https://dhobyexpert.vercel.app/services` uses the four existing service cards as a left-image/right-copy sequence. The Home care-library section uses the same imagery in smaller cards, while `https://dhobyexpert.vercel.app/how-it-works` is a six-step typographic timeline with no service photography. The approved Phase 2 Fabric Orb stays confined to the public hero and is not part of this phase.

Phase 3 is limited to marketing imagery and non-essential presentational depth. It will preserve every existing service name, description, detail list, price guidance, call to action, link target, route, and timeline step. It will not read or write application data, alter booking/authentication behavior, or modify any server, database, security, payment, or deployment configuration.

## Asset and interaction contract

| Surface | Presentation change | Performance and accessibility guard |
|---|---|---|
| Four service categories | One consistent, replaceable editorial garment-care image for Laundry, Dry Cleaning, Iron & Press, and Premium Care | Responsive source dimensions, `loading="lazy"`, asynchronous decoding, concise descriptive alternative text, and stable aspect-ratio containers |
| Home care library | Reuse the category image mapping with restrained card depth and a CSS-only image drift on hover-capable devices | No scroll listener, no pointer capture, no layout-shifting image load, and no motion requirement for content comprehension |
| Services route | Preserve alternating feature-card copy/CTA composition while adding image depth, translucent tonal overlays, and short category labels | Motion is transform/opacity only, limited to hover/focus context, and disabled under reduced motion |
| How It Works route | Add small, contextual image moments to selected journey steps while retaining the existing six-step order and text | Images remain decorative where the textual step already conveys meaning; non-critical images load lazily and are suppressed or static on small screens as appropriate |

## Art direction

The asset set will use a single **quiet editorial textile-care** direction: cool daylight, cloud white, pale aqua, ink blue, brushed-steel neutrals, tactile fabric, and careful garment-handling equipment. Each image must be free of watermarking, readable brand/logotype text, invented certifications, invented customer scenes, or identifiable business premises. Source records will identify the original URL and license basis, and the central asset registry will remain the sole replacement point for future client-approved photography.

The generated Laundry and Dry Cleaning candidates were visually reviewed at 2304 × 1536. Both are text-free and watermark-free, use the intended cool cloud-white/pale-aqua palette, have no people or business premise, and provide adequate low-detail space for the existing icon overlay. The Laundry image contains folded white shirts and aqua towels; the Dry Cleaning image contains neutral tailored garments on an unbranded rail. They are accepted as original presentation assets pending final responsive-page review.

The Iron & Press and Premium Care candidates were also visually reviewed at 2304 × 1536. The iron image has a neutral, unbranded appliance, a crisp shirt cuff, and cool pale-aqua fabric. The Premium Care image uses unbranded silk, knit, wool, archival tissue, and a natural-bristle brush. Neither contains people, text, watermarks, locations, certification claims, or business-specific imagery. Both are accepted as original presentation assets pending final responsive-page review.

## Asset provenance and delivery record

All four service visuals are original generated assets prepared for this project rather than downloaded third-party stock imagery. They are recorded in the central `MARKETING_ASSET_PATHS` registry and can be replaced there later with client-approved photography. The delivery versions are 1600 × 1066 WebP derivatives, uploaded through the project asset store. The current payloads are 160 KB (Laundry), 33 KB (Dry Cleaning), 112 KB (Iron & Press), and 156 KB (Premium Care); every asset route returned `image/webp` successfully through the project storage compatibility path.

The established ordinary local-development compatibility path was also smoke-tested in a separate no-credential Next.js fixture. Each new Phase 3 asset key returned a `307` redirect to its documented portable fallback instead of a missing-asset response. Production and managed preview use the optimized Phase 3 originals; the fallback layer exists only to retain the prior local development behavior when project storage credentials are unavailable.

| Category | Central project asset path | Web delivery treatment |
|---|---|---|
| Laundry | `/manus-storage/dhobyexpert-phase3-laundry-editorial_7bb63d9c.webp` | Lazy below-the-fold use; asynchronous decoding; responsive `sizes` hint |
| Dry Cleaning | `/manus-storage/dhobyexpert-phase3-dry-cleaning-editorial_9bc54556.webp` | Lazy below-the-fold use; asynchronous decoding; responsive `sizes` hint |
| Iron & Press | `/manus-storage/dhobyexpert-phase3-iron-press-editorial_8d1cf63f.webp` | Lazy below-the-fold use; asynchronous decoding; responsive `sizes` hint |
| Premium Care | `/manus-storage/dhobyexpert-phase3-premium-care-editorial_80f2cfee.webp` | Lazy below-the-fold use; asynchronous decoding; responsive `sizes` hint |

## Validation plan

Phase 3 will verify the visual-only source boundary, replaceable asset registry, lazy-image treatment, reduced-motion handling, Fabric Orb preservation, and unchanged public/protected route contracts. It will then run TypeScript, linting, the complete test suite, a production build, desktop/mobile and reduced-motion browser checks, and a browser-console review. Any full-suite failures caused by the known local legacy Supabase-key mismatch will remain documented separately rather than attributed to this presentation work.
