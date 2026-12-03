# Testing and Verification

## Local commands

    pnpm install --frozen-lockfile
    pnpm check
    pnpm lint
    pnpm test
    pnpm build

Use a dedicated non-production Supabase project for integration tests. Supply test credentials only through local environment variables or CI secrets. Never weaken RLS or use production customer data to make tests pass.

## Automated CI
The repository now defines a GitHub Actions workflow for Node.js 22.13+, frozen-lockfile installation, typecheck, lint, credential-free unit tests, production build and a high-severity production dependency audit. Live Supabase integration tests are intentionally excluded from CI until isolated Supabase test-project credentials are configured as repository secrets; they are not silently reported as passing. CI results are authoritative only after the workflow completes on the exact commit. The CodeQL upload workflow was removed because GitHub reports code scanning is not enabled for this private repository's current plan; this does not mean the code has been scanned clean.

## Current status
The commands above have not yet been executed successfully against this maintenance branch. Historical records are not current results.

The August 2026 Phase 7 QA record reported successful TypeScript, lint, production build and selected browser checks. It also recorded successful focused tests and a public-signup smoke test after provider cooldown. Later repository reports record 6–7 integration-test failures caused by disabled/legacy local Supabase keys. These historical results do not prove the current commit or live deployment passes. See PROJECT_HISTORY.md for original records.

## Release gate
1. Install from the committed lockfile.
2. Run typecheck, lint, deterministic tests and production build.
3. Run DB integration tests against an isolated Supabase project with current migrations.
4. Test RLS as anonymous, customer, admin and delivery roles, including cross-user denial.
5. Run desktop/mobile browser tests for public routes, auth, booking, cancellation, tracking and admin workflows.
6. Run dependency, secret, static-analysis and dynamic scans; triage findings.
7. Verify deployed commit, domain, headers, auth redirects and rollback path.

Never claim a check passed unless its command, commit SHA, environment and result are recorded.