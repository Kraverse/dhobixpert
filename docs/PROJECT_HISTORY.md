# Consolidated Project and QA History

> Archived source records consolidated during repository maintenance on 3 December 2026. These are historical records, not current verification. Dates, environment limitations, and release details are retained as originally recorded.


---

## Original file: `BOOKING_MINIMUM_SUBTOTAL_REMOVAL_QA.md`

# Booking Minimum-Subtotal Removal — QA Record

## Scope

The booking minimum-subtotal restriction has been removed. An otherwise valid booking can now proceed regardless of its server-calculated subtotal; no subtotal threshold remains. The change leaves server-authoritative item pricing, delivery-fee calculation, address ownership, active service-area validation, future slot/capacity checks, item validation, authentication, RLS, order snapshots, pending payment state, and status-history creation unchanged.

| Layer | Change | Preserved behavior |
|---|---|---|
| Server quote calculation | Removed the `minimum_order` fetch and subtotal comparison from `calculateOrderQuote`. | Prices, quantities, services, address ownership, serviceability, future slots, and delivery fee remain server-validated. |
| Database order function | Replaced `create_order_from_quote` without its `v_subtotal < v_area.minimum_order` rejection. | The service-role gate, item-count and quantity limits, address/service-area checks, slot locking/capacity checks, current-price lookup, immutable snapshots, slot counts, payment separation, and initial status record remain. |
| Fresh environments | Removed the historical subtotal guard from the Phase 5 lifecycle migration. | New environments provision the same current policy without requiring a later corrective migration. |
| Existing production database | Applied `remove_booking_minimum_subtotal`, then the guarded `restore_pin_coverage_after_subtotal_removal` correction. | Existing orders, service-area rows, optional `minimum_order` values, and the approved PIN-based service-area rule were not modified. |
| Frontend messaging | No static minimum-subtotal message existed; the former server error can no longer be returned by the active booking function. | Booking review, final server-authoritative total, service-area, scheduling, authentication, and payment-pending messaging remain unchanged. |

## Validation

| Check | Result | Evidence |
|---|---|---|
| Focused removal coverage | Passed | `server/booking-minimum-subtotal-removal.test.ts`: **3/3 tests passed**. It verifies no quote-path check, no fresh/existing SQL guard, and preserved server-only/booking-input protection. |
| Targeted live integration coverage | Updated | The Phase 5 lifecycle fixture now creates a ₹1.25 subtotal against a retained ₹999 service-area configuration and expects successful order creation. It will execute when the local protected runtime uses active Supabase keys. |
| Live database migration | Passed | Supabase applied both migrations successfully. Final read-only inspection returned `subtotal_guard_position: 0`, `pin_coverage_position: 1376`, `city_coverage_position: 0`, and retained the server authorization and slot-availability guards. |
| TypeScript | Passed | `pnpm check` completed successfully. |
| Lint | Passed with maintenance notice | `pnpm lint` completed successfully; only the existing `baseline-browser-mapping` data-age notice was emitted. |
| Complete suite | Environment-blocked, no new policy failure | `pnpm test`: **12 passing files, 1 skipped file, 7 failed integration files**; **34 passed tests, 1 skipped test, 7 failed tests**. The same seven failures begin with disabled legacy Supabase keys before their booking assertions run. |
| Production build | Passed | `NODE_OPTIONS=--max-old-space-size=768 pnpm build` compiled, type-checked, and generated all 25 local routes. |

The existing local protected-runtime key synchronization remains the sole blocker for executing the updated end-to-end booking fixture locally. No key, RLS policy, security control, or authorization behavior was changed to make that suite appear to pass.

## Production release

