# DhobyExpert Implementation, Launch Readiness, and Booking UX Roadmap

**Prepared:** 25 August 2026  
**Purpose:** An implementation inventory, production-readiness checklist, and customer-booking improvement roadmap for DhobyExpert.

> **Current status:** The application is feature-complete for its approved pre-payment scope and is release-prepared in code. It is **not yet live on `dhobyexpert.in`** because the client-controlled Vercel project, DNS, production environment variables, Supabase production configuration, and real operational data have not been verified. Payments remain deliberately inactive.

## 1. What is already built

DhobyExpert is a premium laundry-care customer platform built on **Next.js 16.3.2**, React, TypeScript, Tailwind, and Supabase. The approved Aqueous Atelier marketing interface is preserved behind a browser-only bridge while App Router pages own the authenticated and protected parts of the application. The platform has completed the approved foundation, customer, booking, engagement, and production-hardening phases. [1]

### 1.1 Customer identity, access, and security

| Capability | Current implementation | Customer or business value |
|---|---|---|
| Email/password accounts | Sign-up, email verification, sign-in, sign-out, password recovery and reset, plus session restoration are implemented with Supabase Auth. | Customers can manage a secure long-lived account without an application-managed password store. |
| Role-aware portals | Separate customer, administrator, and delivery access paths are protected by server routing and hydrated client guards. | Operations data is not exposed to the wrong user type. |
| Row-level security | Supabase RLS protects customer profiles, addresses, orders, tracking, notifications, and reviews. | A customer cannot read another customer’s records through the normal application or direct database API. |
| Server-only privilege boundary | The Supabase service-role client is server-only; customer-submitted data is validated before privileged workflows run. | Prevents browser code from becoming an administrative database client. |
| Security hardening | CSP, anti-framing, `nosniff`, restrictive browser permissions, referrer policy, canonical metadata, route-specific `noindex`, robots rules, sitemap, custom error state, and real 404 handling are in place. | Reduces common browser, crawler, and accidental-indexing risks. |

### 1.2 Booking, pricing, orders, and tracking

| Capability | Current implementation | Important control |
|---|---|---|
| Service catalogue | Categories, services, price records, business settings, service areas, and availability structures are in Supabase. | Operational values can be managed without trusting browser constants. |
| Guided booking | The customer selects service/items, address, pickup and delivery slots, then reviews the booking. | Booking is entered through a validated authenticated flow. |
| Server-authoritative pricing | The server derives pricing from current database data rather than accepting a browser total. | The browser cannot set its own payable total. |
| Immutable price snapshots | Order items preserve the price data used when the order was created. | Later catalogue changes do not rewrite historical customer charges. |
| Service-area and scheduling validation | Booking validates addresses/service-area eligibility and referenced slots. | Prevents orders outside the active operating area or with invalid time selection. |
| Order lifecycle | Orders, items, status history, tracking, customer history, and a validated status-transition model are implemented. | Every permitted operational transition is recorded. |
| Payment separation | `payment_status` is independent of order status and remains pending. | No booking is represented as paid without a verified provider flow. |

### 1.3 Engagement and operating tools

| Integration or feature | Current implementation | Current boundary |
|---|---|---|
| Map assistance | Address-aware assistance opens map/search context without exposing private customer records. | No paid Google Maps browser API key is used today. |
| Customer notifications | In-app customer notifications are persisted and access-controlled. | SMS, WhatsApp, and transactional-email providers are not yet configured. |
| Owner operational alerts | Operational alerts support administrator follow-up. | Client operations must define real alert ownership and response procedures. |
| Reviews and moderation | Delivered-order review eligibility, customer-owned submissions, administrator moderation, and public approved-review display are implemented. | No fabricated ratings, reviews, or testimonials are present. |
| Brand and assets | The supplied Dx laundry logo is used in shared brand positions and metadata. Marketing images have a local-development-compatible fallback. | The current preview uses project asset delivery; future brand assets should follow the same route. |

### 1.4 Engineering, delivery, and quality controls

The project is source-controlled in `Kraverse/dhobyexpert`, with changes committed to GitHub. It includes test coverage for authentication boundaries, RLS and isolation, booking validation and pricing snapshots, lifecycle transitions, tracking, notifications, moderation, SEO, cross-router links, local assets, and preview-origin behaviour. Phase 7 verification passed TypeScript, linting, production build, browser checks, Supabase security advisor checks, and the applicable test suite. The dependency review reduced the previous high/moderate findings to one documented low-severity upstream transitive advisory. [1]

