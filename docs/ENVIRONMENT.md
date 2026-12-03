# Environment variables

Configure values in the host secret manager or an untracked local `.env.local`. Never commit real credentials.

| Variable | Browser-visible | Purpose |
|---|---:|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase publishable/anon key; RLS remains mandatory |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Privileged server-side operations only |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical origin; production should be `https://dhobixpert.com` |
| `BUILT_IN_FORGE_API_URL` | No | Managed asset service base URL, if used |
| `BUILT_IN_FORGE_API_KEY` | No | Managed asset service credential, if used |
| `RAZORPAY_KEY_ID` | No | Deferred; do not configure until payment integration is approved |
| `RAZORPAY_KEY_SECRET` | No | Deferred server-side payment secret |
| `RAZORPAY_WEBHOOK_SECRET` | No | Deferred webhook verification secret |

## Local development

```bash
corepack enable
pnpm install
pnpm dev
```

The marketing asset route has known public-image fallbacks for local development. Supabase-backed sign-in, booking and admin workflows require a dedicated Supabase project and test credentials.

Never print secrets in logs, screenshots, issues or CI output. Rotate any credential that was ever committed or exposed.
