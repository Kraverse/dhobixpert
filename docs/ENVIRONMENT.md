# DhobyExpert Environment Contract

Set these values in the hosting provider’s secret manager before enabling the corresponding production feature. Values must never be committed to the repository or exposed in browser bundles unless marked `NEXT_PUBLIC_`.

| Variable | Browser-visible | Purpose | Required phase |
|---|---:|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL | Database and authentication |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase browser client key; protected by RLS | Database and authentication |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Privileged server-only operations | Admin jobs and verified webhooks |
| `RAZORPAY_KEY_ID` | No | Server-side Razorpay order creation identifier | Deferred until Razorpay activation |
| `RAZORPAY_KEY_SECRET` | No | Razorpay API secret | Deferred until Razorpay activation |
| `RAZORPAY_WEBHOOK_SECRET` | No | Razorpay webhook verification secret | Deferred until Razorpay activation |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical public deployment origin | SEO and callback URLs |

`.env.example` at the repository root is the template for these values; copy it to `.env.local` for local runs.

## Supabase CLI Variables

These are used by the migration workflow (`pnpm db:*`) from a maintainer’s shell only. They are never read by the application and must not be configured in Vercel.

| Variable | Purpose |
|---|---|
| `SUPABASE_ACCESS_TOKEN` | Personal access token for the Supabase CLI |
| `SUPABASE_PROJECT_REF` | Target project reference used by `pnpm db:link` |
| `SUPABASE_DB_PASSWORD` | Database password required by `supabase db push` |

## Secret Handling

The repository’s `.gitignore` excludes all `.env*` files except the committed `.env.example` template. Configure the values only through the project or host secret manager. Keep the Supabase service role and all Razorpay secrets server-only. The Phase 6 address map aid uses the platform-managed map capability and does **not** require a Google Maps browser key.

## Current Foundation Behavior

The Supabase client, server client, and session-refresh proxy are included but return safe configuration errors until their public Supabase values are supplied. Razorpay remains deliberately inactive: no provider order, checkout, signature, webhook, payment-success state, or mock payment confirmation is present.

## Local VS Code Run

Run `pnpm install` followed by `pnpm dev`, then open `http://localhost:3000`. The approved marketing images do not require `BUILT_IN_FORGE_API_URL` or `BUILT_IN_FORGE_API_KEY` locally: their project storage route redirects to a portable public fallback when those managed-runtime variables are absent. Configure the Supabase values above in an uncommitted `.env.local` only when testing sign-in, booking, or other data-backed flows.