The approved removal was released through [`0ab6452`](https://github.com/Kraverse/dhobyexpert/commit/0ab645284bf5427e3560059b7d5da8d089b507d5), **Remove booking minimum subtotal restriction**. Vercel deployment `dpl_HYW4zJbmjMu9xmZe6vYS657cKmxU` completed as **Ready** at `https://dhobyexpert-b8nt4f0ko-kk1dgca-5078s-projects.vercel.app`.

The stable `https://dhobyexpert.vercel.app/book` route was browser-verified after release. It preserved the existing sign-in boundary, booking summary, and active-catalogue pricing messaging; it contained no minimum-subtotal restriction message. The deployed database function had already been read-only verified with no subtotal guard, the preserved PIN-only coverage predicate, and retained server/slot guards.



---

## Original file: `PHASE_5_QA.md`

# Phase 5 Verification Notes

The Home, Booking, and Tracking entry surfaces rendered in the approved Aqueous Atelier visual system after the live booking and tracking implementation. The Booking page correctly presents a secure live-data entry state rather than a fabricated price or order.

The Services route appeared blank in two preview captures. The route was then independently served from the regenerated production build and returned HTTP `200` with the expected Next.js client-hydration shell, while the browser console reported no client error. The preserved application bridge intentionally renders an accessible loading shell on the server and mounts the Wouter page after hydration; the external preview process exited intermittently under sandbox memory pressure during this check. The production build itself completed with the existing public routes intact, so no source-level public-page regression was identified.

## Final browser verification

The local production build was opened in a browser and the **Services** page rendered the approved Aqueous Atelier interface, including navigation, service cards, and calls to action. A temporary, confirmed Supabase fixture order was then created for an isolated verified customer and removed immediately after the check.

The signed-in customer’s **Account** page displayed the persisted order reference, immutable item snapshot, pending payment boundary, calculated total, and track-order action. Selecting the action now performs an App Router navigation to `/tracking?ref=…`; the tracking page reads that browser query parameter, pre-fills the reference, and renders the real order’s current pending status, initial status-history event, pickup and delivery slots, address snapshot, immutable item snapshot, and server-derived total. This verification also caught and corrected the original cross-router handoff issue: account history now uses `next/link`, while the preserved Wouter tracking page resolves its reference from `window.location.search`.


 



---

## Original file: `PHASE_6_QA.md`

# Phase 6 Verification Notes

## Payment boundary

Razorpay implementation is **deferred** while client onboarding is under review. The booking review and confirmation surfaces explicitly state that online checkout is unavailable, no payment is attempted, and payment status remains independent of order/care status. No provider order, checkout invocation, client confirmation, or webhook was added.

## Public review safety

The production build’s `/reviews` route was visually verified after removing all temporary integration-test records. It renders the approved Aqueous Atelier public-review empty state and does not contain fabricated reviews, ratings, or testimonials. The page only receives content through the server-authorized approved-review query, which omits customer and order identifiers.

## Existing-flow regression check

The production `/book` route was opened after Phase 6 changes. Its existing signed-out state continues to require account authentication before showing saved addresses, live scheduling, server-derived quotes, or order creation. The approved booking visual language and navigation remain intact.

## Automated verification

The final validation suite passed: `pnpm check`, `pnpm lint`, and `NODE_ENV=production pnpm build` all completed successfully. `pnpm test` completed with **9 passing test files and 13 passing tests**; the existing public-registration smoke test remains the sole skipped test because its post-cooldown retry is separately deferred.

The live Phase 6 Supabase integration test verified that order-created and review notifications are private to the order owner; another customer cannot read the notices, reviews, or operational alerts; a review is rejected before delivery; a delivered order can receive one pending review; only server-authorized moderation can publish it; and payment status remains `pending` throughout. It also removed every temporary test record after execution.

The Supabase security advisor was rerun after the schema change. The Phase 6 security-definer view warning was removed by routing public approved-review cards through the server-only API. One existing Supabase Auth setting warning remains: leaked-password protection is disabled and should be enabled in the Supabase Auth dashboard when operationally approved. See the [Supabase password-security guidance](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).

## Browser end-to-end verification

Using an isolated, then-deleted test customer and administrator, the production interface displayed the customer’s generated private order-status notifications and delivered-order review form. The customer submitted a review, which immediately appeared in the private history with `pending` state and produced a private review-received notification.

The administrator portal then displayed the corresponding operational alert and pending review with no customer contact details. After the explicitly confirmed moderation action, the public `/reviews` page displayed that approved review through the intended server API. The test review, customer, administrator, order, alerts, scheduling records, and catalog records were immediately removed; a final production browser reload confirmed that `/reviews` had returned to its truthful no-approved-reviews state.



---

## Original file: `PHASE_7_PRODUCTION_AUDIT.md`

# Phase 7 Production-Readiness Audit

**Audit status:** In progress as of 25 August 2026. This record distinguishes verified implementation facts from prerequisites that remain under client control.

## Current deployment state

| Area | Verified state | Production risk or dependency |
|---|---|---|
| Application build | The application has been upgraded to Next.js `16.3.2`, its Supabase session entrypoint now uses the documented `proxy.ts` convention, and the production build passes. | Phase 7 must re-run the full test suite and browser checks after all remaining documentation updates. |
| GitHub | The repository is connected at `github.com/Kraverse/dhobyexpert` and Phase 6 was pushed. | The Vercel project must be connected to the intended client-owned GitHub account/repository and production branch. |
| Vercel | The configured Vercel integration is currently disabled. | No Vercel project, production environment configuration, or domain binding has been verified in this task. |
| Domain | Direct checks of `https://dhobyexpert.in` and `https://www.dhobyexpert.in` returned DNS resolution failures. | The domain is not presently reachable from this audit environment; client DNS, Vercel domain attachment, HTTPS issuance, and www strategy are outstanding. |
| Canonical origin | The app currently falls back to `https://dhobyexpert.example` for its sitemap when `NEXT_PUBLIC_SITE_URL` is absent. | A client-controlled `NEXT_PUBLIC_SITE_URL=https://dhobyexpert.in` must be configured in the production host before release. |

## Supabase production baseline

The Supabase migration ledger contains the Phase C authentication/RLS migrations, Phase 4 catalog-policy migration, Phase 5 order lifecycle and hardening migrations, Phase 6 engagement and review-access hardening migrations, and Phase 7 index/policy hardening migrations. All current public application tables report RLS enabled. The database security advisor returned **no findings** in this audit.

The Phase 7 migration added covering foreign-key indexes for order, notification, alert, review, and status-history relationships. It also separated anonymous and authenticated catalog reads, then split administrator `FOR ALL` policies into command-specific insert, update, and delete policies. The performance advisor no longer reports missing foreign-key indexes or overlapping permissive SELECT policies. Its remaining messages are **informational unused-index notices**, expected while the production tables have no real order, notification, review, or alert traffic; the indexes remain appropriate for the documented workload and should be reviewed after live traffic accumulates.

The inspected non-customer record counts show no customer profiles, orders, reviews, notifications, operational alerts, or time slots. One catalog category, service, price, business-setting record, and service-area record remain. Their values must be reviewed and deliberately published or replaced by the client before accepting real bookings; no test account or Phase 6 fixture remains.

## Security and architecture findings

| Finding | Status | Required response |
|---|---|---|
| Server-only service role use, customer RLS, role checks, order snapshots, and payment-state separation | Verified in Phases C–6 and prior integration tests. | Preserve and re-test after production hardening. |
| Secret scan | No common live/test credential or JWT patterns were found in tracked source files. | Recheck after every deployment-related change; configure host secrets only through the host secret manager. |
| Security headers | Baseline `nosniff`, frame-denial, strict referrer, browser-permission, and production-only Content Security Policy headers are verified in the production response. The CSP allows only the existing Next/Supabase/asset/map runtime needs. | Configure platform firewall/rate limits at Vercel before go-live; do not use in-memory app rate limiting in serverless production. |
| Public SEO metadata | Global and route-specific canonical, description, OG, and Twitter metadata are implemented; sitemap coverage includes all intended public routes. | Set `NEXT_PUBLIC_SITE_URL=https://dhobyexpert.in` in the actual production host before release. |
| Public crawler HTML | The preserved Wouter marketing UI remains client-hydrated. Its raw shell now has a branded accessible loading state and route-specific crawler metadata. | Full server rendering of the preserved Wouter pages is a larger architectural follow-up, not a prerequisite for preserving the approved client experience. |
| Private-page indexing | Account, admin, delivery, auth, booking, tracking, and API paths are excluded by metadata and robots directives. | Verify production robots behavior after the canonical domain is attached. |
| Dependency hygiene | Unused legacy Express/Vite-era runtime packages and source entrypoints were removed. The production dependency audit dropped from 78 findings (20 high) to one low-severity transitive Babel advisory. | Monitor the Next.js dependency release for the patched `@babel/core >=7.29.6`; the remaining low advisory is through Next `16.3.2`/`styled-jsx`, not application code. |

## Deferred items

1. **Razorpay** remains deferred pending client account approval. The release must preserve `payment_status` separation, use no test or fake payments, and defer provider keys, checkout, webhooks, signature verification, and idempotency until activation.
2. **Phase C public-registration smoke test** was retried successfully on 25 August 2026 after the provider cooldown cleared. The live browser-safe registration and profile-trigger test passed; its cleanup logic deletes generated users, and a post-test `auth.users` count found zero accounts matching the test-only address pattern. Signup, verification, and session controls were not changed.
3. **Recovery ownership** requires a client-maintained Supabase backup/PITR posture and a current repository export. If the Manus account is affected by its published data-separation process, a Task Data Backup is a point-in-time snapshot and must be confirmed from the client’s official notice and email before relying on it.

## Recommended deployment sequence

1. Client confirms ownership of the GitHub repository, Supabase organization/project, Vercel account/project, domain registrar/DNS, and later Razorpay/Maps accounts.
2. Client connects `dhobyexpert.in` to the Vercel project, chooses an apex or www canonical host, and supplies DNS verification records.
3. Configure production environment variables through Vercel only, beginning with Supabase and `NEXT_PUBLIC_SITE_URL`; do not add Razorpay values before account activation.
4. Apply the committed Supabase migrations to the designated production project, configure live catalog/service-area/slot/business settings, create one client-owned administrator, and re-run access/RLS tests.
5. Deploy from the protected production branch, verify HTTPS, canonical redirects, robots/sitemap, authentication redirect URLs, and production browser flows using client-owned test accounts.
6. Enable monitoring, recurring backup/PITR procedures, and a post-deployment rollback/runbook before accepting real customer bookings.



---

## Original file: `PHASE_7_QA.md`

# Phase 7 Production-Readiness QA

## Completed implementation

Phase 7 upgraded the current App Router application from Next.js `15.5.23` to `16.3.2` using the current official upgrade guidance, migrated session refresh from the deprecated `middleware.ts` convention to `proxy.ts`, and retained the existing Supabase request matcher and role-aware protection behavior.

Production safeguards now include route-aware canonical metadata, OG/Twitter metadata, an App Router sitemap, robots exclusions for private routes, protected-route `noindex` metadata, a branded hydration fallback, a retryable App Router error state, a first-party `icon.svg`, and a real 404 status for unknown routes. Production responses were verified to include `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and a production-only Content Security Policy.

The Supabase Phase 7 migrations added foreign-key indexes for future order, alert, notification, review, and status-history workloads. They also removed overlapping permissive catalog reads by using separate anonymous/authenticated visibility policies and command-specific administrator write policies. The Supabase security advisor returned no findings; the performance advisor retains only informational unused-index notices because the production tables have no real workload yet.

## Final checks

| Check | Result |
|---|---|
| `pnpm check` | Passed |
| `pnpm lint` | Passed |
| `NODE_ENV=production pnpm build` | Passed on Next.js `16.3.2`; 25 routes generated |
| `pnpm test` | 10 test files passed, 16 tests passed, 1 normal-suite public-signup test skipped by design |
| Explicit `PHASE_C_RUN_PUBLIC_SIGNUP=true` smoke test | Passed; generated test account cleanup was verified by a zero matching-user count in Supabase Auth |
| Phase 5/6 live Supabase integration tests | Passed in the final suite: pricing/snapshots, lifecycle, tracking isolation, notifications, moderation, review and payment-status separation |
| Supabase security advisor | No findings |
| Supabase performance advisor | Missing-index and policy-overlap findings resolved; remaining messages are informational unused-index notices on empty live tables |
| Production HTTP checks | Services response carried canonical metadata and security headers; `icon.svg` returned `200`; `/admin` returned a sign-in redirect; unknown route returned `404` |
| Browser checks | Home, booking sign-in gate, reviews empty state, and unauthenticated account/admin/delivery protection rendered correctly; browser console had no output |
| Managed-preview regression | Restored the Next.js 16 development-chunk allow-list for rotating Manus preview proxies, their regional bridge, and local loopback. The preview had been stuck on the branded loading fallback because Next blocked those cross-origin development chunks; the current restarted preview now hydrates to the full homepage. |
| Booking and local-image regression | The managed Book a pickup link now reaches `/book`, which deliberately presents the secure sign-in gate before scheduling. The approved marketing images were verified in a production-equivalent local server with no Manus storage credentials; each managed image redirects to its portable public fallback and renders in the homepage. |
| Dx logo replacement | The user-supplied blue-and-orange Dx laundry logo is now the shared navigation/footer mark and metadata icon source. It was verified rendered in the managed preview. |
| Booking sign-in navigation | Clicking Book a pickup, then the visible Sign in action, now reaches `/auth/login?next=/book` and renders the email/password login form. The former Wouter client-side 404 was eliminated by using native links for App Router-owned authentication and account paths. |
| Dependency audit | Reduced from 78 findings (20 high) to one low-severity advisory through Next.js `16.3.2`/`styled-jsx` exact transitive `@babel/core`. No high or moderate production dependency findings remain. |

## Post-phase owner operations and provisional catalogue verification

The owner dashboard is still protected by the server-side `admin` role requirement and its client hydration guard. Its recent-bookings API uses the existing administrator-only session helper, returns at most 50 records, and selects only the order reference, care-item snapshots, pickup window, order status, pending/actual payment status, and total. Customer names, email addresses, phone numbers, pickup-address snapshots, and payment credentials are not requested or rendered. The unauthenticated API check returns `401`; a truthful empty state remains in place until real bookings exist.

On 25 August 2026, the owner approved a provisional Ambernath booking catalogue. A subsequent read-only database check confirmed seven active services and current prices, no active demo service, the active `421501` service area with ₹0 delivery and ₹350 minimum order, and fourteen active slots for each of pickup and delivery at capacity ten. One window of each kind had elapsed at verification, leaving thirteen future customer-bookable pickup and delivery slots. The booking interface displays a visible provisional-tariff notice and the persisted per-unit starting prices; final totals remain server-calculated.

| Additional check | Result |
|---|---|
| Active public `/api/catalog` response | Passed; it returned two active categories, the seven approved care services, and active price records. |
| Owner dashboard privacy regression test | Passed; verifies administrator helper, 50-record limit, and absence of address, email, and phone selections. |
| Booking-tariff display regression test | Passed; verifies persisted price mapping and the visible provisional-tariff notice. |
| Full regression suite after activation | Passed: 17 test files, 27 tests; one intentional public-signup suite skip. |
| TypeScript, lint, production build | Passed; build includes `/api/admin/bookings` and `/api/catalog`. |
| Owner dashboard loading/recovery state | Passed; each operational panel shows an explicit loading message until all protected requests resolve, and a truthful retry panel after an HTTP or network failure. Empty states render only after a successful load. |

## Post-phase commercial controls verification

The administrator dashboard now includes commercial-rate and future-slot controls behind the same server-side administrator requirement as its operational data. A rate update invokes the Supabase `admin_replace_service_price` function rather than accepting a browser total: it locks the active service, retires the current live price, and creates a new effective current price. Existing orders retain their immutable line-item snapshots. The function is executable only by the service role used after the route has verified the administrator session.

Future availability controls can create a pickup or delivery window only for an active service area, at least five minutes in the future, ending after it begins, with capacity from one to one hundred. A future slot with one or more reservations cannot be paused or reopened. The public catalogue still has seven active services and exactly seven current active price records after the migration.

| Commercial-controls check | Result |
|---|---|
| Database migration | Passed; `admin_replace_service_price` exists in Supabase and the active-service/current-price counts are both seven. |
| Route authorization | Passed; unauthenticated `/api/admin/catalogue` and `/api/admin/slots` requests return `401`, while public `/api/catalog` remains `200`. |
| Automated validation | Passed: 18 test files, 30 tests; one intentional public-signup suite skip. New regressions cover the protected rate RPC, future-slot validation/reservation lock, and visible dashboard controls. |
| TypeScript, lint, production build | Passed; the production build registers the four new administrator catalogue and slot routes. |
| Protected-route browser check | Passed; `/admin` redirects unauthenticated visitors to the normal sign-in screen. Authenticated administrator visual testing requires the client-owned admin account; no shared credentials were created. |

> **Outstanding authenticated interaction check:** A client-owned account with the `admin` role must still sign in and exercise rate save, future-slot creation, and pause/reopen of an unreserved slot. This is intentionally not simulated with a shared or retained test administrator.

## Post-phase booking-slot calendar verification

The protected future-availability section now includes an administrator-only monthly calendar that groups already-published future slots by day and distinguishes open, reserved, and paused capacity. Month navigation changes only the local calendar view. Selecting a non-past date prefills the existing guarded slot form with the applicable pickup or delivery window; it does not create a slot until the owner submits the same server-authorized form. The existing active-service-area check, future-time requirement, capacity range, and reserved-slot pause/reopen lock remain unchanged.

| Calendar check | Result |
|---|---|
| UI regression coverage | Passed; covers calendar labels, state legend, previous/next month navigation, and calendar-to-form window prefilling. |
| Existing commercial-control regression coverage | Passed; protected API, historical price update, future-slot validation, and reservation lock coverage remain green. |
| Full validation | Passed: 18 test files, 31 tests; one intentional public-signup suite skip. TypeScript, lint, and the 27-route production build passed. |

## Post-phase Ambernath East service-area correction

The booking service area is now determined by the active owner-approved postal-code list rather than optional customer-entered city and state labels. This keeps the coverage boundary strict while allowing every saved address in the configured **Ambernath East PIN `421501`** to proceed, even if an older address record contains a city label such as `THANE`. The correction applies consistently to schedule discovery, server-authoritative quoting, and the security-definer order-creation function; it does not permit an unconfigured PIN.

| Coverage check | Result |
|---|---|
| Screenshot diagnosis | Confirmed a `421501` address line identifying Ambernath East was falsely rejected solely because its saved city label was `THANE`. |
| Live database function | Passed; the deployed order function contains the PIN predicate, contains no city-label predicate, and exactly one active area covers `421501`. |
| Live booking lifecycle | Passed; a controlled live test created an order for a covered PIN with deliberately mismatched city/state values and rejected an unconfigured `999999` PIN. Test data was cleaned up. |
| Full validation | Passed: 19 test files, 32 tests; one intentional public-signup suite skip. TypeScript, lint, and the 27-route production build passed. |

## Post-phase owner order-detail and status workflow

Recent bookings now include a **View details** action available only to administrators. The operational detail panel contains the selected care snapshots and line totals, pickup and delivery windows, current order and payment state, special instructions, history, and the stored pickup contact/address snapshot needed to fulfil the booking. The overview remains PII-minimal; the detailed pickup data is returned only after server-side administrator authorization and is marked `private, no-store`.

For a pending booking, the owner can select only **Confirmed** or **Cancelled** and may append an operational note. Further lifecycle states reveal only their next permitted transition. The route invokes the existing service-role order-state function, records status history, and does not alter payment state.

| Owner order workflow check | Result |
|---|---|
| Detail and status route authorization | Passed; unauthenticated GET and PATCH requests to `/api/admin/bookings/[orderId]` return `401`. |
| Transition integrity | Passed; route uses `transition_order_status` with the authenticated administrator as actor and server-side schema validation. Invalid transitions remain rejected by the database state machine. |
| Privacy and cache boundary | Passed; pickup contact data appears only in the authorized detail response; the response is `private, no-store`. The recent-bookings list still omits address, email, and phone data. |
| Full validation | Passed: 20 test files, 35 tests; one intentional public-signup suite skip. TypeScript, lint, and the production build registering `/api/admin/bookings/[orderId]` passed. |

> **Outstanding interaction check:** A client-owned administrator must still open a real booking detail and complete a permitted status change in the browser. No shared administrator or test order will be retained for this purpose.

### Controlled owner-workflow browser demonstration

Following explicit direction to continue, an isolated temporary administrator and a single pending booking were created solely for a browser demonstration. The temporary administrator opened the protected dashboard, selected **View details**, and saw the full operational detail panel: care snapshot and price snapshot, pickup/delivery windows, pending order and payment state, customer instruction, status history, and the pickup contact/address that is necessary for fulfilment. This protected detail view is not present in the recent-bookings overview.

The temporary pending booking advanced successfully from **Pending** to **Confirmed** through the dashboard. The booking row, detail panel, and history updated; payment remained **Pending**. The next selector then exposed only **Pickup Scheduled** and **Cancelled**. An authenticated direct attempt to skip from `confirmed` to `delivered` was rejected with HTTP `400`, proving that the API does not rely on the UI to protect the state machine.

All temporary data was removed immediately after verification: the administrator account, profile, address, order, order items, status history, availability slots, price, service, category, service area, local fixture credential file, and trigger-created customer notification/owner operational alert. A comprehensive post-cleanup verification found zero fixture orders, items, history rows, notifications, alerts, addresses, slots, prices, services, categories, areas, profiles, or `owner-flow-` users.

## Deferred or client-controlled actions

1. **Razorpay remains inactive** pending client account activation. No provider key, checkout, webhook, payment success, mock confirmation, or state synchronization was added.
2. **Vercel and domain launch** remain client-controlled. The Vercel integration is not connected in this task, and the requested apex/www hosts were not DNS-resolvable during the audit. Follow `PRODUCTION_HANDOVER.md` before release.
3. **Commercial launch review** remains client-controlled: reconfirm or replace every provisional catalogue rate, service-area boundary, capacity, and operating window; maintain a rolling set of future slots; create a client-owned administrator before accepting public bookings.
4. **Supabase Auth dashboard hardening:** enable leaked-password protection when operationally approved and restrict production Auth redirect URLs to the actual canonical host.
5. **Residual dependency audit:** track the single low-severity upstream Next.js/styled-jsx Babel advisory and update Next.js when its dependency chain includes `@babel/core >=7.29.6`. This is documented, not suppressed.
6. **Monitoring and recovery:** configure Vercel firewall/rate limiting, runtime alerts, analytics/Search Console, Supabase backup/PITR procedures, and a tested client-owned recovery path before go-live.

## Controlled browser verification and India Standard Time correction

With explicit authorization to continue, isolated temporary administrator and customer accounts were created only for end-to-end browser checks and then deleted. The temporary administrator successfully changed a controlled service rate from ₹100 to ₹125; the dashboard confirmed that only future server-calculated quotes use the new rate. It navigated the scheduling calendar, selected a future day, created a slot, paused and reopened that unreserved slot, and continued to see reserved real slots as `Reserved · locked`.

The temporary customer used a saved pickup address whose line identified Ambernath East and PIN `421501`, while its saved city and state labels were deliberately inconsistent. The booking flow accepted it, displayed **Navre Nagar, Ambernath (E)** as the covered area, and showed pickup and delivery choices instead of the former out-of-area error. No test order was created. Comprehensive cleanup checks confirmed no temporary accounts, profiles, addresses, services, prices, slots, orders, alerts, notifications, or local fixture credentials remained.

The initial controlled calendar check revealed a timezone defect: selecting a `10:00–12:00` India Standard Time window persisted as `15:30–17:30` because the browser’s timezone-free `datetime-local` value was serialized as UTC. The dashboard now explicitly interprets calendar form values as `+05:30` before submitting ISO instants to the protected slot API.

| Timezone correction check | Result |
|---|---|
| Calendar prefill | Passed; selecting 27 August populated `10:00`–`12:00` in the owner form. |
| Persisted display | Passed; the newly created temporary pickup slot displayed as **27 Aug, 10:00 am — 12:00 pm** in the India Standard Time availability table. |
| Automated validation | Passed: 20 test files, 35 tests; one intentional public-signup suite skip. TypeScript, lint, and the 27-route production build passed. |
| Fixture cleanup | Passed; the corrective test’s administrator, customer, service area, catalogue entries, slot, profiles, and identities were all absent after cleanup. |

## Recent-booking search and status filtering

The administrator Recent bookings section now filters the already-authorized, privacy-minimised latest-50 operational list in the browser. Owners can search by **order reference** or the existing **care-item snapshot**, and can narrow results by order status. The feature does not add a public endpoint, change the administrator route guard, request customer names, emails, phone numbers, or addresses, or alter the protected detail workflow. A live result count, clear-filters action, and a truthful no-match state distinguish empty filtered results from an absence of bookings.

| Booking-discovery check | Result |
|---|---|
| Search boundary | Passed; matching is restricted to `order_reference` and `service_name_snapshot` on the role-authorized overview response. |
| Status filtering | Passed; available filters derive from the displayed booking statuses and preserve the existing status-detail actions. |
| Regression coverage | Passed; dashboard regression coverage verifies accessible search/filter controls, allowed matching fields, no-match guidance, and filtered rendering. |
| Full validation | Passed: 20 test files, 36 tests; one intentional public-signup suite skip. Lint and the 27-route production build passed. |

## Verification-workspace recovery and fixture cleanup

On 26 August 2026, a sandbox restart initially checked out an older managed-project snapshot that lacked the owner booking controls. The source was restored from the connected GitHub repository at commit `18c137c`, which matches the already documented controlled browser verification above. A newly active isolated administrator/customer fixture was then removed without reusing it: the order, status history, items, slots, price, service, category, service area, address, profiles, Auth users, notification, and operational alert were deleted. The post-cleanup verification returned zero remaining rows for every fixture identifier and no matching temporary Auth users. No credentials or local fixture file were retained.


---

## Original file: `PHASE_A_AUDIT.md`

# DhobyExpert Phase A — Architecture Audit

**Audit scope:** Existing approved frontend only. No customer-facing implementation was changed during this phase.

## Current Architecture

DhobyExpert is currently a **React 19 + Vite 7 single-page application** written in TypeScript. Client-side navigation is handled by Wouter, styling uses Tailwind CSS 4, interface motion uses Framer Motion, and the static production bundle is served by a minimal Express fallback server. The project does **not** presently use Next.js, the Next App Router, Supabase, server actions, API routes, a database client, or authentication.

| Area | Current implementation | Production implication |
|---|---|---|
| Application shell | `client/src/App.tsx` with Wouter routes and a light ThemeContext | Public routes are established, but protected customer/admin/delivery routing is absent. |
| Pages | Home, Services, How It Works, About, Contact, FAQ, Booking, Tracking, Privacy, Terms | The approved marketing surface can be preserved; account, order-history, admin, and delivery pages do not exist. |
| Server | `server/index.ts` only serves static output and SPA fallback | No API boundary, authorization layer, webhook endpoint, or server-side price calculation exists. |
| Data/state | `client/src/config/business.ts`, page-local constants, and component `useState` | All critical catalog, booking, order, pricing, and configuration data is mock or static. |
| Forms | Local validation and state transitions in Booking and Contact | Forms do not persist, authenticate users, validate server-side, or rate limit submissions. |
| 3D | `HeroVisual.tsx` lazy-loads `@splinetool/react-spline`, gates desktop use with `matchMedia`, honors reduced motion, and has a static image fallback | The performance pattern should be retained. The Spline scene URL is currently unset, so the static fallback is always used. |
| Maps | A prebuilt `MapView` exists but is unused | It relies on a Manus proxy and demo defaults, not the requested Google Maps API-key architecture. |

## Existing Pages and Components

The approved customer-facing pages are `/`, `/services`, `/how-it-works`, `/about`, `/contact`, `/faq`, `/book`, `/tracking`, `/privacy`, and `/terms`. Shared presentation components include `NavBar`, `Footer`, `PageShell`, `PageHeading`, `SectionHeading`, `BrandMark`, `AnimatedInView`, `HeroVisual`, and shadcn-derived UI primitives. These are the visual assets that should be carried into the production build rather than recreated as generic templates.

## Mock Data and Flows to Replace

| Surface | Present mock implementation | Required production connection |
|---|---|---|
| Service catalog and pricing | Static `services` array in `business.ts` and local service-detail arrays | `service_categories`, `services`, `service_prices`, and business settings. |
| Business information | Static phone, email, service-area text, and images | `business_settings`, `service_areas`, and managed storage URLs. |
| Booking | Two local steps that only set React state | Authenticated address selection, availability validation, server-side pricing, payment, and order creation. |
| Tracking | Static `DHX1024` response with a timed local state change | Authenticated/public-safe order lookup, order items, delivery details, status history, and realtime updates where appropriate. |
| Contact | `preventDefault()` plus local success state | Secure submission persistence, input validation, rate limiting, and an operational notification path. |
| FAQ and home previews | Static configuration and page-local arrays | Business-managed content if operational editing is required; otherwise retain as controlled static marketing copy. |

## Recommended Data Model

The requested Supabase model is appropriate. The core relationships should be **profiles → addresses/orders/notifications**, **service_categories → services → service_prices**, and **orders → order_items/order_status_history/payments/delivery_assignments/coupon_redemptions/reviews**. `orders` must store immutable monetary snapshots; pricing must never be calculated from browser-supplied totals. `service_areas` and `business_settings` provide operational configuration, while `audit_logs` records privileged administration.

## Security and Production Findings

The existing `.gitignore` correctly excludes `.env*` files, but there is currently no `.env.example`, database migration directory, RLS policy, input-validation schema, test script, lint script, server authorization, webhook verification, or rate limiting. Supabase and Razorpay packages are not installed. The current map wrapper must not be used as-is for the requested deployment model because it uses Manus proxy variables and a demo map identifier. No authenticated page should be indexed once accounts are introduced.

## Architecture Decision Required Before Phase B

The requested target stack is **Next.js App Router + Supabase + Vercel**, while the approved project is a Vite/Wouter SPA served by Express. These architectures are not interchangeable. To honor the target stack, Phase B must migrate the approved UI into a Next.js project structure while preserving the visual components, motion system, responsive layouts, and existing static 3D fallback. Retaining the current Vite architecture would require an explicit deviation from the requested stack and would not provide the intended Next server-action and route-handler boundary.

> **Recommendation:** Authorize a controlled Next.js migration in Phase B. First establish `.env.example`, project configuration, Supabase browser/server clients, and the preserved component migration plan. No customer data, payment key, production deployment, or Supabase table should be created until a later approved phase.

## Verification

TypeScript checking and the current production build both complete successfully. There is no configured lint or test script. The recent browser console contains only development-tool and Vite connection messages after the previous development-server restart.





---

## Original file: `PHASE_B_QA.md`

# Phase B Runtime QA Notes

The initial Next.js preview exposed a dynamic-import JSON parsing error and blank route rendering. The managed development process was stopped, and the application route was changed to use a direct client-boundary import of the approved app rather than a deferred import. The Next.js server was also configured to bind to `0.0.0.0` for managed preview access.

The production build, TypeScript check, and lint pass succeeded before the direct-import correction. The final preview check confirms that the approved Home, Services, and Booking interfaces render under the Next.js runtime without the prior runtime overlay. The temporary `/manus-storage` compatibility route restores the existing approved generated image URLs during the migration; Supabase Storage will replace that adapter in a later approved phase.



---

## Original file: `PHASE_C_QA.md`

# Phase C Verification Notes

The preserved Services and Booking screens, along with the new Login and Sign-up screens, rendered correctly after the Phase C authentication integration. The login and sign-up routes retain the approved Aqueous Atelier palette, editorial typography, and rounded-panel system.

The first post-integration capture of the Home route failed, while the other requested routes rendered. This was traced to the preview process exiting during capture rather than to an application regression. After restart, the Home page rendered correctly with its approved hero and navigation intact. A local unauthenticated request to `/account` returned a `307` redirect to `/auth/login?next=%2Faccount`, confirming server-side route protection. The TypeScript, lint, production build, Supabase credential, and live authentication/RLS test suites passed.

## Resolved Provider Recheck

The live browser-safe `supabase.auth.signUp(...)` registration test passed once during Phase C verification, but a subsequent repeat was initially throttled by the email provider. The post-cooldown recheck was run successfully in Phase 7 on 25 August 2026 with `PHASE_C_RUN_PUBLIC_SIGNUP=true pnpm vitest run server/supabase.public-signup.live.test.ts`: the test passed and verified customer creation through the browser-safe sign-up API and profile trigger. Its `afterEach` cleanup deletes every generated user ID through the server-admin API. A follow-up read-only audit of `auth.users` returned zero accounts matching the test-only `phase-c-public-%@mailinator.com` address pattern. No sign-up, verification, session, or RLS control was weakened or bypassed.



---

## Original file: `UX_PRIORITY_ONE_QA.md`

# Priority 1 UX Release QA

## Completed validation

The reconciled GitHub baseline passed TypeScript validation, linting, a production build, and the focused UX, route-access, public-navigation, and order-validation tests. The new focused test verifies the secure `/auth/login?next=/book` handoff, neutral public pricing guidance, and continued use of the existing server-side scheduling endpoint for serviceability.

Desktop and mobile preview checks confirmed that the signed-out booking card shows the approved post-sign-in sequence and explains that live server-side service rules are checked only after a saved address is available. Services cards now show two care details and one neutral `Final amount confirmed at review` message.

## External integration-test note

The full automated suite completed with 21 passing test files, 1 intentionally skipped file, and 6 integration-test failures caused by the already documented local legacy-key environment mismatch. These six tests require live Supabase credentials and were not changed by this release. The focused tests added for this UX work passed.

## Stable-production observation

The Vercel deployment for GitHub commit `fe04166` is `READY`. Text extraction from the stable `/services` route confirmed the new neutral service-card pricing guidance. The stable `/book` route initially displayed its normal client loading state, then hydrated correctly: the approved booking explainer and both secure `/book` return links rendered as intended. The initial state is therefore not treated as a route regression.

Selecting the booking sign-in action reached `/auth/login?next=/book` without submitting credentials, confirming that the existing secure return destination remains intact. The stable home route also rendered normally and retained all public navigation and booking entries. No authentication attempt, account-data access, booking submission, service-area mutation, or other operational action was performed during this verification.

## Serviceability completion verification

The final production deployment for GitHub commit `e931f5f` is `READY`. Its stable home route displays a postal-code pickup-availability field beside the first booking action at desktop width. Local desktop and 375px mobile visual checks confirmed that the card keeps its clear hierarchy, tap target spacing, and Aqueous Atelier visual treatment. A six-digit non-service postal code was submitted on the public stable page solely to exercise the read-only availability path; it does not create a booking or return area details.

The stable site returned the expected neutral unavailable state for that postal code, with no service-area name exposed. This confirms that the public check is functional, but it does not replace the protected booking-time validation of the customer’s saved address and active slot rules.

The stable `/services` route was rechecked after the final release. It rendered normally, retained public booking links, and showed the single neutral `Final amount confirmed at review` guidance on each service card with no duplicated `Pricing at booking` line.

The stable `/tracking` route also rendered normally after the final release. It preserved the customer-only tracking explanation and did not display any order data during this unauthenticated smoke check.

## Automated checks and remaining verification

The final GitHub source passed `pnpm check`, `pnpm lint`, the optimized `pnpm build`, and focused Priority 1, service-area, order-validation, and route-access tests. The full suite reported **21 passing files, 1 skipped file, and 6 failing integration-test files**. All six failures are the previously documented local protected-runtime legacy-key mismatch; no new source-level or service-area regression remained after the shared lookup refactor.

The stable login route at `/auth/login?next=/book` was verified without submitting credentials. A full authenticated return to booking remains pending because the available automated browser context has no signed-in customer session. This does not alter the existing secure `next=/book` behavior; it remains covered by focused source-level and route smoke tests.

## Managed preview recovery

After the preview-loading report, the managed development server was restarted to clear its stale preview state. Direct desktop and 375px mobile preview checks then rendered the full approved home experience, including the pickup-availability card and responsive navigation, without a loading fallback. This recovery did not alter the live Vercel application. The authenticated `/book` return verification remains the only session-dependent follow-up.



---

## Original file: `VISUAL_EVOLUTION_PHASE_2_QA.md`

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