## 2. Integrations: connected, prepared, and not yet activated

| System | Status | Scope today | What remains |
|---|---|---|---|
| Supabase Auth | **Connected** | Accounts, sessions, recovery, protected routes, roles. | Configure real production Site URL, redirect allow-list, leaked-password protection, and a client-owned administrator. |
| Supabase PostgreSQL/RLS | **Connected** | Profiles, addresses, catalogue, bookings, orders, notifications, reviews, policies, indexes. | Publish real services, prices, service areas, business settings, and time slots. |
| GitHub | **Connected** | Repository history and pushed project code. | Protect `main`, keep client ownership, and retain recovery access. |
| Managed preview and local development | **Connected** | Preview and ordinary local development run through Next.js; approved images have a portable fallback. | The managed preview’s rotating regional host pattern has been added to Next development origins in this session. |
| Vercel | **Prepared, not connected** | App is deployable with `pnpm`, `next build`, and `next start`. | Client must import GitHub repository, add production variables, attach domain, configure firewall/rate controls, and enable alerts. |
| `dhobyexpert.in` DNS | **Not verified** | Canonical site configuration targets this domain. | Client must confirm registrar ownership, supply Vercel DNS records, choose apex/www strategy, and wait for HTTPS. |
| Razorpay | **Deferred** | Payment data boundary and pending UI state are ready. | Client KYC/onboarding, server order creation, checkout, HMAC verification, webhook verification, idempotency, reconciliation, and live tests require separate approval. |
| Maps platform | **Not activated as a paid API** | Current map assistance works without a browser API key. | Add geocoding, distance estimates, route optimisation, or Places only when operations require them. |
| SMS/WhatsApp/email provider | **Not connected** | In-app notifications exist. | Select a provider, collect consent, define templates, implement delivery/failure handling, and measure opt-outs. |
| Analytics, Search Console, error monitoring | **Not connected** | SEO metadata, sitemap, and robots policies are ready. | Connect tools after canonical HTTPS is active; configure privacy and consent requirements. |

## 3. What must happen before accepting real orders

The following items are **release gates**, not optional polish. They rely on client-owned accounts or real-world operating decisions and were intentionally not guessed or simulated during development. [2]

| Priority | Required action | Owner | Why it matters |
|---|---|---|---|
| P0 | Connect the GitHub repository to a client-owned Vercel project. | Client | There is no confirmed production host yet. |
| P0 | Add production Supabase URL, anon key, service-role secret, and `NEXT_PUBLIC_SITE_URL=https://dhobyexpert.in` in Vercel. | Client | The deployed application needs correct Auth, database, and canonical-host configuration. |
| P0 | Attach `dhobyexpert.in`, configure DNS records supplied by Vercel, select the canonical host, and verify HTTPS. | Client | The requested public domain currently has no verified deployment path. |
| P0 | Configure Supabase Auth Site URL and the minimal allowed production redirects; enable leaked-password protection when approved. | Client | Password recovery, verification, and redirects must operate only against valid hosts. |
| P0 | Create real catalogue, prices, service areas, working hours, pickup/delivery slots, cancellation policy, and one client-owned admin user. | Client operations | The database is intentionally not populated with invented operational data. |
| P0 | Run production smoke tests with client-owned accounts: sign-up, verification, login, reset, booking, tracking, role restrictions, notifications, and review moderation. | Client + operations | Verifies real production configuration and actual business rules. |
| P1 | Configure WAF/rate limits, runtime alerts, backups/PITR, rollback procedure, repository recovery, and incident ownership. | Client + technical owner | A production booking service requires a recovery plan as well as application code. |
| P1 | Connect analytics, Search Console, and privacy-compliant error monitoring after HTTPS and canonical domain verification. | Client marketing/technical owner | Enables measurable discovery, conversion, and troubleshooting. |
| P2 | Track the documented upstream low-severity Next/styled-jsx Babel advisory and upgrade once the upstream chain contains the available patch. | Technical owner | Keeps dependency maintenance intentional without risky workarounds. |

## 4. Booking and order experience: prioritized improvement roadmap

The current booking flow is safe and functional. The strongest next improvements should make the flow **clearer, faster, and more confidence-building** without weakening server pricing, authorization, or payment separation.

### 4.1 Highest-impact improvements before or at launch

