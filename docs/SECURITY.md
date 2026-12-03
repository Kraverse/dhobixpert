# Security Review

**Review date:** 3 December 2026  
**Scope:** Read-only review of selected source files, dependency manifests/lockfile and earlier audit records. No live penetration test or production database assessment was performed for this document.

## Assessment
The project has useful foundations: Supabase RLS, server-side role checks, a server-only admin client, server-derived booking prices, order snapshots and baseline browser security headers. The inspected source and dependency versions contain unresolved risks. Do not describe the site as vulnerability-free.

## Priority findings

### Framework dependencies — urgent
The inspected lockfile pins Next.js 16.3.2 and React/React DOM 19.2.1. Advisory research during this review identified patched releases newer than these versions, including Next.js fixes in 16.4.5 and later React Server Components 19.2.x releases. Confirm the exact bundled RSC package versions, update Next.js/React/eslint-config-next together, regenerate the pnpm lockfile, then run tests and a production build. Avoid blind force overrides.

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
No current vulnerability scan, authenticated dynamic scan, production configuration audit or complete test run was executed during this documentation-only change. Findings are source-review leads requiring validation and remediation. Record each fix with a regression test and deployment verification.