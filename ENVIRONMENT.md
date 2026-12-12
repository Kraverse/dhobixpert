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
| `GROQ_API_KEY` | No | Server-only API key for the optional customer help assistant | Customer assistant |
| `GROQ_MODEL` | No | Optional Groq chat model override; defaults to `llama-3.1-8b-instant` | Customer assistant |

## Secret Handling

The repository’s `.gitignore` excludes all `.env*` files. Configure the values only through the project or host secret manager. Keep the Supabase service role and all Razorpay secrets server-only. The Phase 6 address map aid uses the platform-managed map capability and does **not** require a Google Maps browser key.

## Current Foundation Behavior

The Supabase client, server client, and session-refresh proxy are included but return safe configuration errors until their public Supabase values are supplied. Razorpay remains deliberately inactive: no provider order, checkout, signature, webhook, payment-success state, or mock payment confirmation is present.

## Local VS Code Run

Run `pnpm install` followed by `pnpm dev`, then open `http://localhost:3000`. The approved marketing images do not require `BUILT_IN_FORGE_API_URL` or `BUILT_IN_FORGE_API_KEY` locally: their project storage route redirects to a portable public fallback when those managed-runtime variables are absent. Configure the Supabase values above in an uncommitted `.env.local` only when testing sign-in, booking, or other data-backed flows.


## Customer Assistant and Announcements

The homepage assistant calls the server-only `/api/assistant` route. Configure `GROQ_API_KEY` in the hosting provider's secret manager; never use a `NEXT_PUBLIC_` prefix for this key. The assistant provides general service guidance only and cannot create bookings, change order state, or confirm payments.

Customer announcements require the migration `supabase/migrations/20261212120000_announcements.sql`. Apply it through the project's reviewed Supabase migration workflow before creating or publishing announcements in the admin console. Published customer-facing announcements are read through the public endpoint and protected by row-level security.
