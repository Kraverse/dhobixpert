# DhobyExpert UI/UX Review — Stage 1

## Review scope

The public landing, services, signed-out booking, tracking, authentication, and account journeys were reviewed. Public and mobile pages were observed on the deployed experience. The protected account interface and its newly added Home escape route were assessed from the authenticated account implementation and the previously supplied authenticated view; no customer or operational data was accessed or changed.

The current design is coherent, responsive, and already offers clear public navigation, a prominent booking call to action, a protected booking handoff, a customer-only tracking boundary, and a simple mobile sign-in screen. The recommendations below preserve the approved visual direction, Supabase authorization model, server-authoritative pricing, and deferred-payment boundary.

## Prioritized recommendations

| Priority | Improvement | Customer benefit | Scope and safeguard |
|---|---|---|---|
| 1 | Add a small **serviceability and pickup-area check** before or alongside the first booking action. The public site currently speaks about future service coverage while booking expects a saved address. | Prevents customers from signing in and beginning a booking before discovering that their address cannot be served. | Reuse the existing server-side service-area rules; show an area name only after it is owner-confirmed. |
| 1 | Remove the duplicated **“Pricing at booking”** line visible in every service card, then add concise approved starting-price guidance or a “How pricing works” link once rates are confirmed. | Makes services easier to scan and reduces price uncertainty before booking. | Display only approved commercial rates; keep final totals server-calculated. |
| 1 | Add a short signed-out booking explainer: **“After sign-in, choose services, address, pickup and delivery windows.”** | Clarifies the reason for the secure gate and reduces abandonment at the booking start. | Keep the existing secure sign-in gate and `next=/book` return path. |
| 2 | Add a concise **operational reassurance strip** near the hero and booking entry: confirmed service area, typical turnaround range, and one support route. | Answers practical questions before a customer begins booking. | Use only owner-confirmed service area, turnaround, and contact information. |
| 2 | Upgrade the existing account empty state with a short **first-order roadmap** beside its existing “Book a pickup” action. | Helps a new signed-in customer understand that their address, order history, and live tracking are populated through a first booking. | Preserve account isolation and do not expose sample customer data. |
| 2 | Make the mobile menu’s booking action easy to re-reach after scrolling, using a compact contextual CTA rather than a permanent intrusive bar. | Reduces thumb travel on the main conversion journey. | Respect reduced motion and avoid covering form actions or bottom navigation. |
| 3 | When a real order is displayed, add a visible **next expected step** and a single support route if its status has not changed for longer than the approved operating range. | Makes tracking more actionable than a passive reference lookup. | Base wording on actual order status and operations data; do not invent delivery estimates. |
| 3 | Unify the visual brand system further across service cards, auth, and account using the approved mark and consistent care-label treatments. | Strengthens recognition without redesigning the approved Aqueous Atelier presentation. | Keep the user-provided logo unless brand ownership approves a replacement. |

## Immediate quick wins

The most valuable low-risk next implementation would be the signed-out booking explainer and removal of repeated service-card pricing text. Neither requires a paid integration or a data-model change. The serviceability check should follow only after the shop confirms the active service area and wording.

> No payment behavior, customer data, RLS policy, or role access is changed by these recommendations. Razorpay, maps, SMS, WhatsApp automation, and other paid or deferred integrations remain outside this review.
