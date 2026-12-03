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


---

## Original file: `VISUAL_EVOLUTION_PHASE_3_AUDIT.md`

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



---

## Original file: `VISUAL_EVOLUTION_PHASE_3_QA.md`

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



---

## Original file: `VISUAL_EVOLUTION_PHASE_4_AUDIT.md`

# DhobiExpert Visual Evolution — Phase 4 Audit and Polish Contract

## Baseline and scope

The deployed Phase 3 baseline uses the Aqueous Atelier palette, the desktop-only Fabric Orb hero, and four original garment-care editorial visuals. This final pass does not add imagery, data fetching, route logic, or a second 3D style. It refines only the existing public storytelling surfaces, the tracking presentation, the public navigation shell, and the visual account shell.

| Surface | Current strength | Presentation-only refinement |
|---|---|---|
| Home story | Strong section sequence, but mostly discrete cards | Add quiet connecting contours, soft depth layers, staggered editorial rhythm, and section-aware drift without changing messages or actions. |
| How It Works | Clear six-step timeline with embedded Phase 3 imagery | Give the route a stronger vertical journey line, calmer progress emphasis, alternating visual depth, and a more deliberate final handoff. |
| Why DhobiExpert | Good dark editorial panel and two benefit cards | Introduce a layered fabric-thread motif and improved hierarchy to connect the claims without adding claims. |
| Tracking | Correct private-state UI, but static status visualization | Add CSS-only current-status radiance and timeline micro-motion, limited to the existing display state. |
| Final CTA | Clear copy and two existing actions | Refine the closing composition with decorative textile contours, stronger grouping, and subtle entry treatment. |
| Navigation and profile shells | Existing role-aware controls and layout | Apply only visual focus, hover, foreground, and scroll-surface polish; keep all fetches, actions, destinations, and role decisions intact. |

## Motion and accessibility contract

The only scroll-linked treatment will use Framer Motion values and transforms, not React state written during scroll. Existing `AnimatedInView` remains the standard reveal primitive. Decorative depth is `aria-hidden`; all interactive controls retain their native elements, labels, destinations, and focus styles. Motion remains transform/opacity-only, runs no more than the established section reveal cadence, and is removed or clamped under `prefers-reduced-motion: reduce`. Small screens keep the hierarchy and static depth surfaces while omitting large horizontal drift.

## Immutable boundaries

No authentication, Supabase, database/RLS, server authorization, booking, pricing, order lifecycle, tracking lookup logic, notifications, reviews/moderation, administrator or delivery access, payment state/Razorpay, route inventory, environment settings, CSP/security headers, or deployment architecture is in scope. The Fabric Orb source and its desktop, pointer, reduced-motion, demand-rendering, and fallback architecture remain unchanged.

## Visual-regression comparison

The deployed Phase 3 Home baseline and the Phase 4 managed-preview capture retain the same navigation, headline, hero actions, pickup-availability control, trust strip, public section order, and footer. The Phase 4 capture confirms that the original hero photograph and Fabric Orb remain the visual anchor while the new contour and surface refinements add continuity rather than a second visual language. The baseline browser capture showed the hero’s entrance state before its photographic layer had completed loading, so it was used to verify structural continuity rather than to compare image rendering quality frame-for-frame.



---

## Original file: `VISUAL_EVOLUTION_PHASE_4_QA.md`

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



---

## Original file: `qa-notes.md`

# Visual QA Notes

## 2026-08-24 preview pass

The desktop preview confirmed that the home, booking, tracking, and contact pages render as a coherent Aqueous Atelier system with clear hierarchy, visible demo disclosures, and no apparent desktop layout overflow. The original three service visual requests returned unavailable-image placeholders, so their URLs were replaced with a new service visual set.

The first mobile full-page capture returned blank frames for the home and booking pages, while the services capture did not complete because the Vite service had stopped. Restarting the development server resolved the issue. The recovered mobile preview confirmed the intended single-column layout, mobile navigation, stacked booking summary, service cards, and no apparent horizontal overflow. The replacement service visuals are now displaying correctly. Production TypeScript and build checks completed successfully before the mobile pass.



---

