# Security status

**Last source review:** 3 December 2026  
**Scope:** repository source review and targeted fixes on the hardening branch. This is not a penetration test, a live Supabase audit or a guarantee that the deployed site has no vulnerabilities.

## Changes prepared on this branch

These changes are not production fixes until the branch passes CI, is merged and the deployment/database migration is applied:

- Public contact form: bound request-body size and restricted INSERT privileges to the intended message columns.
- Order cancellation: added an atomic database trigger to release pickup and delivery slot capacity when an order transitions to cancelled.
- Sign-out: use the configured canonical site origin rather than trusting the request Origin header.
- Auth return path: validate the resolved URL origin before redirecting.
- Asset proxy: allow only exact known asset filenames rather than a loose prefix.

## Risks requiring verification or external configuration

| Priority | Item | Required action |
|---|---|---|
| Critical | Dependency versions in the existing lockfile may be behind current security fixes. | CI updates Next.js/React within the supported release line, runs the dependency audit and commits the lockfile. Review the exact resolved versions and audit output. |
| High | Public contact endpoint has no persistent application-level rate limiter. | Configure Vercel Firewall/rate limiting or implement a shared persistent limiter before exposing the form to abuse. Do not use in-memory limits on serverless instances. |
| High | Production Supabase Auth leaked-password protection was reported disabled in the August 2026 handover. | Verify and enable it in the correct Supabase Auth project. |
| Medium | CSP includes `unsafe-inline`, `unsafe-eval`, and broad HTTPS sources. | Move to nonce/hash-based script policy and narrow source lists only after testing Next.js, Spline and all required assets. |
| Medium | Session proxy allows requests through when public Supabase configuration is missing. | Confirm every protected page/API independently fails closed; test missing-config behavior. |
| Medium | Asset presigned URL host is supplied by the upstream asset service. | Verify the upstream provider contract and restrict redirect hosts if the provider has a stable documented host allow-list. |
| Operational | Vercel firewall, backups/PITR, alerting, environment variables and Supabase Auth redirect allow-list are account-level settings. | Verify them in the live provider dashboards; source code cannot prove these settings. |
| Repository governance | The inspected branches were unprotected; no branch-protection update endpoint was available in this session. | Protect `main`, require PR review and passing checks, block force-push/deletion, and enable secret/dependency scanning where available. |
| Migration rollout | The two new SQL migrations are committed but not applied. The connected Supabase account did not expose the app's historical project; no database was changed. | Reconnect the correct project, apply both migrations in order, then verify grants and slot counters before claiming the fixes are live. |
| CI verification | The workflow is new and no GitHub Actions run was returned yet. | Merge only after preview/build checks are available; run audit, type-check, lint, tests and build before production release. |

## Existing positive controls to preserve

- Supabase admin client imports `server-only`.
- Customer data access uses Supabase RLS and server-side identity checks.
- Booking prices are calculated server-side and order items preserve price snapshots.
- Order creation locks and validates booking slots in SQL.
- Review publication is moderated; payment state is separate from order state.
- Baseline browser security headers are configured in `next.config.ts`.

## Safe verification

1. Run `pnpm audit --prod` and inspect all advisories, not just the highest severity.
2. Run the complete CI workflow and resolve all failures.
3. Apply migrations to a disposable/local Supabase database first; run RLS and booking regression tests.
4. Verify Vercel and Supabase configuration without printing secrets.
5. Use passive production checks and an explicitly authorized, non-destructive test plan. Never probe real customer accounts or create/delete production orders without a controlled fixture and authorization.

**Do not claim “zero vulnerabilities”.** Report findings by severity, evidence, exploitability, fix and residual risk. Historical August 2026 audit claims are historical only.
