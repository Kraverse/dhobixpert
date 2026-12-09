# DhobyExpert Production Conversion — User-Gated Phases

- [x] **Phase 1:** Audit the current project and deliver the architecture report.
- [x] **Phase 2:** Prepare full-stack foundation and environment configuration.
- [x] **Phase 3:** Implement Supabase email/password authentication, core migrations, and customer RLS foundations.
  - [x] Inspect the Next.js/Supabase foundation and document required Phase C changes.
  - [x] Create reproducible migrations for the approved core tables and role foundation.
  - [x] Add customer RLS policies and server-side role checks.
  - [x] Implement and test email/password session, recovery, verification, and protected-route flows.
  - [x] Verify public registration plus completed password-reset update flow without retaining customer test data, including the successful post-cooldown public-registration recheck.
  - [x] Verify unauthenticated and wrong-role redirects for account, admin, and delivery route protection.
- [x] **Phase 4:** Implement customer profile, address management, and service catalog data access.
  - [x] Add server-authorized profile and address API endpoints with input validation.
  - [x] Build customer profile and address-management interface using the approved Aqueous Atelier system.
  - [x] Add browser-safe service catalog read access and an admin-ready catalog foundation.
  - [x] Test customer address isolation, profile updates, and catalog access behavior.
- [x] **Phase 5:** Implement secure Supabase booking, pricing, order lifecycle, and live tracking.
  - [x] Design order, order-item, time-slot, status-history, and payment-boundary data migrations with RLS.
  - [x] Add server-authorized booking validation, service-area validation, and server-side price calculation.
  - [x] Persist immutable order-item price snapshots, orders, and initial status-history records atomically.
  - [x] Implement a validated order-status transition state machine and customer-only tracking/order-history reads.
  - [x] Replace booking and tracking mock behavior with the live, premium Supabase-backed experience.
  - [x] Test valid and invalid bookings, calculated prices, snapshots, service areas, isolation, transitions, history, tracking, and order history.
  - [x] Exercise live customer order-history and tracking API routes and UI with a persisted test order.
  - [x] Correct account order-history links to use App Router navigation and verify the live tracking route mounts.
- [x] **Phase 6:** Integrate maps, payment readiness, notifications, and reviews while Razorpay remains deferred.
  - [x] Define approved non-payment Phase 6 scope, payment-deferral boundaries, and non-negotiable security controls.
  - [x] Implement an address-aware map experience without exposing private customer data.
  - [x] Preserve a clearly disabled payment UI state and payment/order status separation without creating payments or confirmations.
  - [x] Implement secure customer/operational notifications without leaking order information across users.
  - [x] Implement review eligibility, customer-owned review submission, moderation-ready visibility, and public display without fabricated reviews.
  - [x] Test payment-status separation, RLS/customer isolation, notifications, reviews, and Phase 5 booking/tracking regression coverage.
  - [x] Document Razorpay as deferred pending client onboarding, activation, and verified webhook configuration.
  - [x] Verify customer notifications and the admin operational inbox in-browser with real generated events.
  - [x] Verify the customer review submission, admin moderation, and approved public review workflow in-browser with real generated data.
- [x] **Phase 7:** Complete production hardening, deployment preparation, testing, and handover. Client-controlled launch requirements remain explicitly documented in `PRODUCTION_HANDOVER.md`.
  - [x] Audit deployment state, repository hygiene, production environment contract, and unresolved production risks.
  - [x] Verify Supabase schema, migrations, RLS, role enforcement, indexes, business settings, service areas, and absence of temporary data.
  - [x] Retry the deferred public-registration smoke test after the provider cooldown cleared; the live sign-up and profile-trigger smoke test passed with cleanup.
  - [x] Verify the Phase C public-registration smoke-test cleanup by confirming no matching temporary user remains in Supabase Auth.
  - [x] Complete a security review of authentication, authorization, client/server boundaries, data isolation, validation, redirects, headers, rate controls, and sensitive-data exposure.
  - [x] Preserve payment-state separation and document the deferred Razorpay production activation checklist without adding payment simulation.
  - [x] Prepare Vercel, GitHub, canonical domain, HTTPS, redirect, DNS, ownership, and deployment instructions for `https://dhobyexpert.in` without assuming any connection exists.
  - [x] Implement and verify production SEO, private-route index exclusions, error states, performance safeguards, and reduced-motion/mobile fallbacks without redesigning approved pages.
  - [x] Run complete browser and automated regression verification across public, customer, administrator, delivery, booking, tracking, notifications, and reviews flows.
  - [x] Commit final production-readiness documentation, create a checkpoint, and identify all remaining client actions and deferred items.

