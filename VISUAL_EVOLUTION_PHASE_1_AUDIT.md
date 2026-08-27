# DhobyExpert Visual Evolution — Phase 1 Audit

**Status:** Audit complete; no application behavior, visual component, asset, dependency, route, database, or configuration has been changed in this phase.

## Executive assessment

DhobyExpert already has a strong and coherent **Aqueous Atelier** baseline: cloud-white and mineral-aqua surfaces, midnight editorial typography, cobalt actions, rounded folded-panel geometry, and deliberate Framer Motion reveals. The homepage is the right place to begin a visual evolution because its existing sequence already tells a complete care story: discovery, services, process, reassurance, tracking, and a final booking invitation.

The recommended visual language is **Fabric in Motion**, implemented as one calm, scroll-linked **Fabric Orb** scene rather than several unrelated 3D ornaments. The scene should be a background storytelling layer that moves from an emerging textile form in the hero to a composed, settled form near the final call to action. It will not replace content, forms, images, buttons, or any operational interface.

> **Design principle:** The new scene should be perceived as the atmosphere of DhobyExpert’s service story—not as a product demo, a decorative game, or a competing interface.

## Baseline audit

| Area | Existing strength | Relevant constraint for evolution |
|---|---|---|
| Home composition | The home flow is already ordered as hero, reassurance, service library, how-it-works, product story, tracking, and final CTA. | Preserve every section, CTA, and information hierarchy; a visual scene must sit behind or alongside the story, not alter it. |
| Hero media | `HeroVisual` has a framed textile-machine image, quiet floating forms, a desktop-only media gate, and a reduced-motion check. | Reuse this component as the scene boundary; its static image remains the fallback. |
| Motion system | Hero content uses short staged entrances; `AnimatedInView` provides reusable one-time content-group reveals; navigation already has a scroll-aware glass state. | Extend the established 180–550 ms motion language. Do not add scroll listeners that drive React state on every frame. |
| Visual vocabulary | Editorial serif headlines, technical care labels, mineral-aqua backgrounds, cobalt accents, dark confidence panels, and soft-fold radii are consistent. | Preserve these tokens and reduce repeated generic-card treatment through layered depth, contour lines, and editorial offsets. |
| Service imagery | Laundry, dry cleaning, and pressing use category-specific visuals; the hero image is reused for Premium Care. | Phase 3 should create four distinct, replaceable, consistently art-directed service images. |
| Asset handling | Marketing media is referenced through a central `/manus-storage/` registry, with local-development fallbacks. | New visual assets must follow the same portable registry and external static-asset workflow; no large asset files belong in the repository. |
| Existing 3D readiness | The project already includes `@splinetool/react-spline`; the hero has an unused Spline placeholder. | No usable scene URL is currently supplied. An implementation should not depend on an external Spline scene or a paid service. |
| Product boundaries | Booking, tracking, customer accounts, roles, RLS, pricing, payment state, and server APIs are live. | All 3D and visual work stays in presentation components and must remain `pointer-events: none` unless a user explicitly approves an interactive scene. |

## Proposed visual system

### Selected concept: **Fabric Orb**

The selected concept is a single sculptural fabric form, modeled procedurally from a low-resolution rounded geometry and a translucent woven material. Its contour will imply a folded textile caught in a slow current. The object will not depict a literal washing machine, clothing brand, or a specific garment; that keeps it visually timeless and avoids requiring heavy external models.

The scene will use the approved palette: pale mineral aqua, midnight ink, white highlights, and small cobalt light accents. A small number of translucent contour rings may provide the water-like depth already hinted at in the hero and dark sections. There will be no particle storm, rapid rotation, orbit controls, or auto-playing camera flight.

| Story point | Fabric Orb state | Existing content preserved |
|---|---|---|
| Hero | The orb begins partly cropped behind the existing hero visual, lightly lifted and softly lit. | Hero copy, two CTAs, serviceability check, hero image card. |
| Service library | The orb elongates and turns slightly, suggesting fabric being considered by care type. | Service-card grid and all links. |
| How it works | The orb settles into a more structured folded form as the operational steps appear. | The existing four-step sequence and its semantics. |
| Trust and tracking | The orb pulls back and reduces contrast, allowing the real status UI and privacy messaging to remain dominant. | Tracking preview and real tracking page behavior. |
| Final CTA | The orb resolves into a calm, compact textile form with a soft highlight. | Final booking and contact CTAs. |

## Phase 2 technical architecture

Phase 2 should create a single, isolated scene system under `client/src/components/3d/`. It will be imported only by the hero visual boundary after the current client application has mounted. This keeps the product’s Next.js App Router shell, Wouter public route map, authentication boundaries, and server logic unchanged.

| Component | Responsibility | Guardrail |
|---|---|---|
| `ScrollSceneHost.tsx` | Detect eligible desktop capability, load the scene lazily, coordinate viewport and section visibility. | Mount only at `min-width: 1024px` and when reduced motion is not requested. |
| `FabricScrollScene.tsx` | Own one canvas, the Fabric Orb, lighting, and scene-level motion values. | Client-only, `pointer-events: none`, no access to business data or forms. |
| `SceneFallback.tsx` | Preserve the existing static hero image and existing decorative CSS layers. | Used for mobile, tablet, reduced motion, WebGL failure, and scene-load failure. |
| `useScrollSceneProgress.ts` | Translate page scroll into a ref-based normalized progress value. | Use `requestAnimationFrame`; do not update React state on each scroll event. |
| `scene-tokens.ts` | Keep scene colors, section anchors, quality tiers, and movement limits in one replaceable file. | No application routes, product rules, or API values in scene code. |

