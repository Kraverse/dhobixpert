# Booking Minimum-Subtotal Removal — QA Record

## Scope

The booking minimum-subtotal restriction has been removed. An otherwise valid booking can now proceed regardless of its server-calculated subtotal; no subtotal threshold remains. The change leaves server-authoritative item pricing, delivery-fee calculation, address ownership, active service-area validation, future slot/capacity checks, item validation, authentication, RLS, order snapshots, pending payment state, and status-history creation unchanged.

| Layer | Change | Preserved behavior |
|---|---|---|
| Server quote calculation | Removed the `minimum_order` fetch and subtotal comparison from `calculateOrderQuote`. | Prices, quantities, services, address ownership, serviceability, future slots, and delivery fee remain server-validated. |
| Database order function | Replaced `create_order_from_quote` without its `v_subtotal < v_area.minimum_order` rejection. | The service-role gate, item-count and quantity limits, address/service-area checks, slot locking/capacity checks, current-price lookup, immutable snapshots, slot counts, payment separation, and initial status record remain. |
| Fresh environments | Removed the historical subtotal guard from the Phase 5 lifecycle migration. | New environments provision the same current policy without requiring a later corrective migration. |
| Existing production database | Applied `remove_booking_minimum_subtotal`, then the guarded `restore_pin_coverage_after_subtotal_removal` correction. | Existing orders, service-area rows, optional `minimum_order` values, and the approved PIN-based service-area rule were not modified. |
| Frontend messaging | No static minimum-subtotal message existed; the former server error can no longer be returned by the active booking function. | Booking review, final server-authoritative total, service-area, scheduling, authentication, and payment-pending messaging remain unchanged. |

## Validation

| Check | Result | Evidence |
|---|---|---|
| Focused removal coverage | Passed | `server/booking-minimum-subtotal-removal.test.ts`: **3/3 tests passed**. It verifies no quote-path check, no fresh/existing SQL guard, and preserved server-only/booking-input protection. |
| Targeted live integration coverage | Updated | The Phase 5 lifecycle fixture now creates a ₹1.25 subtotal against a retained ₹999 service-area configuration and expects successful order creation. It will execute when the local protected runtime uses active Supabase keys. |
| Live database migration | Passed | Supabase applied both migrations successfully. Final read-only inspection returned `subtotal_guard_position: 0`, `pin_coverage_position: 1376`, `city_coverage_position: 0`, and retained the server authorization and slot-availability guards. |
| TypeScript | Passed | `pnpm check` completed successfully. |
| Lint | Passed with maintenance notice | `pnpm lint` completed successfully; only the existing `baseline-browser-mapping` data-age notice was emitted. |
| Complete suite | Environment-blocked, no new policy failure | `pnpm test`: **12 passing files, 1 skipped file, 7 failed integration files**; **34 passed tests, 1 skipped test, 7 failed tests**. The same seven failures begin with disabled legacy Supabase keys before their booking assertions run. |
| Production build | Passed | `NODE_OPTIONS=--max-old-space-size=768 pnpm build` compiled, type-checked, and generated all 25 local routes. |

The existing local protected-runtime key synchronization remains the sole blocker for executing the updated end-to-end booking fixture locally. No key, RLS policy, security control, or authorization behavior was changed to make that suite appear to pass.

## Production release

The approved removal was released through [`0ab6452`](https://github.com/Kraverse/dhobyexpert/commit/0ab645284bf5427e3560059b7d5da8d089b507d5), **Remove booking minimum subtotal restriction**. Vercel deployment `dpl_HYW4zJbmjMu9xmZe6vYS657cKmxU` completed as **Ready** at `https://dhobyexpert-b8nt4f0ko-kk1dgca-5078s-projects.vercel.app`.

The stable `https://dhobyexpert.vercel.app/book` route was browser-verified after release. It preserved the existing sign-in boundary, booking summary, and active-catalogue pricing messaging; it contained no minimum-subtotal restriction message. The deployed database function had already been read-only verified with no subtotal guard, the preserved PIN-only coverage predicate, and retained server/slot guards.

The accompanying QA/checklist record was committed as [`7e8d751`](https://github.com/Kraverse/dhobyexpert/commit/7e8d7510fa6212fbf0fb197f004dd68408e71310), then clarified to state the exact no-threshold policy in [`1abef24`](https://github.com/Kraverse/dhobyexpert/commit/1abef24ffaf102209df3638e094fe8a7d36ec7cc). Both documentation-only revisions reached Vercel **Ready**; the latest deployment is `dpl_Cbzy7z7agLoRAUCXo7bC4jvaWXrB`.
