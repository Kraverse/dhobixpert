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

## Deferred or client-controlled actions

1. **Razorpay remains inactive** pending client account activation. No provider key, checkout, webhook, payment success, mock confirmation, or state synchronization was added.
2. **Vercel and domain launch** remain client-controlled. The Vercel integration is not connected in this task, and the requested apex/www hosts were not DNS-resolvable during the audit. Follow `PRODUCTION_HANDOVER.md` before release.
3. **Production service setup** remains client-controlled: create real active catalogue entries, service areas, business settings, availability slots, and a client-owned administrator before accepting bookings.
4. **Supabase Auth dashboard hardening:** enable leaked-password protection when operationally approved and restrict production Auth redirect URLs to the actual canonical host.
5. **Residual dependency audit:** track the single low-severity upstream Next.js/styled-jsx Babel advisory and update Next.js when its dependency chain includes `@babel/core >=7.29.6`. This is documented, not suppressed.
6. **Monitoring and recovery:** configure Vercel firewall/rate limiting, runtime alerts, analytics/Search Console, Supabase backup/PITR procedures, and a tested client-owned recovery path before go-live.
