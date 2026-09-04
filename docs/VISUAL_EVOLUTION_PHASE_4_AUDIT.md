# DhobiExpert Visual Evolution — Phase 4 Audit and Polish Contract

## Baseline and scope

The deployed Phase 3 baseline uses the Aqueous Atelier palette, the desktop-only Fabric Orb hero, and four original garment-care editorial visuals. This final pass does not add imagery, data fetching, route logic, or a second 3D style. It refines only the existing public storytelling surfaces, the tracking presentation, the public navigation shell, and the visual account shell.

| Surface | Current strength | Presentation-only refinement |
|---|---|---|
| Home story | Strong section sequence, but mostly discrete cards | Add quiet connecting contours, soft depth layers, staggered editorial rhythm, and section-aware drift without changing messages or actions. |
| How It Works | Clear six-step timeline with embedded Phase 3 imagery | Give the route a stronger vertical journey line, calmer progress emphasis, alternating visual depth, and a more deliberate final handoff. |
| Why DhobiExpert | Good dark editorial panel and two benefit cards | Introduce a layered fabric-thread motif and improved hierarchy to connect the claims without adding claims. |
| Tracking | Correct private-state UI, but static status visualization | Add CSS-only current-status radiance and timeline micro-motion, limited to the existing display state. |
| Final CTA | Clear copy and two existing actions | Refine the closing composition with decorative textile contours, stronger grouping, and subtle entry treatment. |
| Navigation and profile shells | Existing role-aware controls and layout | Apply only visual focus, hover, foreground, and scroll-surface polish; keep all fetches, actions, destinations, and role decisions intact. |

## Motion and accessibility contract

The only scroll-linked treatment will use Framer Motion values and transforms, not React state written during scroll. Existing `AnimatedInView` remains the standard reveal primitive. Decorative depth is `aria-hidden`; all interactive controls retain their native elements, labels, destinations, and focus styles. Motion remains transform/opacity-only, runs no more than the established section reveal cadence, and is removed or clamped under `prefers-reduced-motion: reduce`. Small screens keep the hierarchy and static depth surfaces while omitting large horizontal drift.

## Immutable boundaries

No authentication, Supabase, database/RLS, server authorization, booking, pricing, order lifecycle, tracking lookup logic, notifications, reviews/moderation, administrator or delivery access, payment state/Razorpay, route inventory, environment settings, CSP/security headers, or deployment architecture is in scope. The Fabric Orb source and its desktop, pointer, reduced-motion, demand-rendering, and fallback architecture remain unchanged.

## Visual-regression comparison

The deployed Phase 3 Home baseline and the Phase 4 managed-preview capture retain the same navigation, headline, hero actions, pickup-availability control, trust strip, public section order, and footer. The Phase 4 capture confirms that the original hero photograph and Fabric Orb remain the visual anchor while the new contour and surface refinements add continuity rather than a second visual language. The baseline browser capture showed the hero’s entrance state before its photographic layer had completed loading, so it was used to verify structural continuity rather than to compare image rendering quality frame-for-frame.
