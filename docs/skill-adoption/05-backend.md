# Backend integration evidence

Every new admin route calls `requireAdminApiUser()` before privileged access. Search, filters, pagination, rate, announcement, support, and status payloads are validated with shared Zod schemas. Status changes use the existing `transition_order_status` RPC rather than direct mutation; booking still passes payment method into the server-authoritative order function. Evidence: `app/api/admin/*`, `lib/admin/validation.ts`, `app/api/orders/route.ts`.

Sources: https://raw.githubusercontent.com/supabase/agent-skills/main/skills/supabase/SKILL.md and https://supabase.com/docs/guides/auth/server-side/nextjs
