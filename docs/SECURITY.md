# Security Review

**Review date:** 3 December 2026  
**Scope:** Read-only review of selected source files, dependency manifests/lockfile and earlier audit records. No live penetration test or production database assessment was performed for this document.

## Assessment
The project has useful foundations: Supabase RLS, server-side role checks, a server-only admin client, server-derived booking prices, order snapshots and baseline browser security headers. The inspected source and dependency versions contain unresolved risks. Do not describe the site as vulnerability-free.

## Priority findings

### Framework dependencies — urgent
The inspected lockfile pins Next.js 16.3.2 and React/React DOM 19.2.1. Advisory research during this review identified patched releases newer than these versions, including Next.js fixes in 16.4.5 and later React Server Components 19.2.x releases. An actual CI `pnpm audit --prod` on this maintenance branch reported 27 advisories: 2 low, 12 moderate, 8 high and 5 critical. The output includes Next.js 16.3.2 (multiple critical RCE and high SSRF/DoS advisories), sharp 0.35.3 (high), browserslist 4.26.3 (high), source-map-js 1.2.1 (high) and Zod 4.1.12 (high). Recommended patched floors from the audit output include Next.js 16.4.6, sharp 0.35.5, browserslist 4.28.7, source-map-js 1.2.2 and Zod 4.6.6. Update Next.js/eslint-config-next together, regenerate the pnpm lockfile, then run tests and a production build. Do not merge or deploy until the refreshed audit is clean or every remaining advisory is documented and accepted. Avoid blind force overrides.

### Contact form privileges — high
The contact-message migration grants table-level INSERT to anon and authenticated roles. Its RLS policy checks user_id ownership but does not restrict inserted columns. Callers may be able to set workflow metadata such as status, read_at or resolved_at. Replace table-wide INSERT with column-level grants for only user_id, name, phone, email, topic and message (or use a tightly mapped server-only insert); add tests proving metadata fields cannot be supplied. Add persistent abuse controls and request-size limits.

### Cancellation capacity — high
The customer cancellation function marks an order cancelled but the inspected function does not decrement associated pickup/delivery slot reservation counters. Confirm whether another trigger handles release. If not, implement atomic concurrency-safe release and tests for customer/admin cancellation.

### Redirect and proxy validation — medium
Test safeNextPath() in AuthPanel against encoded backslashes, URL normalization and protocol-relative inputs. Review signout redirect origin derivation because it partly trusts the request Origin header; use configured canonical origin or strict allowlist. Test the asset proxy against encoded traversal, unexpected segments, upstream redirects and non-HTTPS destinations.

### Content Security Policy — medium
next.config.ts permits unsafe-inline and unsafe-eval in script-src and broad HTTPS sources for images, styles and frames. This weakens CSP as an XSS mitigation. Move toward nonce/hash-based scripts and narrow allowlists after validating Next.js and third-party runtime requirements.

### Additional hardening
- Set Cache-Control: private, no-store on authenticated responses containing personal/order data where appropriate.
- Verify every protected API fails closed when Supabase configuration is missing.
- Add persistent rate limiting/bot controls for public and auth endpoints; avoid in-memory counters on serverless.
- Reconcile canonical domain across Next metadata, Vercel, Supabase Auth redirects, robots and sitemap. Owner-supplied live domain: https://dhobixpert.com. Older reports refer to legacy domains.
- Enable Supabase leaked-password protection and review backup/PITR, alerts and account ownership.

## Positive controls observed
- Supabase admin client is marked server-only.
- Contact input is trimmed and length-limited in the route handler.
- Booking uses server-side pricing/validation patterns.
- RLS and role-aware server helpers are present.
- Baseline headers include nosniff, frame denial, referrer and permissions policies.

## Verification status
CI has now run on the maintenance PR: frozen install, TypeScript check, ESLint, credential-free unit tests and production build passed. The credentialed Supabase integration suites were excluded because this repository has no isolated Supabase test secrets; a separate full test attempt recorded 7 failures caused by missing credentials (70 tests passed, 1 skipped). The production dependency audit failed with 27 advisories (2 low, 12 moderate, 8 high, 5 critical). GitHub CodeQL upload is unavailable because code scanning is not enabled for this private repository's current plan. Vercel preview deployments are blocked by the daily deployment quota. No authenticated dynamic scan, production configuration audit or live browser verification has been completed. Do not merge or deploy until the dependency findings and remaining checks are resolved.