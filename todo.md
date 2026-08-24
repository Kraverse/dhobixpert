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
- [ ] **Phase 5:** Connect booking, pricing, orders, and live tracking.
- [ ] **Phase 6:** Integrate maps, payments, notifications, and reviews.
- [ ] **Phase 7:** Complete testing, hardening, deployment preparation, and handover.

- [ ] **Deferred Phase C verification:** Retry the live public-registration smoke test after the Supabase Auth email provider rate limit resets; retain no test customer data.

> Work stops after each phase until the user explicitly authorizes the next phase.
