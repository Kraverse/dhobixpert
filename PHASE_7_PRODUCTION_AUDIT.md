# Phase 7 Production-Readiness Audit

**Audit status:** In progress as of 25 August 2026. This record distinguishes verified implementation facts from prerequisites that remain under client control.

## Current deployment state

| Area | Verified state | Production risk or dependency |
|---|---|---|
| Application build | The Next.js production build and previous full test suite passed in Phase 6. | Phase 7 must re-run validation after any hardening changes. |
| GitHub | The repository is connected at `github.com/Kraverse/dhobyexpert` and Phase 6 was pushed. | The Vercel project must be connected to the intended client-owned GitHub account/repository and production branch. |
| Vercel | The configured Vercel integration is currently disabled. | No Vercel project, production environment configuration, or domain binding has been verified in this task. |
| Domain | Direct checks of `https://dhobyexpert.in` and `https://www.dhobyexpert.in` returned DNS resolution failures. | The domain is not presently reachable from this audit environment; client DNS, Vercel domain attachment, HTTPS issuance, and www strategy are outstanding. |
| Canonical origin | The app currently falls back to `https://dhobyexpert.example` for its sitemap when `NEXT_PUBLIC_SITE_URL` is absent. | A client-controlled `NEXT_PUBLIC_SITE_URL=https://dhobyexpert.in` must be configured in the production host before release. |

## Supabase production baseline

The Supabase migration ledger contains the Phase C authentication/RLS migrations, Phase 4 catalog-policy migration, Phase 5 order lifecycle and hardening migrations, and Phase 6 engagement and review-access hardening migrations. All current public application tables report RLS enabled. The database security advisor returned **no findings** in this audit.

The inspected non-customer record counts show no customer profiles, orders, reviews, notifications, operational alerts, or time slots. One catalog category, service, price, business-setting record, and service-area record remain. Their values must be reviewed and deliberately published or replaced by the client before accepting real bookings; no test account or Phase 6 fixture remains.

## Security and architecture findings

| Finding | Status | Required response |
|---|---|---|
| Server-only service role use, customer RLS, role checks, order snapshots, and payment-state separation | Verified in Phases C–6 and prior integration tests. | Preserve and re-test after production hardening. |
| Secret scan | No common live/test credential or JWT patterns were found in tracked source files. | Recheck after every deployment-related change; configure host secrets only through the host secret manager. |
| Security headers | Current `next.config.ts` has no explicit security headers. | Add appropriate baseline headers without breaking Supabase authentication or approved UI behavior. |
| Public SEO metadata | Global metadata is minimal; canonical, rich OG/Twitter metadata, structured data, and complete sitemap coverage are absent. | Add production-safe metadata with a domain configuration guard. |
| Public crawler HTML | The Next catch-all is a client-only bridge that returns a blank loading shell in raw HTML until Wouter hydrates. | Add a branded public fallback and crawler-safe metadata; full server rendering of the preserved Wouter pages is a larger architectural follow-up, not a prerequisite for preserving the approved client experience. |
| Private-page indexing | Account, admin, delivery, and auth pages need explicit route-level `noindex` metadata. | Add private-route metadata and robots exclusions without exposing customer or order data. |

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
