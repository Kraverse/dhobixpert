# Testing guide

## Local commands

```bash
pnpm install
pnpm check
pnpm lint
pnpm test
pnpm build
```

- `pnpm check`: TypeScript type-checking.
- `pnpm lint`: ESLint.
- `pnpm test`: Vitest test suite.
- `pnpm build`: production Next.js build.

## Integration tests

Some tests require Supabase configuration and a disposable test project/database. Use dedicated test credentials, never production customer data. The historical QA records repeatedly reported integration failures when the local runtime used disabled/legacy Supabase keys. A skipped or environment-blocked test is not a passing test.

Do not set fake production secrets to make integration tests appear green. Keep unit/static tests separate from live Supabase tests and report both results.

## CI

The repository hardening workflow installs dependencies, refreshes the supported Next.js/React lockfile versions, runs the production dependency audit, then runs type-check, lint, tests and production build. CI results on the pull request are the current verification record.

## Historical results

The consolidated history in [HISTORY.md](HISTORY.md) records dated QA outcomes. Those results were produced in August 2026 against earlier code/dependencies and must not be presented as current test results.