## Original file: `todo.md`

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
- [x] Add administrator-only commercial-rate management with server-side validation, effective pricing history, and no client-trusted totals.
- [x] Add administrator-only future booking-slot management with validated capacity, time-window, and service-area controls.
- [x] Validate rate/slot management in-browser with an administrator, including rate save, future-slot creation, and availability pause/reopen behavior. Completed with the user-authorized isolated fixture; a client-owned confirmation remains an optional launch handover item.
- [x] Add an administrator-only calendar view to the future booking-slot management section, including date navigation and clear slot availability states.
- [x] Validate calendar rendering and existing slot-management safeguards after the enhancement.
- [x] Validate the protected slot calendar in-browser with an administrator, including month navigation, day selection, form prefilling, and open/reserved/paused states. Completed with the user-authorized isolated fixture; a client-owned confirmation remains an optional launch handover item.
- [x] Allow valid Ambernath East PIN 421501 customer addresses to schedule care even when a saved city label is inconsistent, while keeping server-side coverage validation strict.
- [x] Verify Ambernath East address eligibility, out-of-area rejection, booking safeguards, and customer-facing error guidance.
- [x] Verify the Ambernath East booking flow in-browser with a saved PIN 421501 address and record the visible success/error guidance after scheduling loads. Completed with the user-authorized isolated fixture; a client-owned confirmation remains an optional launch handover item.
- [x] Add administrator-only booking detail access from the recent-bookings list using an operationally minimal server-authorized order record.
- [x] Add administrator-only pending-booking status controls that use the validated order-state machine and record status history.
- [x] Validate booking-detail and status controls in-browser with an administrator, including a permitted status change and an invalid-transition rejection. Completed with the user-authorized isolated fixture; a client-owned confirmation remains an optional launch handover item.
- [x] Delete and verify any temporary operational alerts or notifications generated by the controlled owner-workflow fixture order.
- [x] Extend cleanup verification to confirm the temporary order, items, history, address, slots, profile, and all generated related records are absent before marking the controlled fixture cleanup complete.
- [x] Complete and record the controlled owner-workflow demonstration cleanup without retaining customer, administrator, or operational test data.
- [x] Create isolated temporary administrator and customer fixtures to complete the remaining owner-control and Ambernath East browser verifications, then remove every related record.
- [x] Verify and record rate update, future-slot creation, calendar navigation/day prefilling, permitted and rejected owner order transitions, and the Ambernath East 421501 customer scheduling flow in-browser.
- [x] Verify comprehensive cleanup of the final controlled browser-verification fixtures, including alerts and notifications.
- [x] Correct India Standard Time slot-prefilling and persistence in the owner scheduling calendar so selected 10:00–12:00 windows remain 10:00–12:00 after creation.
- [x] Validate calendar date prefilling, saved-window display, and customer-visible schedule times after the timezone correction.
- [x] Add administrator-only recent-booking search by operational order reference or care-item snapshot without querying customer names, emails, phones, or addresses.
- [x] Add administrator-only status filtering and truthful no-match feedback to the Recent bookings dashboard.
- [x] Validate search/filter behavior, state updates, role protection, and existing booking-detail workflow regression coverage.
- [x] Assign the registered katkekartik07@gmail.com account the administrator role and confirm its protected owner-dashboard access. The user confirmed successful sign-in and dashboard access.
- [x] Fix sign-out so an ended session reliably returns to the public homepage instead of leaving the website unavailable.
- [x] Fix the browser-extension hydration mismatch that adds `fdprocessedid` attributes to sign-in controls and triggers the blocking development overlay. The user confirmed successful sign-in with no blocking overlay.
- [x] Audit existing public navigation, account routes, real-data views, and role protections against the requested customer/admin UX refinement.
- [x] Add a responsive role-aware customer navigation control while preserving the approved public navigation and booking CTA.
- [x] Add or refine customer account, profile, orders, addresses, notifications, and reviews routes using existing authorized Supabase-backed data.
- [x] Move the administrator entry to a subtle footer-only Admin Login link and provide an admin-specific login route without weakening role checks.
- [x] Add navigation, role-boundary, and responsive UX regression coverage for logged-out, customer, administrator, and unauthorized flows.
- [x] Verify successful administrator sign-in in the affected browser session and confirm the authenticated admin navigation state, dashboard access, and absence of hydration overlays. The user confirmed all flows are working properly.
- [x] Add interaction-level regression coverage for authenticated customer/admin navigation and mobile menu behavior beyond static source assertions. Executable role-state tests now cover loading, logged-out, customer, administrator, delivery, and missing-role navigation actions; mobile and desktop controls consume the same role-state model.
- [x] Add rendered navigation component tests for logged-out, customer, administrator, and delivery controls.
- [x] Add mobile-menu interaction coverage for customer/admin/delivery entries and the secure sign-out form.
- [x] Exercise administrator and delivery mobile-menu entries in rendered interaction tests and confirm customer-only options remain absent.
- [x] Add the approved signed-out booking explainer while preserving the secure sign-in gate and `/book` return path.
- [x] Remove duplicated service-card pricing copy and retain neutral `Final amount confirmed at review` guidance without modifying server-authoritative pricing.
- [x] Add a lightweight public pickup-availability check that reuses the server-side postal-code service-area rule and keeps area wording replaceable.
- [x] Validate the Priority 1 UX release with TypeScript, linting, a production build, focused route and service-area tests, stable public route smoke checks, and desktop/mobile visual review.
- [ ] Verify the authenticated booking return journey in an already authorized customer session without accessing or changing operational data.
- [x] Restart the managed preview after the reported loading failure and confirm the approved home journey renders at desktop and mobile widths without altering the live release.
- [x] Add the isolated desktop-only Fabric Orb scene host, scroll progress driver, and static fallback without touching product logic or protected routes.
- [x] Integrate the Fabric Orb behind the existing hero visual with pointer-safe layering, mobile static fallback, reduced-motion disablement, and graceful WebGL/load failure handling.
- [x] Add focused Phase 2 regression coverage and complete TypeScript, lint, production build, desktop/mobile, browser-level reduced-motion, controlled Canvas context-loss, and console/network checks.
- [ ] Re-run the complete suite after local Supabase key synchronization; keep its environment-dependent integration failures separate from Phase 2 presentation validation.
- [x] Audit the deployed service cards, Services story, and How It Works visuals against the Aqueous Atelier direction without changing content or product flows.
- [x] Source four original, optimized, high-quality garment-care visuals with documented replaceability and local-development fallback coverage.
- [x] Upgrade Laundry, Dry Cleaning, Iron & Press, and Premium Care cards with lazy responsive imagery and reduced-motion-safe CSS depth interaction.
- [x] Extend visual storytelling in the existing Services and How It Works sections without changing information architecture, copy, routes, or actions.
- [x] Preserve and re-verify the desktop-only, pointer-safe, reduced-motion-safe Fabric Orb independently of the new service visuals.
- [x] Add focused Phase 3 presentation regression coverage and complete TypeScript, lint, full-suite, production-build, desktop/mobile, reduced-motion, console, and public-boundary checks.
- [x] Record Phase 3 asset provenance, validation results, known local-runtime limitations, and preserved product boundaries in dedicated documentation.
- [x] Reconcile the approved Phase 3 presentation changes with GitHub and verify the resulting Vercel production release.
- [x] Audit the deployed Phase 3 baseline and define a final visual-only polish contract for remaining storytelling, navigation, profile-shell, and tracking surfaces.
- [x] Extend the Home storytelling surfaces with efficient Motion-value/CSS depth, reduced-motion safeguards, and no data or action changes.
- [x] Upgrade the How It Works journey, Why DhobiExpert panel, real tracking presentation, and final CTA without changing copy, routing, lookup, or privacy behavior.
- [x] Refine presentation-only navigation, account-shell, spacing, hierarchy, and microinteractions while retaining all authentication, role, and session behavior.
- [x] Preserve and re-verify the existing Fabric Orb and Phase 3 editorial service visuals as the sole established visual language.
- [x] Add focused Phase 4 regression coverage and complete TypeScript, lint, full-suite, production-build, desktop/mobile, reduced-motion, console, visual-regression, and anonymous protected-boundary checks.
- [x] Record the Phase 4 visual contract, exact validation evidence, legacy-key limitation, and preserved product/security boundaries in dedicated QA documentation.
- [x] Reconcile the approved Phase 4 presentation changes with GitHub and verify the resulting Vercel production release.
- [x] Remove the booking minimum-subtotal rule from the server quote path and Supabase order function while retaining pricing, service-area, scheduling, authentication, RLS, and order-state safeguards.
- [x] Apply and verify the production database migration, including the preserved PIN-based coverage predicate, and add a low-subtotal booking regression fixture.
- [x] Validate the booking-policy release with TypeScript, lint, focused coverage, full-suite reporting, production builds, stable booking-entry verification, and an explicit record of the legacy-key integration limitation.



---

## Original file: `IMPLEMENTATION_AND_UX_ROADMAP.md`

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