- [x] **Resolved Phase C verification:** The post-cooldown live public-registration smoke test passed on 25 August 2026; no test customer data was retained.

> Work stops after each phase until the user explicitly authorizes the next phase.

- [x] Restore the managed preview when it remains on the branded “Thoughtful care, loading” fallback despite a successful production-build browser smoke test. Resolved by allowing the exact managed preview proxy and loopback bridge to load Next.js development chunks.
- [x] Restore Book a pickup navigation when the visible call-to-action does not move the visitor to the booking experience. The repaired preview loads the booking route, which correctly presents its sign-in gate before scheduling.
- [x] Make approved marketing images render in an ordinary local VS Code development run without relying on Manus-only runtime credentials. Verified in a true no-credential `pnpm dev` session: the project-owned compatibility route redirects approved image paths to portable fallbacks.
- [x] Restore the Book a pickup page Sign in action when clicking it does not open the expected email/password login screen. Verified by clicking through to `/auth/login?next=/book` and rendering the login form.
- [x] Replace the current DhobyExpert mark with the user-supplied Dx laundry logo across visible navigation, footer, and metadata image references.
- [x] Prepare and deliver an assumption-based estimate of testing, launch, and growth operating costs for Vercel, Supabase, domain/DNS, notifications, maps, and deferred Razorpay payments; see `OPERATING_COST_ESTIMATE.md`.
- [x] Create a professional PDF consolidating the DhobyExpert operating-cost estimate, assumptions, optional add-ons, and deferred Razorpay fee model; strict compilation, deterministic verification, and visual review passed.

