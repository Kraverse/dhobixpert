# DhobiXpert

Laundry-care booking and operations platform with public marketing pages, customer accounts, service catalogue, bookings, order tracking and protected administration.

Live: https://dhobixpert.com  
Repository: https://github.com/Kraverse/dhobixpert

## Stack
Next.js App Router, React, TypeScript, Tailwind CSS, Radix UI, Framer Motion, Three.js, Supabase Auth/PostgreSQL/RLS, Zod, Vitest, Testing Library, ESLint, pnpm and Vercel.

## Local development
Requires Node.js 22.13.0 or newer and pnpm 10.x. For data-backed flows, use a dedicated Supabase project.

    pnpm install --frozen-lockfile
    pnpm dev

Set local Supabase values in an untracked .env.local file. See ENVIRONMENT.md. Never commit secrets or service-role credentials.

## Checks

    pnpm check
    pnpm lint
    pnpm test
    pnpm build

Some integration tests require valid credentials and a dedicated test database. Never run destructive tests against production.

## Documentation
- docs/README.md — documentation index
- docs/ARCHITECTURE.md — architecture and trust boundaries
- docs/SECURITY.md — source-reviewed risks and open findings
- docs/TESTING.md — test commands and verification status
- docs/DEPLOYMENT.md — current domain and release checklist
- docs/PROJECT_HISTORY.md — consolidated original QA/audit records
- PRODUCTION_HANDOVER.md — detailed historical handover
- ENVIRONMENT.md — environment-variable contract
- CATALOGUE_DRAFT_PROPOSAL.md — provisional tariff record
- OPERATING_COST_ESTIMATE.md — historical cost estimate
- ideas.md — design exploration

Security status: this project has not been proven vulnerability-free. Review docs/SECURITY.md before release.