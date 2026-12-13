# DhobiXpert prototype UI audit

Branch: `feature/prototype-exact-ui-dashboard-2026-12`
Audit baseline: `feature/prototype-full-redesign-2026-12` / PR #6
Reference: user-provided 12-page admin PDF and website HTML preview screenshots.

## Stack decision

Continue with the repository's existing Next.js App Router + React 19 + TypeScript + Tailwind/CSS stack. Do not rebuild this project as a standalone static HTML site: the current app already has Supabase authentication, server-side admin authorization, booking APIs, pricing APIs, and protected customer/order data. HTML is appropriate for markup, but React/TypeScript is the correct implementation layer for interactive, data-backed workflows.

## Current implementation found in PR #6

- Admin route is protected by server-side `requireRole(["admin"])` and a client route guard.
- Existing owner console loads bookings, catalogue, service areas, future slots, customer profiles, reviews, operational alerts, enquiries, and announcements from protected API routes.
- Existing order detail supports the allowed order-status lifecycle and records operational notes/history.
- Existing catalogue supports updating the current rate for future quotes.
- Existing future-slot calendar supports creating, pausing, and reopening pickup/delivery windows.
- Existing payment view is read-only reconciliation; cash on delivery is active and no payment gateway is wired.
- Existing customer list shows profile and order summaries.
- Existing review moderation, alert resolution, contact enquiry status, and announcement draft/publish/archive workflows exist.
- Customer site includes homepage, services, booking, tracking, FAQ, contact, account and delivery routes, plus a server-side Groq assistant endpoint.

## Gaps against the supplied prototype

- The current admin shell is a long single-page operations console, not the prototype's dashboard-first workspace with distinct navigation and overview.
- The overview did not show the prototype's seven-day revenue chart, today's pickup route, or workshop pipeline.
- Existing analytics were limited to order status and service demand for the latest loaded bookings; not a dated revenue view.
- Pickup/delivery availability management existed, but there was no dedicated trip/route dispatch workflow or driver assignment capability.
- Processing is represented by the order lifecycle; separate inspection/washing/drying/ironing/ready stage tracking is not present in the current schema/API.
- Payment view is a status report; there is no manual collection reconciliation workflow in this UI, and no UPI/Razorpay gateway should be added in this phase.
- Support currently covers website enquiries, reviews and operational alerts, but not a dedicated threaded ticket/reply system.
- Settings currently maps mainly to announcements and scheduling controls; a general business settings module is not present.
- The website visual differs from the supplied HTML reference: the current hero, navigation, colour treatment, service cards, and contact strip need a deliberate comparison and redesign pass. Do not replace live catalogue values with prototype sample prices.

## First implementation slice on this branch

- Added a prototype-aligned dashboard overview component using live bookings and slot data.
- Added dashboard metrics, seven-day verified-paid revenue bars, upcoming pickup list, workshop pipeline summary, quick search and navigation actions.
- Repointed admin sidebar labels to the prototype's 10-section information architecture while preserving existing API-backed operations below.
- Existing data limitations are made explicit in the UI: sub-stage counts are zero until a real processing-stage workflow exists; route items are based on scheduled booking data, not invented driver assignments.

## Follow-up implementation plan

1. Finish dashboard shell styling/responsive behavior and validate all dashboard values against API responses.
2. Split Orders, Pickup & Delivery, Processing, Customers, Services & Pricing, Analytics, Payments, Support and Settings into clear sections while reusing the existing protected APIs.
3. Add missing schema/API capabilities only after reviewing current Supabase schema and migration history; do not invent dispatch, processing, ticket, or payment records.
4. Compare every public page to the supplied HTML prototype and update the React components/CSS while preserving booking/auth/tracking functionality.
5. Add tests for derived metrics, loading/error/empty states, access control, and new workflow APIs.
6. Run typecheck, lint, unit tests, production build and preview smoke tests before PR/merge.

## Explicit exclusions

- No Razorpay integration or fake online payment state.
- No production data reset or schema replacement.
- No hard-coded prototype customer names, order IDs, revenue figures or sample rates.
- No client-side exposure of `GROQ_API_KEY`, Supabase service-role credentials or other secrets.
