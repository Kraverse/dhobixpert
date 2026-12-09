# DhobiXpert UI reference notes

Sources supplied in this task:

- `/home/ubuntu/upload/DhobiXpertAdminDashboard.pdf` — 12-page admin prototype for Dashboard, Orders, Pickup & Delivery, Processing & Tracking, Customers, Services & Pricing, Analytics, Payments, Support, and Settings/Announcements.
- `/home/ubuntu/upload/DhobiXpertwebsitepreviewv3.html` — compiled front-page prototype reference.

## Shared visual contract

- Palette: navy `#084387`, orange `#f36b1d`, ink `#172b45`, muted `#52647b`, line `#dbe2ec`, tint `#eaf0f8`, soft background `#f5f7fa`.
- Use clean sans-serif UI typography with compact headings, clear labels, and moderate density.
- Prefer white cards on a very light blue/gray application background, thin borders, restrained shadows, and orange for primary operational actions.
- Keep the official DhobiXpert logo/wordmark; do not replace it with text-only branding.

## Admin reference contract

- Fixed left navigation with active navy pill, numeric badges for Orders/Support, logo, View customer website, and a small prototype/live-data note.
- Top header: current module title and subtitle, search field, `+ New order`, `Ask AI`, notifications, and owner avatar.
- Dashboard: operational alert strip, four KPI cards, revenue/trips panels, workshop pipeline, and recent-orders table.
- Orders: filter pills, live order table, selected-order detail panel, status timeline, and valid next action.
- Pickup & Delivery: date tabs, pickup/delivery filters, slot rows, route notes, and capacity panel.
- Processing: stage columns with order cards and a customer-facing tracking strip.
- Customers, Services & Pricing, Analytics, Payments, Support, and Settings should use the same card/table language and honest empty/migration states when records are unavailable.
- Preserve live backend APIs, admin authorization, server status transitions, payment-state separation, and no fabricated customer/order data.

## Public reference contract

- Preserve existing public route structure, auth gate, serviceability endpoint, server-authoritative booking/pricing, tracking, and RLS.
- Restyle the public shell toward the supplied prototype's simpler navy/orange header, clear hero, service price cards, four-step flow, tracking panel, service-area check, booking CTA, and compact footer.
- Do not copy prototype sample prices or sample records into production. Existing configured copy and live service pricing behavior remain authoritative.

## Current implementation boundary

- `app/_components/AdminOperations.tsx` is the admin presentation boundary; its fetches continue to use the existing `/api/admin/*` endpoints.
- `client/src/pages/Home.tsx`, `client/src/components/NavBar.tsx`, `client/src/components/Footer.tsx`, and `client/src/index.css` are the primary public presentation boundaries.
- `public/manus-routes.json` is required for managed preview route discovery.

## v4 prototype update

The latest v4 reference tightens the public journey around the customer-facing sequence: service-led home, “Book a pickup” CTA, pickup/serviceability context, a sign-in-before-scheduling handoff, persistent pickup summary, and a concise order-tracking timeline. Its prototype copy names Ambernath East and shows online-payment affordances, but this implementation keeps approved live business configuration and the existing secure sign-in gate; it does not hard-code the prototype's sample coverage, sample orders, or online-payment flow. COD remains the only active payment method.
