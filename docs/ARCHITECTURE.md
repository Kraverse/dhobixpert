# Architecture

## Runtime
Next.js App Router (16.3.2 in the inspected lockfile), React 19, TypeScript, Tailwind CSS, Radix UI, Framer Motion and optional Three.js presentation components. A preserved marketing application is mounted through a catch-all App Router page and uses Wouter for some client-side routes; authenticated and data-backed areas use App Router pages and route handlers. This dual-routing bridge is migration-era complexity and must not be removed without route regression tests.

## Backend and data
Supabase provides authentication and PostgreSQL. Schema changes are versioned under supabase/migrations. RLS protects application tables. Server routes use authenticated clients for customer-scoped work and a server-only admin client for privileged operations. Booking prices are calculated server-side and order-item snapshots preserve the price used at booking. Payment status is separate from order status; Razorpay is documented as inactive.

## Main locations
- app/: App Router pages, API handlers and shared UI
- client/: preserved public marketing application and assets
- lib/: validation, Supabase clients, auth and shared helpers
- server/: server-side domain logic and tests
- supabase/migrations/: ordered SQL schema, functions, triggers and RLS
- docs/: current engineering documentation and consolidated history

## Trust boundaries
1. Browser input is untrusted; validate on the server and derive authoritative values there.
2. Supabase RLS is the database boundary for customer-owned data.
3. Service-role credentials must remain server-only.
4. Admin actions require server-side role checks; hiding UI controls is not authorization.
5. Payment state must not be set by browser confirmation; use verified signatures and idempotent server processing.

This is an architectural summary, not proof that every route or live database policy has been tested.