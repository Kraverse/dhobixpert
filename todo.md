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

- [x] Produce a PDF inventory of completed integrations, remaining production-readiness work, and prioritized booking/order UX improvements; strict compilation, deterministic verification, and visual review passed.
- [x] Diagnose and restore the managed preview if it is inaccessible to the user after the sandbox restart; added a rotating regional proxy allow-list and verified full homepage hydration.
- [x] Correct the visible brand spelling from DhobyExpert to DhobiExpert across customer UI and metadata without renaming existing technical identifiers or domain configuration; final repository search and managed-preview verification passed, with only intentional internal component identifiers retaining the prior spelling.
- [x] Restore the Book a pickup Sign in action when it appears unresponsive in the managed preview, without bypassing the App Router authentication boundary. Verified by clicking through to `/auth/login?next=/book` and rendering the email/password form.
- [x] Make the secure owner-administrator access path discoverable while retaining role-based protection for unauthorised users. Added a visible footer Owner access link that routes unauthenticated visitors to `/auth/login?next=/admin` and preserves administrator-only data access.
- [x] Build a role-protected owner dashboard that lists recent customer bookings and current order statuses using server-authorized data access.
- [x] Restore care selection in booking by inspecting and activating only genuine catalogue services, pricing, service areas, and slots; do not create placeholder order data.
- [x] Research price benchmarks for the supplied DhobiExpert services and prepare a clearly provisional owner-review catalogue for the Ambernath location; obtain explicit confirmation before enabling chargeable public bookings.
- [x] Add truthful loading and network-error states to the role-protected owner dashboard so an empty booking state is never shown while recent bookings are still loading.
- [x] Re-run and record owner-dashboard validation after the loading/error-state fix.
