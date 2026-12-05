# DhobiXpert admin dashboard remake — implementation QA

## Implemented in this slice

- Explicit customer payment-method selection with COD active and Online/UPI disabled; the order request includes `paymentMethod` and the database function rejects inactive gateway methods.
- Protected admin overview KPIs, recent orders, lifecycle counts, upcoming slots, customer summaries, searchable/filterable/paginated order list, customer-safe order detail, immutable item snapshots, slot references, and status history.
- Admin status changes call the canonical `transition_order_status` RPC and do not directly mutate `orders.status`.
- Responsive dashboard shell with Dashboard, Orders, Processing, Pickup/Delivery, Customers, Services & pricing, Analytics, Payments, Support, Announcements, and Settings sections. Modules do not display fake records.
- Protected APIs for overview, orders, order detail/status, customers and customer detail, catalogue/rates, scheduling, analytics, settings, support tickets/details/messages, and announcements.
- Skill evidence reports in `docs/skill-adoption/01-frontend.md` through `08-performance.md`.

## Verification

| Check | Result |
|---|---|
| `pnpm check` | Passed |
| `pnpm lint` | Passed; baseline-browser-mapping freshness notice only |
| `pnpm build` | Passed; all new admin routes compiled |
| Focused admin validation test | Passed: 3 tests |
| Full `pnpm test` | 37 tests passed; 7 environment/configuration failures remain; 1 live-signup test skipped |
| Desktop screenshot review | `/book`, `/admin` boundary, `/services` captured at 1280×720 |
| Mobile screenshot review | `/book` and `/admin` boundary captured at 375×812 |
| Browser console/server smoke | Preview health showed no TypeScript/LSP/build errors; unauthenticated `/admin` correctly rendered the login boundary |

## Existing blockers and limitations

The discovered Supabase project `rkmeetagifpbqhbjtaft` is `INACTIVE`. The admin foundation migration `supabase/migrations/20261204150000_admin_dashboard_foundation.sql` has **not** been applied. Support tickets, announcements, and explicit `orders.payment_method` are therefore treated honestly as unavailable by dependent endpoints; no UI claims those records are live until the project is active and the migration is applied through the approved workflow.

The seven full-suite failures are not dashboard regressions: six are blocked by the sandbox's Supabase DNS/fetch/legacy-secret environment and one is a stale `allowedDevOrigins` expectation. They remain separately documented and must be rerun after the protected runtime and active Supabase project are available. The focused admin validation test passes.

## Rollback

The implementation is isolated on `feature/admin-dashboard-remake`. Revert the phase commit or restore the saved WebDev checkpoint before any merge. `main` is untouched. Do not apply the migration in production until the Supabase project is active, reviewed, and smoke-tested.