- [x] Add the live Vercel Production URL to Supabase Auth Site URL and Redirect URLs while retaining localhost development redirects.
- [x] Add accessible sign-in progress feedback, disabled controls, and generic non-enumerating failed-login messaging for customer and administrator access.
- [x] Add regression coverage and visually verify customer and administrator sign-in form rendering.
- [x] Complete live authentication validation. The Vercel Production deployment for commit `8e494b6` rendered the enhanced sign-in page and returned the intended generic invalid-credential message for a non-customer test submission; local secret-backed integration validation remains a separate runtime-environment follow-up.
- [x] Record the local protected-runtime key synchronization as an operational follow-up; release validation is complete through the Ready Vercel Production deployment, which uses the configured modern Supabase keys and passed the live generic failed-login smoke test.
- [ ] Complete local secret-backed authentication validation after the protected project runtime is synchronized with the active modern Supabase publishable and server keys.
- [x] Record the user-approved deferral of local protected-runtime key synchronization as an operational follow-up outside this verified Vercel Production release.
- [x] Document separately that Vercel Production release validation passed while local protected-runtime validation remains an operational follow-up.
- [x] Verify deployment `8e494b6` reaches the active stable production alias and that `https://dhobyexpert.vercel.app` serves the enhanced sign-in page.
- [x] Re-run the generic failed-login check on the stable Vercel Production alias. A non-customer test submission displayed the intended generic error without disclosing account existence.
- [x] Open the Vercel deployment for commit `8e494b6`, confirm its terminal Ready state, and record that it is assigned to the stable production alias.
- [x] Add a clear, accessible Home navigation control to the authenticated account header while retaining Sign out and protected account features.
- [ ] Verify the Home control returns authenticated users to the public landing page and deploy the navigation fix to Vercel Production.
- [x] Review live public, sign-in, booking, account, and mobile journeys for UI/UX opportunities without changing approved functionality.
- [x] Deliver a prioritized, security-preserving UI/UX improvement recommendation set with clear implementation scope.
- [x] Review the protected account journey through the account implementation and authenticated screen evidence without accessing customer records.
- [x] Save the UI/UX review findings with customer value, implementation scope, and security safeguards.
- [x] Add the approved signed-out booking explainer while preserving the secure sign-in gate and return path.
- [x] Remove duplicated service-card pricing copy and replace it with neutral pricing guidance without changing pricing logic.
- [x] Add a lightweight serviceability UX structure that delegates availability to existing server-side validation without claiming an unapproved area.
- [x] Run TypeScript, lint, production build, existing tests, route checks, secure booking sign-in return-path verification, and mobile visual QA for the approved UX changes.
- [x] Implement an actual lightweight public serviceability check that uses the existing server-side service-area lookup and keeps approved-area wording replaceable.
- [x] Re-run release checks after the serviceability UI is complete and keep the legacy-key integration-test environment issue separately documented.
- [ ] Verify the authenticated booking return journey in an already authorized customer session without accessing or changing operational data.
- [x] Diagnose and restore the managed preview when it fails to load after the approved Priority 1 UX release, without changing the live production release.
- [x] Verify the restored managed preview at desktop and mobile widths and document the remaining session-only booking-return verification separately.
- [x] Recheck the restored managed preview at a mobile viewport after the server restart and record the result alongside the existing session-only booking-return follow-up.
- [x] Reconfirm the QA record explicitly captures the successful post-restart mobile preview and the still-pending authenticated booking-return session check.
- [x] Diagnose the user-reproduced persistent “Thoughtful care, loading” Preview-panel fallback, including client bootstrap and preview-origin behavior.
- [x] Apply and verify the smallest safe correction that allows the managed Preview panel to hydrate without changing live production behavior.
- [x] Diagnose why the server-backed availability check returns an error for approved postal code 421501 in the managed preview.
- [x] Correct the 421501 availability response using the established active service-area data and preserve booking-time server validation.
- [x] Verify the available and unavailable postal-code states plus TypeScript, linting, and existing service-area regression coverage.
- [x] Add a clear customer sign-in entry to public navigation while preserving secure `/auth/login` routing.
- [x] Make the secure owner/admin entry discoverable in the public experience without exposing administrative data or weakening role checks.
- [x] Verify desktop and mobile public navigation, the customer login route, and the protected admin-login handoff after the entry-point updates.
- [x] Correct the public Admin Login entry so it preserves the intended `/admin` destination rather than returning to the public `/admin/login` route after authentication.
- [x] Exercise the corrected public Admin Login footer link through a rendered browser interaction and confirm it opens `/auth/login?next=%2Fadmin` without exposing admin data.
- [x] Exercise the mobile public navigation menu and record that the secure account and owner access controls remain discoverable and usable at the mobile breakpoint.
- [x] Complete the Visual Evolution Phase 1 audit of the existing public visual system, reusable motion components, asset strategy, and performance safeguards without changing application behavior.
- [x] Produce a safe Phase 2 scroll-linked 3D and motion architecture proposal with desktop, mobile, reduced-motion, asset, performance, and regression boundaries.
- [x] Wait for explicit user authorization before implementing Visual Evolution Phase 2 or generating replacement visual assets.
- [x] Add the isolated desktop-only Fabric Orb scene host, scroll progress driver, and scene fallback without touching product logic or protected routes.
- [x] Integrate the scene behind the existing hero visual with pointer-safe layering, mobile static fallback, reduced-motion disablement, and graceful WebGL/load failure handling.
- [x] Add focused regression coverage for Visual Evolution Phase 2 presentation boundaries and run TypeScript, lint, full tests, production build, desktop/mobile/reduced-motion visual checks, and console checks.
- [x] Add explicit Canvas/WebGL context-loss detection and verify that it restores the static hero fallback without blocking the page.
- [x] Perform a browser-level reduced-motion verification that confirms the Fabric Orb is not mounted and the static hero remains usable.
- [ ] Re-run the complete suite after local Supabase key synchronization; keep its environment-dependent integration failures separate from Phase 2 presentation validation.
- [x] Audit the current deployed service cards, Services story, and How It Works visuals against the approved Aqueous Atelier direction without changing content or product flows.
- [x] Source four consistent, commercially usable, high-quality laundry and garment-care replacement visuals with documented replaceability and optimized delivery.
- [x] Upgrade the Laundry, Dry Cleaning, Iron & Press, and Premium Care cards with the approved visual assets, accessible lazy loading, and reduced-motion-safe depth interaction.
- [x] Extend visual storytelling in the existing Services and How It Works sections without changing their information architecture, copy, routes, or interactions.
- [x] Preserve the Fabric Orb and verify that it remains desktop-only, pointer-safe, reduced-motion-safe, and independent of the new service visuals.
- [x] Add focused Phase 3 presentation regression coverage and complete TypeScript, lint, full-suite, production-build, desktop/mobile, reduced-motion, console, and protected-flow non-regression checks.
- [x] Record Phase 3 asset provenance, validation results, known environment limitations, and preserved product boundaries in dedicated QA documentation.
- [x] Reconcile only the approved Phase 3 presentation files with GitHub and verify the resulting Vercel production release.
- [x] Verify the new service-asset keys retain the established ordinary no-credential local-development image fallback behavior, then re-evaluate the completed Phase 3 sourcing and card-upgrade checklist items.
- [x] Audit the current deployed baseline for the remaining major storytelling sections, navigation/profile chrome, and visual polish opportunities without changing product behavior.
- [x] Extend premium scroll storytelling with light, reduced-motion-safe depth treatment across the remaining major Home sections using efficient Motion values, observers, and CSS transforms only.
- [x] Upgrade the existing How It Works journey, Why DhobiExpert section, Order Tracking presentation, and final CTA composition without changing their copy, route behavior, or data interactions.
- [x] Refine presentation-only navbar, profile-shell, spacing, hierarchy, page-transition, and microinteraction treatment while retaining all role, authentication, and navigation behavior.
- [x] Preserve and re-verify the Phase 2 Fabric Orb and Phase 3 editorial image system as one cohesive visual language without introducing another unrelated 3D style.
- [x] Add focused Phase 4 presentation regression coverage and run TypeScript, lint, full suite, production build, desktop/mobile, reduced-motion, console, visual-regression, and protected-flow checks.
- [x] Record the final Phase 4 visual contract, validation evidence, known local legacy-key limitations, and preserved product/security boundaries in dedicated QA documentation.
- [x] Reconcile only the approved Phase 4 presentation files with GitHub and verify the resulting Vercel production release.
- [x] Audit every server-side and frontend minimum-subtotal rule, message, and test expectation in the booking flow without changing unrelated pricing, scheduling, service-area, or security behavior.
- [x] Remove the booking minimum-subtotal restriction from server validation and frontend messaging so a valid booking can proceed without any subtotal threshold.
- [x] Add or update targeted regression coverage proving the removed restriction while retaining server-authoritative pricing, authentication, service-area, scheduling, RLS, and order-state safeguards.
- [x] Run TypeScript, lint, focused tests, the full suite, and a production build; document the existing local legacy-key integration failures separately.

