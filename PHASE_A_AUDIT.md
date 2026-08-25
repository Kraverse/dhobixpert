# DhobyExpert Phase A — Architecture Audit

**Audit scope:** Existing approved frontend only. No customer-facing implementation was changed during this phase.

## Current Architecture

DhobyExpert is currently a **React 19 + Vite 7 single-page application** written in TypeScript. Client-side navigation is handled by Wouter, styling uses Tailwind CSS 4, interface motion uses Framer Motion, and the static production bundle is served by a minimal Express fallback server. The project does **not** presently use Next.js, the Next App Router, Supabase, server actions, API routes, a database client, or authentication.

| Area | Current implementation | Production implication |
|---|---|---|
| Application shell | `client/src/App.tsx` with Wouter routes and a light ThemeContext | Public routes are established, but protected customer/admin/delivery routing is absent. |
| Pages | Home, Services, How It Works, About, Contact, FAQ, Booking, Tracking, Privacy, Terms | The approved marketing surface can be preserved; account, order-history, admin, and delivery pages do not exist. |
| Server | `server/index.ts` only serves static output and SPA fallback | No API boundary, authorization layer, webhook endpoint, or server-side price calculation exists. |
| Data/state | `client/src/config/business.ts`, page-local constants, and component `useState` | All critical catalog, booking, order, pricing, and configuration data is mock or static. |
| Forms | Local validation and state transitions in Booking and Contact | Forms do not persist, authenticate users, validate server-side, or rate limit submissions. |
| 3D | `HeroVisual.tsx` lazy-loads `@splinetool/react-spline`, gates desktop use with `matchMedia`, honors reduced motion, and has a static image fallback | The performance pattern should be retained. The Spline scene URL is currently unset, so the static fallback is always used. |
| Maps | A prebuilt `MapView` exists but is unused | It relies on a Manus proxy and demo defaults, not the requested Google Maps API-key architecture. |

## Existing Pages and Components

The approved customer-facing pages are `/`, `/services`, `/how-it-works`, `/about`, `/contact`, `/faq`, `/book`, `/tracking`, `/privacy`, and `/terms`. Shared presentation components include `NavBar`, `Footer`, `PageShell`, `PageHeading`, `SectionHeading`, `BrandMark`, `AnimatedInView`, `HeroVisual`, and shadcn-derived UI primitives. These are the visual assets that should be carried into the production build rather than recreated as generic templates.

## Mock Data and Flows to Replace

| Surface | Present mock implementation | Required production connection |
|---|---|---|
| Service catalog and pricing | Static `services` array in `business.ts` and local service-detail arrays | `service_categories`, `services`, `service_prices`, and business settings. |
| Business information | Static phone, email, service-area text, and images | `business_settings`, `service_areas`, and managed storage URLs. |
| Booking | Two local steps that only set React state | Authenticated address selection, availability validation, server-side pricing, payment, and order creation. |
| Tracking | Static `DHX1024` response with a timed local state change | Authenticated/public-safe order lookup, order items, delivery details, status history, and realtime updates where appropriate. |
| Contact | `preventDefault()` plus local success state | Secure submission persistence, input validation, rate limiting, and an operational notification path. |
| FAQ and home previews | Static configuration and page-local arrays | Business-managed content if operational editing is required; otherwise retain as controlled static marketing copy. |

## Recommended Data Model

The requested Supabase model is appropriate. The core relationships should be **profiles → addresses/orders/notifications**, **service_categories → services → service_prices**, and **orders → order_items/order_status_history/payments/delivery_assignments/coupon_redemptions/reviews**. `orders` must store immutable monetary snapshots; pricing must never be calculated from browser-supplied totals. `service_areas` and `business_settings` provide operational configuration, while `audit_logs` records privileged administration.

## Security and Production Findings

The existing `.gitignore` correctly excludes `.env*` files, but there is currently no `.env.example`, database migration directory, RLS policy, input-validation schema, test script, lint script, server authorization, webhook verification, or rate limiting. Supabase and Razorpay packages are not installed. The current map wrapper must not be used as-is for the requested deployment model because it uses Manus proxy variables and a demo map identifier. No authenticated page should be indexed once accounts are introduced.

## Architecture Decision Required Before Phase B

The requested target stack is **Next.js App Router + Supabase + Vercel**, while the approved project is a Vite/Wouter SPA served by Express. These architectures are not interchangeable. To honor the target stack, Phase B must migrate the approved UI into a Next.js project structure while preserving the visual components, motion system, responsive layouts, and existing static 3D fallback. Retaining the current Vite architecture would require an explicit deviation from the requested stack and would not provide the intended Next server-action and route-handler boundary.

> **Recommendation:** Authorize a controlled Next.js migration in Phase B. First establish `.env.example`, project configuration, Supabase browser/server clients, and the preserved component migration plan. No customer data, payment key, production deployment, or Supabase table should be created until a later approved phase.

## Verification

TypeScript checking and the current production build both complete successfully. There is no configured lint or test script. The recent browser console contains only development-tool and Vite connection messages after the previous development-server restart.


