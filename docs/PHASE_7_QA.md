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
