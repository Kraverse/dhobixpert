# DhobyExpert Production Conversion — User-Gated Phases

- [x] **Phase 1:** Audit the current project and deliver the architecture report.
- [x] **Phase 2:** Prepare full-stack foundation and environment configuration.
- [x] **Phase 3:** Implement Supabase email/password authentication, core migrations, and customer RLS foundations.
  - [x] Inspect the Next.js/Supabase foundation and document required Phase C changes.
  - [x] Create reproducible migrations for the approved core tables and role foundation.
  - [x] Add customer RLS policies and server-side role checks.
  - [x] Implement and test email/password session, recovery, verification, and protected-route flows.
  - [x] Verify public registration plus completed password-reset update flow without retaining customer test data; a post-cooldown public-registration smoke-test retry remains separately tracked.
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
- [ ] **Phase 7:** Complete testing, hardening, deployment preparation, and handover.

- [ ] **Deferred Phase C verification:** Retry the live public-registration smoke test after the Supabase Auth email provider rate limit resets; retain no test customer data.

> Work stops after each phase until the user explicitly authorizes the next phase.