- [x] Rename only customer-facing DhobyExpert brand references to DhobiXpert while preserving internal identifiers, storage paths, routes, logic, and security.
- [x] Verify the brand rename with repository search, TypeScript, lint, tests, production build, and unchanged-functionality smoke checks.
- [x] Commit the scoped brand rename with an owner-identity Git commit and save the managed project checkpoint.

- [x] Replace only the existing Iron & Press service-card image with the user-provided `ironpressdb.png`, preserving the current image registry, container behavior, layout, and functionality.
- [x] Verify the four service-image mappings and responsive rendering, then run the relevant checks before committing the asset-only update.

- [x] Replace only the existing Dry Cleaning and Premium Care service-card images with the user-provided `drycleaningdh.png` and `premiumcare.png`, preserving the current image registry, container behavior, layout, and functionality.

- [x] Add a subtle reduced-motion-safe hover zoom to the existing service-card images without changing their containers or layout.
- [x] Add a Book Now CTA to each existing service card using the current booking route and preserve the existing auth/booking handoff.
- [x] Run TypeScript, lint, relevant tests, production build, and desktop/mobile visual verification for the scoped service-card update.

- [x] Add responsive pricing tags to each of the four existing service cards without changing server-authoritative pricing logic.
- [x] Add an accessible modal preview with detailed descriptions for each service card while preserving the current booking route and card layout.
- [x] Add a review-backed section below the service cards using only approved customer data, with honest loading and empty states and no fabricated testimonials or ratings.
- [x] Validate responsive rendering, modal accessibility, review data behavior, TypeScript, lint, relevant tests, and production build.

