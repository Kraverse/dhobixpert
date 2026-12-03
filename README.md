# DhobiXpert

Doorstep laundry, dry-cleaning and garment-care platform.

## Project

- **App:** Next.js App Router with a preserved Wouter-based marketing experience
- **Stack:** Next.js, React, TypeScript, Tailwind CSS, Supabase Auth/PostgreSQL/RLS, Vitest
- **Canonical URL in code:** https://dhobixpert.com
- **Repository:** https://github.com/Kraverse/dhobixpert

## Features

- Public service catalogue and service-area discovery
- Customer authentication, profiles and saved addresses
- Server-validated booking, pricing and pickup/delivery capacity
- Order history, tracking and status notifications
- Customer reviews with administrator moderation
- Role-protected administrator operations
- Payment state separation; Razorpay is not implemented/active

## Quick start

Requirements: Node.js 20.9+ and pnpm 10.

```bash
corepack enable
pnpm install
pnpm dev
```

Open http://localhost:3000. Create an untracked `.env.local` manually using the variable names in [Environment](docs/ENVIRONMENT.md) when testing Supabase-backed features. Never commit real environment files or secrets.

## Quality checks

```bash
pnpm check
pnpm lint
pnpm test
pnpm build
```

## Documentation

- [Project overview](docs/PROJECT_OVERVIEW.md)
- [Security posture and open actions](docs/SECURITY.md)
- [Testing guide and historical limitations](docs/TESTING.md)
- [Deployment and launch checklist](docs/DEPLOYMENT.md)
- [Environment variables](docs/ENVIRONMENT.md)
- [Development history](docs/HISTORY.md)
- [Archived handover, roadmap, cost and catalogue documents](docs/archive/)

## Important

Historical QA documents record checks performed at the time; they are not proof of the current production state. See the current security and testing documents before deploying. No source audit can guarantee zero vulnerabilities.
