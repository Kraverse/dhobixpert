# DhobyExpert Environment Contract

Set these values in the hosting provider’s secret manager before enabling the corresponding production feature. Values must never be committed to the repository or exposed in browser bundles unless marked `NEXT_PUBLIC_`.

| Variable | Browser-visible | Purpose | Required phase |
|---|---:|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL | Database and authentication |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase browser client key; protected by RLS | Database and authentication |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Privileged server-only operations | Admin jobs and verified webhooks |
| `RAZORPAY_KEY_ID` | No | Server-side Razorpay order creation identifier | Payments |
| `RAZORPAY_KEY_SECRET` | No | Razorpay API secret | Payments |
| `RAZORPAY_WEBHOOK_SECRET` | No | Razorpay webhook verification secret | Payments |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Yes | Restricted browser Maps/Places key | Address selection |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical public deployment origin | SEO and callback URLs |

## Secret Handling

The repository’s `.gitignore` excludes all `.env*` files. Configure the values only through the project or host secret manager. Keep the Supabase service role and all Razorpay secrets server-only. The Maps key must be restricted by production domain, API, and quota in Google Cloud.

## Current Foundation Behavior

The Supabase client, server client, and session-refresh middleware are included but return safe configuration errors until their public Supabase values are supplied. The approved generated image assets continue to resolve through a temporary server-only compatibility route; this will be replaced with Supabase Storage URLs in a later approved phase.
