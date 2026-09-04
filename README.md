# DhobyExpert

Next.js (App Router) storefront and operations portal for DhobyExpert, backed by Supabase and deployed on Vercel.

## Project structure

```
src/
  app/                 App Router: pages, layouts and /api route handlers
    _components/       Server/client components used only by App Router routes
  components/          Shared UI (shadcn/ui in components/ui, 3D scenes in components/3d)
  views/               Preserved SPA screens mounted through app/[[...slug]]
  lib/
    supabase/          Browser, server, admin clients and session-refresh proxy logic
    auth/              Session and route-access helpers
    account/  orders/  engagement/    Domain server logic + zod validation
    site.ts  marketing-assets.ts  utils.ts
  config/  contexts/  hooks/         App configuration, providers, hooks
  index.css                          Design tokens, imported by app/globals.css
  proxy.ts                           Next proxy (middleware) entry: refreshes Supabase sessions
public/                Static assets served at the site root
shared/                Constants shared across boundaries
supabase/
  config.toml          Supabase CLI project configuration
  migrations/          Ordered SQL migrations (source of truth for the schema)
tests/                 Vitest suites (unit, route and Supabase integration)
docs/                  Environment contract, production handover, QA and audit records
vercel.json            Vercel build/runtime configuration
```

Import aliases: `@/*` → `src/*`, `@shared/*` → `shared/*`.

## Local development

```bash
pnpm install
cp .env.example .env.local   # fill in the Supabase values
pnpm dev                     # http://localhost:3000
```

| Command | Purpose |
|---|---|
| `pnpm dev` / `pnpm build` / `pnpm start` | Next dev server, production build, production server |
| `pnpm check` | TypeScript, no emit |
| `pnpm lint` | ESLint (`eslint-config-next`) |
| `pnpm test` | Vitest. Supabase integration suites need the Supabase values in the environment |

## Supabase

Environment variables are documented in <docs/ENVIRONMENT.md> and templated in `.env.example`.
`SUPABASE_SERVICE_ROLE_KEY` is server-only and must never be exposed to the browser.

Schema changes are made as migrations and applied with the Supabase CLI:

```bash
export SUPABASE_ACCESS_TOKEN=...   # https://supabase.com/dashboard/account/tokens
export SUPABASE_PROJECT_REF=...    # Project Settings → General
pnpm db:link                       # once per machine
pnpm db:status                     # compare local migrations with the remote ledger
pnpm db:new add_something          # create supabase/migrations/<timestamp>_add_something.sql
pnpm db:push                       # apply pending migrations to the linked project
pnpm db:types                      # regenerate src/lib/supabase/database.types.ts
```

Never edit an applied migration; add a new one. RLS policies live in the migrations and are
mandatory for every table exposed through the anon key.

## Vercel

The project is a standard Next.js deployment: `pnpm install --frozen-lockfile` then `pnpm build`,
declared in `vercel.json`. Set the function region to `bom1` (Mumbai) in Vercel → Settings → Functions
so it sits next to the `ap-south-1` Supabase project.

1. Import `Kraverse/dhobyexpert` into the client-owned Vercel project; `main` is the production branch.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` and
   `NEXT_PUBLIC_SITE_URL` under Settings → Environment Variables, per environment.
3. Add the Supabase Auth redirect URLs for each deployed origin (production, and previews only when
   explicitly authorised).

The full release checklist, DNS, and go-live gates are in <docs/PRODUCTION_HANDOVER.md>.
