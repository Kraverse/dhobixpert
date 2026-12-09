# DhobiXpert reference-driven UI update

## Goal

Apply the supplied DhobiXpert front-page HTML (latest v4) and admin-dashboard PDF as visual references while preserving the existing Next.js App Router, Supabase Auth/RLS, customer booking/order/tracking behavior, COD-only payment boundary, admin authorization, and existing Git branch.

## Design direction

The chosen direction is a compact operational editorial system: navy and orange brand anchors, white cards over a cool soft-gray canvas, high-information tables and pills, clear labels, and restrained motion. The public site uses the same palette in a simpler service-led composition; the admin uses a dense ERP layout with a fixed navigation rail and data-first panels.

## Implementation approach

The public presentation will be updated at the existing shell and home-page boundaries, retaining current links, serviceability requests, booking links, service images, tracking preview, and auth/session controls. The admin presentation will be rebuilt inside `AdminOperations` and `PortalShell` using the existing protected fetches and status PATCH route. Module views will render live API records where available and remain explicit about empty or migration-unavailable states rather than using prototype sample data.

## Files and responsibilities

- `public/manus-routes.json`: managed route discovery for all page routes.
- `docs/UI_REFERENCE_NOTES.md`: reference and boundary record.
- `client/src/index.css`: shared public/admin visual tokens, responsive behavior, and reduced-motion rules.
- `client/src/pages/Home.tsx`: public reference-led hero, services, booking flow, tracking/serviceability, and closing CTA presentation.
- `client/src/components/NavBar.tsx`, `Footer.tsx`, `BrandMark.tsx`: public navigation, logo, account/admin access, and footer presentation.
- `app/_components/PortalShell.tsx`, `AdminOperations.tsx`: protected admin shell and live operational modules.

## Data and security boundaries

No database schema, environment variable, Supabase policy, API route, pricing calculation, order transition, payment status, authentication guard, or role check changes are planned. Prototype sample names, prices, revenue, and orders are not copied into live UI. COD remains the only available booking method; online/UPI remain clearly unavailable until a verified gateway exists.

## Delivery gates

Keep `feature/admin-dashboard-remake` intact during implementation. Verify managed preview, route manifest, TypeScript, lint, tests, production build, and focused live-data/API contracts. Inspect desktop/mobile public and admin layouts, loading/empty/error states, reduced-motion behavior, and protected route behavior before committing. Preserve the user-owned `next-env.d.ts` edit.