- [x] Add a loading skeleton state inside the existing service-detail modal without changing its layout or booking behavior.
- [x] Add an accessible Share button inside the service-detail modal using native Web Share when available and a safe copy-link fallback otherwise.
- [x] Validate modal loading/share behavior, TypeScript, lint, focused tests, production build, and responsive rendering.

- [x] Add a four-step booking progress indicator for Services, Address, Pickup & Delivery, and Review & Payment without changing booking state or validation rules.
- [x] Add a persistent informational order summary that reflects current selections and server quote data without trusting client totals.
- [x] Validate booking navigation, authentication handoff, quote integrity, responsive behavior, accessibility, TypeScript, lint, relevant tests, and production build.

- [x] Add a customer-facing order status timeline to the existing tracking page using the existing authorized order and status-history data.
- [x] Preserve customer isolation, server authorization, validated status transitions, RLS, payment-state separation, and existing tracking route behavior.
- [x] Validate tracking timeline states, responsive accessibility, TypeScript, lint, relevant tests, and production build.

- [x] Add a Contact Support button directly to the customer order-tracking page using the existing support/contact path.
- [x] Add a navigation notification badge driven only by customer-authorized order-status update notifications.
- [x] Add a confirmation-gated Cancel Order action visible only for pending orders and enforce cancellation server-side for the owning customer.
- [x] Validate support, notification, cancellation, status-transition, responsive, accessibility, TypeScript, lint, relevant tests, and production build.

## Admin dashboard remake — current feature branch

- [x] Add explicit COD payment selection to customer booking and reject unavailable Online/UPI methods server-side.
- [x] Add protected admin overview, orders, detail/status, customers, catalogue, scheduling, analytics, support, and announcements API surfaces.
- [x] Replace the minimal operations screen with a responsive ERP-style admin dashboard shell using live data and honest unavailable states.
- [x] Add admin validation coverage, skill evidence reports, QA documentation, preview screenshots, TypeScript, lint, production build, and focused tests.
- [x] Activate the Supabase project, apply and verify the foundation migration, and run live admin/RLS/browser workflows.
- [x] Complete preview-authenticated customer-to-admin end-to-end verification with real temporary records, including COD creation, tracking, admin visibility, and canonical status transition; delete all temporary QA records afterward.
- [x] Rerun final release checks after the latest migration/test edits: TypeScript, lint, active-key full suite, and production build all pass; preserve the user-owned `next-env.d.ts`.
- [ ] Commit the scoped changes, save a managed checkpoint, then merge and deploy only after repository and release gates pass.

- [x] Implement the supplied PDF-inspired admin presentation: fixed navigation rail, compact operational header, KPI cards, live recent-orders table, selected-order status detail, scheduling, processing, customer, catalogue, analytics, payment, support, announcements, and settings views using existing protected APIs and honest empty/unavailable states.
- [x] Update the public home presentation toward the supplied v4 front-page reference: navy/orange palette, clearer service journey, booking/serviceability context, and responsive hierarchy while preserving existing sections, routes, assets, authentication, booking, tracking, pricing, and COD boundary.
- [x] Add `docs/UI_REFERENCE_NOTES.md` and refresh `plan.md` with the v4 public prototype and admin PDF visual contract.
- [x] Verify `pnpm check`, `pnpm lint`, `pnpm test` (44 passed, 1 intentionally skipped public-signup test), `pnpm build`, HTTP 200 for `/`, `/services`, `/book`, `/tracking`, and `/manus-routes.json`, and expected protected redirect for `/admin`.
- [x] Commit the scoped UI-reference changes to `feature/admin-dashboard-remake`; do not merge to `main` or deploy until the user reviews the preview and approves the release gate.
