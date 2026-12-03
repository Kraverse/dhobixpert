> **Maintenance note (3 December 2026):** This handover originated in August 2026. The current repository is `Kraverse/dhobixpert` and the owner-supplied live domain is `https://dhobixpert.com`. Historical deployment IDs, environment assumptions, Supabase project references and checklist status below must be re-verified in the actual Vercel/Supabase accounts before use.

# DhobiXpert Production Deployment and Ownership Handover

This checklist is deliberately written for **client-controlled accounts**. It does not assume that the requested Vercel project, domain DNS, Supabase Auth configuration, or payment account is already connected.

## Ownership and access

Before release, the client should confirm continuing administrator access to the following accounts and keep recovery contacts outside this repository.

| System | Required owner action | Release gate |
|---|---|---|
| GitHub | Confirm `Kraverse/dhobixpert`, protect `main`, require review/checks, and retain at least two administrators where feasible. | Required before CI-based deployment. |
| Vercel | Connect the repository to a client-owned Vercel project and restrict project access. The integration was not connected during Phase 7. | Required for the requested Vercel launch. |
| Supabase | Confirm the `dhobyexpert` project in `ap-south-1`, organization ownership, billing, Auth settings, and backup/PITR plan. | Required before real customer data or bookings. |
| Domain registrar and DNS | Confirm control of `dhobixpert.com` and its DNS zone. | Required for HTTPS and the canonical origin. |
| Razorpay | Keep onboarding and KYC/account activation under client control. | Required only before the separately approved payment phase. |

## Vercel configuration

1. Import the `main` branch from `Kraverse/dhobixpert` into a new Vercel project. The project uses `pnpm`, `next build`, and `next start`; no custom Dockerfile is needed.
2. In **Vercel → Settings → Environment Variables**, add the required production values below. Add values separately for Production and Preview only when the preview is intentionally authorized.
3. Set `NEXT_PUBLIC_SITE_URL` to `https://dhobixpert.com` for Production. Do not leave the development fallback in a release environment.
4. Add `dhobixpert.com` as the canonical domain in Vercel. Add `www.dhobixpert.com` only if desired, and configure Vercel to redirect `www` to the apex canonical host.
5. Copy the exact DNS records Vercel displays into the client-controlled DNS provider. Do not guess A, AAAA, CNAME, or verification values. Wait for Vercel to confirm DNS and managed HTTPS issuance.
6. Configure Vercel Firewall/WAF or rate-limit rules for unusual traffic and abusive API requests. Serverless in-memory throttling is intentionally not presented as a production control.
7. Enable Vercel deployment notifications and retain Vercel runtime/function logs for post-release investigation.

| Variable | Production value rule | Exposure rule |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | The client-owned Supabase project base URL. | Public by design. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | The project publishable/anon key. | Public by design; RLS remains mandatory. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server service-role key. | **Production secret only; never expose to browser or commit.** |
| `NEXT_PUBLIC_SITE_URL` | `https://dhobixpert.com` | Public canonical origin. |

> Do not configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, or `RAZORPAY_WEBHOOK_SECRET` for this release. Payments remain intentionally inactive until Razorpay activation and a separately approved integration phase.

## Supabase release controls

1. Apply the repository migrations to the intended production Supabase project in version order and confirm the migration ledger matches the repository.
2. In **Supabase Auth**, set the Site URL to `https://dhobixpert.com` and allow only required redirect URLs, including the production `/auth/login` and `/auth/reset-password` paths. Add preview URLs only for explicitly authorized preview environments.
3. Enable leaked-password protection in Supabase Auth when operationally approved. This was identified previously as a project-level Auth dashboard setting, not an application-code bypass.
4. Create the first client-owned administrator using the documented, controlled role-promotion procedure. Do not grant broad database credentials to delivery or support personnel.
5. Populate and review real service categories, services, current prices, business settings, service areas, and future pickup/delivery slots before accepting any booking. Existing non-customer configuration is not a substitute for a live operations setup.
6. Verify RLS as customer, administrator, delivery-partner, and anonymous roles after the production configuration is applied. The application must continue to deny cross-customer order, address, notification, and review access.

## Domain, SEO, and verification

After DNS and HTTPS are active, verify each item on the real domain:

- `https://dhobixpert.com` is HTTPS, is the canonical host, and `https://www.dhobixpert.com` redirects if enabled.
- `/robots.txt` excludes account, admin, delivery, auth, booking, tracking, and API paths.
- `/sitemap.xml` contains only intended public pages: home, services, how-it-works, about, contact, FAQ, reviews, privacy, and terms.
- Public pages emit canonical metadata for `https://dhobixpert.com`; protected routes redirect unauthenticated users before serving private content.
- Google Search Console, web analytics, and error monitoring are client-configured after the canonical domain is verified.
- A mobile browser check covers navigation, reduced-motion behavior, booking sign-in gate, and the public reviews empty state or real approved reviews.

## Payments: explicit deferred boundary

`orders.payment_status` remains independent from operational order status and remains pending in this release. The user interface must not claim that a booking has been paid. No Razorpay order creation, checkout, client confirmation, signature verification, webhook, or payment-status synchronization has been deployed.

When client Razorpay onboarding is approved, implement and verify this separate sequence before enabling payment collection:

1. Server-created Razorpay order from persisted server-authoritative totals only.
2. Server HMAC checkout-signature verification.
3. Raw-body webhook-signature verification with a dedicated webhook secret.
4. Idempotent webhook-event persistence and guarded payment-status transitions.
5. Reconciliation, failed-payment handling, and isolated production tests with no false successful-payment state.

## Operations, recovery, and rollback

- Use Vercel deployment history for application rollback and the git history for code review.
- Treat Supabase schema/data changes as separately managed: verify backup/PITR capability and export/recovery procedures in the client-owned Supabase plan before accepting real customer data.
- Keep a current repository clone or export in client-owned storage. If the client is affected by a published Manus data-separation notice, confirm the official email instructions before relying on any Task Data Backup; such a snapshot is point-in-time, not ongoing synchronization.
- Review Supabase security and performance advisors after each migration. The Phase 7 security advisor returned no findings; future unused-index messages should be evaluated against real query traffic rather than removed solely because an empty production table has no use statistics.

## Go-live smoke checklist

1. Public home, services, reviews, legal pages, robots, sitemap, canonical metadata, and unknown-route 404.
2. Email sign-up, verification, login, password recovery/update, sign-out, and restored session.
3. Customer account/profile/address isolation; wrong-role redirects for admin and delivery portals.
4. Valid booking with an intentionally created client test order; invalid area/quantity rejection; server-derived totals and immutable snapshots.
5. Customer order history/tracking isolation; valid status transition/history; notification isolation.
6. Delivered-order review submission, administrator moderation, and public approved-review display—without fabricated content.
7. Confirm payment remains unavailable/pending until the approved Razorpay phase.
