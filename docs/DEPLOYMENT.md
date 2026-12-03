# Deployment and launch checklist

## Current source configuration

- Canonical origin fallback: `https://dhobixpert.com` in `lib/site.ts`.
- Framework: Next.js App Router.
- Package manager: pnpm.
- Build command: `pnpm build`.
- Start command: `pnpm start`.

The owner supplied https://dhobixpert.com as the live website. The current Vercel connector could not inspect the projects. GitHub's PR integration reported three preview projects with legacy DhobyExpert names; confirm which one owns production before removing or changing any project. The live site's availability, deployment SHA and response headers remain unverified—not confirmed failures.

## Required environment

See [ENVIRONMENT.md](ENVIRONMENT.md). Add values only in the hosting provider's environment-variable manager. Never commit `.env.local`, service-role keys or payment secrets.

## Before release

1. Confirm Vercel project ownership and that the production project deploys this repository and intended branch.
2. Confirm `NEXT_PUBLIC_SITE_URL=https://dhobixpert.com` in production.
3. Confirm DNS, HTTPS, apex/www canonical redirects and domain ownership.
4. Configure Supabase Auth Site URL and a minimal redirect allow-list for the canonical domain.
5. Verify RLS, migration ledger, admin role, active catalogue, service area, slot schedule and backup/PITR settings in the intended Supabase project.
6. Configure persistent abuse protection, deployment/runtime alerts and rollback ownership.
7. Run the production smoke checklist using isolated owner-controlled test accounts and fixtures.
8. Confirm payment remains disabled until Razorpay is separately implemented and verified.

## Historical documents

The archived August 2026 handover contains prior setup assumptions and references the former `dhobyexpert.in` domain. It is retained as history only; this file and current `lib/site.ts` take precedence.
