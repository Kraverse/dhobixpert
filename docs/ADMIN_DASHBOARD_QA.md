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
| Supabase project restore | Project `rkmeetagifpbqhbjtaft` reached `ACTIVE_HEALTHY` on 2026-12-07 |
| Ordered migration chain | Core auth/catalog, order lifecycle, engagement, policy/index hardening, subtotal/PIN updates, cancellation, and admin foundation objects are present in the active database |
| Live schema inspection | Confirmed `profiles`, `orders.payment_method`, order items/history, `business_settings`, `service_areas`, support tickets/messages, and announcements |
| Live RLS inspection | Confirmed customer-own order/item/history policies, profile self/admin policies, support customer/admin boundaries, and announcement public/admin policies |
| Live migration ledger | Supabase migration ledger contains the prior chronological chain plus the successful current-session hardening/function/admin entries; duplicate-object retries were not reapplied destructively |

## Live integration status

The active database now has the schema required for real testing. The server-side creation boundary is COD-only: Online and UPI raise `Online and UPI payments are not active yet`; COD creates orders with `payment_status` remaining `pending`, while order lifecycle remains a separate enum/state machine. The final creation function retains PIN-based service-area validation, slot capacity/order, price lookup, immutable item snapshots, and status-history creation. The customer cancellation function remains limited to the authenticated owner of a pending order.

A complete authenticated live booking and browser workflow still requires a real authenticated customer session and provisioned active catalog/service-area/slot records. No fake customer, payment, or order records were created to manufacture a pass. The next live gate is to run COD creation, Online/UPI rejection, customer isolation, admin authorization, status transition, support, announcements, and authenticated preview workflows against those real records.

## Existing blockers and limitations

The earlier migration attempt encountered a transient Supabase restore state and partial duplicate-object retries. The database was rechecked after recovery and the required tables, columns, functions, policies, and indexes were confirmed present. The migration ledger includes the repository's pre-existing chronological migrations and successful current-session entries; no destructive reset or force operation was used.

The seven full-suite failures are not dashboard regressions: six are blocked by the sandbox's Supabase DNS/fetch/legacy-secret environment and one is a stale `allowedDevOrigins` expectation. They remain separately documented and must be rerun after local protected runtime keys are synchronized. The focused admin validation test passes.

The current working tree did not show a diff for `next-env.d.ts`; it was not staged or committed by this work. `main` remains untouched, and the active branch is `feature/admin-dashboard-remake`.

## Rollback

The implementation is isolated on `feature/admin-dashboard-remake`. Revert the phase commit or restore the saved WebDev checkpoint before any merge. `main` is untouched. Database changes are additive/hardening migrations; do not merge or deploy until the authenticated live booking/admin gates pass and the remaining test-environment failures are resolved or explicitly accepted.
