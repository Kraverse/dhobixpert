# Testing evidence

`pnpm check` passes, `pnpm lint` passes with only the existing baseline-browser-mapping freshness notice and one hook dependency warning, and `pnpm build` passes with all admin routes compiled. `pnpm test` passes 34 tests and reports 7 existing environment/configuration failures: Supabase DNS/fetch failures, a stale allowedDevOrigins expectation, and legacy integration setup failures. No new admin-specific test failures were observed because live admin auth/database testing is blocked by the inactive Supabase project.

Sources: https://playwright.dev/docs/test-intro and https://nextjs.org/docs/app/building-your-application/testing