The recommended runtime is **React Three Fiber plus Three.js**, added only in Phase 2 after approval. It offers direct control over the scene’s lifecycle, low-detail geometry, render loop, canvas resolution, and fallback behavior. The existing Spline package should remain untouched in this first implementation because no approved production scene URL exists and the Fabric Orb can be built more predictably as a small procedural scene.

The scene component will use a lazy client-side import. Deferring the scene reduces initial route JavaScript and keeps the existing hero static until the enhancement is actually eligible to load. [1] The canvas will prefer `frameloop="demand"`, invalidating only while scroll-derived progress or a short settling transition changes; on-demand rendering avoids an idle 60 fps loop when the visual is at rest. [2] Scene updates will mutate Three.js refs with frame deltas instead of calling React state setters in the render loop. [3]

## Performance, accessibility, and fallback contract

| Situation | Required behavior |
|---|---|
| Desktop, modern GPU, motion allowed | Load one lazy scene after the hero crosses the viewport threshold. Cap device pixel ratio, keep geometry simple, and animate only the Fabric Orb and two to four ambient contours. |
| Mobile and tablet | Never initialize WebGL. Preserve the existing image with lightweight CSS/Framer Motion depth only. |
| `prefers-reduced-motion: reduce` | Never initialize WebGL or parallax. Preserve semantic content and static imagery with the existing global motion clamp. |
| Canvas, model, or WebGL failure | Render `SceneFallback` without throwing or blocking any public route. The fallback must be visually complete on its own. |
| Scene out of view | Pause scroll invalidations and stop active settling motion. |
| Low-performance desktop | Reduce device pixel ratio and remove ambient contour meshes before reducing content visibility. |
| Form, navigation, or tracking surface | Keep the scene behind content with `pointer-events: none`; controls remain native HTML/React elements. |

## Asset and visual-direction plan

Phase 2 does not require a model file. The Fabric Orb can start as procedural geometry and material, so there is no external 3D asset dependency or paid integration. Phase 3 is the correct point to create the four service images, one per category, using a shared art direction: soft daylight, aqua/ink palette, textile or garment close-up, brushed-metal or clean studio surface, ample crop-safe space, and no generated text.

Every new image should be kept in `/home/ubuntu/webdev-static-assets/`, uploaded to the project’s static asset storage, and referenced through the existing `assetUrls` registry. This preserves the current local-development fallback path and prevents large media from being committed into the application bundle.

The user-provided DhobyExpert logo remains the product mark. Its warm accent does not warrant replacement in a visual-only implementation unless the owner provides a new approved logo asset. Phase 2 may improve its surrounding spacing, surface, and transition treatment, but must not change the mark itself.

## Phased delivery after authorization

| Phase | Proposed scope | Completion boundary |
|---|---|---|
| 2 | Build the isolated Fabric Orb system for the public homepage, plus static, mobile, reduced-motion, and failed-WebGL fallbacks. | One scene, one canvas, no content redesign, no service-image replacement. |
| 3 | Replace service imagery with four distinct, consistent care visuals and add restrained card depth/hover treatment. | No pricing, booking, or service-content logic changes. |
| 4 | Link the approved Home sections to a continuous visual narrative using scene anchors, layered editorial offsets, and restrained parallax. | No global scene added to functional account/admin screens. |
| 5 | Add shared microinteractions and visually align public, account, tracking, and admin presentation components. | Existing controls, routes, state, and permissions remain identical. |
| 6 | Perform performance, reduced-motion, responsive, console, and visual-regression QA across public and protected routes. | No backend, secret, schema, payment, or security configuration change. |

## Phase 2 acceptance tests

Phase 2 will be accepted only if the following conditions are demonstrated before any later visual phase begins.

| Category | Required proof |
|---|---|
| Visual | The Homepage retains every current section, CTA, serviceability check, image fallback, and readable contrast while the Fabric Orb gives the scroll a single continuous story. |
| Performance | The scene is code-split, does not load on mobile/reduced-motion paths, pauses off-screen, and does not introduce persistent console errors. |
| Accessibility | Keyboard focus, headings, page landmarks, button targets, and textual content work with the scene disabled. |
| Functional safety | Booking, authentication, account, tracking, public navigation, roles, RLS, price calculation, order state, payment boundary, and APIs are not edited. |
| Regression | TypeScript, lint, production build, existing relevant tests, desktop/tablet/mobile screenshots, and public-route smoke checks pass. Authenticated routes are checked only in an already authorized session and without data manipulation. |

## Decision required

**Recommended next step:** Authorize **Visual Evolution Phase 2** to implement the isolated desktop-only Fabric Orb scene with the specified static, mobile, reduced-motion, and WebGL-failure fallbacks. This will add presentation-only 3D dependencies and components, but it will not change business logic, data, authentication, payments, API contracts, or security controls.

## References

[1]: https://nextjs.org/docs/app/guides/lazy-loading "Next.js — Lazy Loading"
[2]: https://r3f.docs.pmnd.rs/advanced/scaling-performance "React Three Fiber — Scaling Performance"
[3]: https://r3f.docs.pmnd.rs/advanced/pitfalls "React Three Fiber — Performance Pitfalls"
