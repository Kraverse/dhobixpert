# Database security and RLS evidence

The migration keeps payment status separate from order status, adds explicit `payment_method`, keeps Online/UPI rejected in the database function, adds support/announcement RLS, and grants only the needed authenticated operations. Browser code never receives a service-role client. The live migration remains unapplied while the discovered Supabase project is inactive, and the UI reports unavailable schema honestly.

Evidence: `supabase/migrations/20261204150000_admin_dashboard_foundation.sql`, `lib/engagement/server.ts`.

Sources: https://raw.githubusercontent.com/supabase/agent-skills/main/skills/supabase-postgres-best-practices/references/security-rls-basics.md and https://supabase.com/docs/guides/database/postgres/row-level-security