| Improvement | Customer experience change | Safeguard to preserve | Priority |
|---|---|---|---|
| Preserve booking intent through sign-in | Let visitors select a service and begin a lightweight booking preview, then return them to the exact step after signing in. | Store no unvalidated order or price as truth; requote server-side after authentication. | P0 |
| Show a short booking progress rail | Use four visible steps: **Service → Address → Slot → Review** with a back action and saved progress. | Do not create an order until final validated server submission. | P0 |
| Make service selection concrete | Add garment examples, units, minimum quantity rules, care notes, and “best for” guidance. | Catalogue, quantity limits, and price calculation stay database/server controlled. | P0 |
| Show delivery-area eligibility early | Allow a visitor to check pincode/neighbourhood eligibility before investing in the booking flow. | Collect minimal data; show final address validation only after sign-in. | P0 |
| Present slots as readable availability chips | Display day, window, capacity state, and cut-off; explain unavailable slots. | Revalidate the selected slot at submission to prevent races. | P0 |
| Add a clear estimate panel | Maintain a sticky mobile-friendly “Your laundry plan” panel with item count, estimated total, pickup, and delivery context. | Clearly label it as an estimate until the final server quote. | P0 |

### 4.2 Improvements that make repeat use easier

| Improvement | Customer benefit | Priority |
|---|---|---|
| Saved address selector with labels | Returning customers can choose Home, Office, or another saved address quickly. | P1 |
| One-tap repeat order | Recreate a prior order into a new editable basket before the server recalculates current availability and prices. | P1 |
| Reschedule and cancellation window | Customers can see the permitted deadline and request changes without contacting support. | P1 |
| Communication preferences | Let customers explicitly choose in-app, email, SMS, or WhatsApp updates after provider/consent setup. | P1 |
| Care instructions and photo intake | Add optional garment notes, stain type, and securely uploaded images for special handling. | P1 |
| Transparent order timeline | Explain each status in customer language, show next expected action, and add a support path for exceptions. | P1 |

### 4.3 Later differentiators

| Improvement | Expected value | Priority |
|---|---|---|
| Recurring pickup plans | Reduces repeat booking effort for weekly household schedules. | P2 |
| Corporate/apartment programme flow | Supports bulk, recurring, or community laundry operations. | P2 |
| Loyalty/referral programme | Encourages repeat purchase after real customer feedback and legal terms are ready. | P2 |
| Route-aware pickup ETA and driver proof | Improves transparency once delivery operations and privacy design are established. | P2 |
| Razorpay checkout and invoices | Enables verified online collection after the separate payment approval and security build. | P2 |

## 5. How to measure booking experience improvement

Before adding all enhancements at once, establish a small conversion dashboard after launch. Measure homepage-to-booking-start rate, booking-start-to-authentication completion rate, address eligibility failures, slot-selection failures, review-to-submit completion, booking abandonment by step, support contacts per order, reschedules, cancellations, repeat orders, and time from pickup to delivery. Review these numbers weekly with operations; the best next improvement should be the one that removes the most frequent customer friction without compromising the controls above.

## 6. Preview access today

The managed preview is available on a temporary development hostname and is not the production site. During this session, a sandbox restart changed that hostname, and Next.js blocked development chunks until the regional preview proxy pattern was added to the development allow-list. The current preview should now hydrate after a refresh:

`https://3000-ih0wg7h5u8ecnspstuj5t-b2910cd9.sg1.manus.computer`

If a browser has a stale loading screen, refresh the page once or reopen the Preview panel. This setting affects development preview hydration only; it is not a production origin permission.

## 7. Recommended next decision

The most valuable next sequence is: **(1)** configure real operations data and a client-owned admin, **(2)** connect Vercel plus DNS and run production smoke tests, **(3)** use early booking analytics to choose the P0 booking improvements, and **(4)** authorize the separate Razorpay implementation only after the account and webhook requirements are ready.

## References

[1] `PHASE_7_QA.md` and `PHASE_7_PRODUCTION_AUDIT.md`, DhobyExpert repository, 25 August 2026.

[2] `PRODUCTION_HANDOVER.md`, DhobyExpert repository, 25 August 2026.

[3] `OPERATING_COST_ESTIMATE.md`, DhobyExpert repository, 25 August 2026.

[4] [Next.js — `allowedDevOrigins` documentation](https://nextjs.org/docs/app/api-reference/config/next-config-js/allowedDevOrigins).
