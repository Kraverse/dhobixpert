# Stage 1 Vercel Deployment Audit

**Audit date:** 26 August 2026  
**Repository:** `Kraverse/dhobyexpert`  
**Branch:** `main`  
**Audited commit:** `28f9c5ee77bc430bf59c7e75ce4ea919a1a7832a`

## Current Vercel project

| Item | Verified state |
|---|---|
| Project | `dhobyexpert` (`prj_UHFW2qSORAKI1ROq7O0WPvm6tmhK`) |
| Team and plan | `kk1dgca-5078's projects` on Vercel Hobby |
| Git source | `Kraverse/dhobyexpert`, branch `main` |
| Framework | Next.js |
| Public aliases | `https://dhobyexpert-kk1dgca-5078s-projects.vercel.app` and `https://dhobyexpert-git-main-kk1dgca-5078s-projects.vercel.app` |
| Vercel Authentication | Disabled for the requested public client-demo URL |
| Password and IP protection | Disabled |

## Verified build blocker

The latest Vercel production deployment for commit `28f9c5ee77bc430bf59c7e75ce4ea919a1a7832a` failed during `pnpm run build`, not because of an application-code error. The build environment did not contain `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`; server rendering of `/account` therefore stopped with `Supabase public configuration is missing.`

## Required Vercel environment configuration

Set the following values in **Vercel Project Settings → Environment Variables** for both **Production** and **Preview**. Never commit these values to Git.

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server | Existing DhobyExpert Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser and server | Existing publishable/anon Supabase key. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Required for server-authorized booking and operational flows; never expose it with a `NEXT_PUBLIC_` prefix. |
| `NEXT_PUBLIC_SITE_URL` | Browser and server | `https://dhobyexpert-kk1dgca-5078s-projects.vercel.app` for Stage 1, so metadata, canonical URLs, sitemap, and robots output match the demo URL. |

The optional `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is not required for the current prototype because paid Maps functionality remains deferred. The Manus Forge variables are also not required for the Stage 1 image route: every approved marketing asset has a verified public fallback URL.

**Configuration-session status (26 August 2026):** An authenticated Vercel project-management session was confirmed for this project. The project’s environment-variable list was empty when inspected. All four required **Production** values are now persisted: the `NEXT_PUBLIC_*` variables as browser-visible configuration values, and `SUPABASE_SERVICE_ROLE_KEY` separately as a Vercel Secret. The equivalent Preview-scope values are still pending. No secret values are recorded in this document.

**Redeployment status (26 August 2026):** The final **Production** redeployment from the linked `main` source at commit `28f9c5e` completed successfully. Vercel assigned deployment ID `3jEjnee2K1t3eE2yYK18eGLzVSMH`, reported **Ready** after 49 seconds, and associated it with the stable client-demo alias `https://dhobyexpert.vercel.app`.

## Production smoke tests

Browser-level checks against `https://dhobyexpert.vercel.app` confirmed that the public `/`, `/services`, `/book`, `/tracking`, `/auth/login`, and `/admin/login` routes render successfully. The unauthenticated protected routes `/account/orders` and `/admin` redirected to `/auth/login?next=%2Faccount%2Forders` and `/auth/login?next=%2Fadmin`, respectively, preserving account and administrator boundaries. These checks did not sign in, create bookings, alter orders, or modify user data.

Protocol-level checks confirmed HTTP 200 responses for all of those public pages and for the final login redirect from `/account/orders`. The approved deployed marketing-asset compatibility path successfully resolved to its portable public fallback. The homepage also returned the expected CSP, HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and strict referrer-policy headers.

## Stage 1 handover status

| Area | Current state | Handover note |
|---|---|---|
| Public client-demo URL | Ready | Use `https://dhobyexpert.vercel.app`. |
| Deployed source | Ready | Git branch `main`, commit `28f9c5e` (`test: cover rendered navigation states`). |
| Vercel plan | Free tier | Vercel Hobby project; no Pro features were enabled. |
| Production variables | Ready | Production Supabase and site URL configuration is present; the service-role value is stored as a Vercel Secret. |
| Preview variables | Deferred by scope | This handover is Production-only. Configure Preview-scope equivalents before relying on Preview deployments for QA. |
| Supabase authentication redirects | Client follow-up | Add `https://dhobyexpert.vercel.app` to the Supabase Auth Site URL and Redirect URLs while retaining localhost development URLs. |
| Credential hygiene | Completed | Production now uses modern Supabase publishable and secret keys; legacy JWT-based anon and service-role keys were disabled after the successful Production migration. |
| Payments and paid services | Deferred | Razorpay, SMS, WhatsApp, transaction email, paid Maps, premium monitoring, a custom domain, and Stage 2 work remain out of scope. |

> **Stage 1 scope statement:** The deployed URL is a public client demo with the approved application security model intact. It is not a payment-enabled commercial launch, and no payment status was changed or simulated during deployment.

## Repository and production compatibility checks

| Check | Result |
|---|---|
| `pnpm install --frozen-lockfile --ignore-scripts` | Passed. |
| Lockfile and package manager | `pnpm-lock.yaml` is present; package manager is pinned to pnpm 10.4.1. |
| Tracked environment files | None. `.env*` files are ignored. |
| Local production build with configured project secrets | Passed previously with 33 App Router routes. |
| Security headers | CSP allows Supabase connections and HTTPS images; private routes are excluded from robots indexing. |
| Marketing image fallback URLs | All five approved fallback asset URLs returned HTTP 200. |
| Payment boundary | Razorpay and payment confirmation remain disabled and deferred. |

## Supabase and authentication handover

The existing DhobyExpert Supabase project (`rkmeetagifpbqhbjtaft`, ap-south-1) is active and healthy. After Vercel provides the stable deployment URL, add the Stage 1 URL to the Supabase Auth site/redirect configuration while retaining localhost development URLs. Do not weaken RLS, server-side role checks, or customer isolation.

## Remaining client-owned setup

Add `https://dhobyexpert.vercel.app` to the Supabase Auth Site URL and Redirect URLs while retaining localhost development URLs. This is required before relying on registration, password recovery, or other email-driven redirects from the public demo. Preview environments remain intentionally out of scope for this Production-only handover.

**Credential remediation evidence:** The modern-key inventory was reviewed after legacy retirement. The active final server secret is present by name only and remains write-only; the earlier unused transfer-attempt key is absent. No secret value is retained in source control or this audit. The final Production deployment `3jEjnee2K1t3eE2yYK18eGLzVSMH` and post-retirement public `/`, `/auth/login`, and protected `/admin` redirect checks returned the expected results.
