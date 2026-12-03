# Project overview

**DhobiXpert** is a doorstep laundry and garment-care application. The source tree combines a Next.js App Router application with a preserved Wouter-based marketing experience mounted through a compatibility bridge.

## Main capabilities

- Public marketing pages, catalogue and service-area check
- Supabase email/password authentication and session handling
- Customer profiles, addresses, bookings and order history
- Server-side price calculation, service-area validation and slot-capacity locking
- Order lifecycle, tracking, status history and private notifications
- Customer reviews and administrator moderation
- Role-protected owner/admin operations; delivery route is currently a limited placeholder, not a complete delivery workflow

## Architecture and trust boundaries

- **Browser:** public UI and Supabase publishable/anon client. Never trust browser-supplied prices, roles, order status or ownership.
- **Next.js server:** API route handlers validate inputs and enforce user/role checks. Sensitive customer reads must be private and uncached.
- **Supabase:** PostgreSQL is the source of truth. RLS protects customer-owned rows; SQL functions enforce atomic booking and lifecycle operations.
- **Privileged access:** `lib/supabase/admin.ts` is marked `server-only`. The service-role key must never enter client bundles or source control.
- **Migrations:** `supabase/migrations/` is an ordered, append-only history. Add corrective migrations; do not rewrite migrations already applied to a shared database.

## Core directories

| Path | Responsibility |
|---|---|
| `app/` | Next.js pages, API handlers and shared UI |
| `lib/` | Auth, Supabase clients, site configuration and utilities |
| `server/` | Vitest regression and integration tests |
| `supabase/migrations/` | PostgreSQL schema, RLS and functions |
| `public/` | Static assets |
| `docs/` | Maintained project documentation |

## Product boundaries

- Payment is deliberately inactive; Razorpay checkout, webhook verification and reconciliation are not implemented.
- SMS/WhatsApp delivery-provider integration is not present.
- Verify the delivery portal scope before describing it as a completed operational workflow.
- The canonical URL in `lib/site.ts` defaults to `https://dhobixpert.com`. Hosting, DNS, Supabase Auth redirects and analytics must be checked against the actual production project.
