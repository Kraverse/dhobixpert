# DhobiXpert GitHub Agent Skill Adoption Matrix

**Status:** Completed evaluation synthesis  
**Scope:** Admin-dashboard remake  
**Target architecture:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Supabase, and Vercel  
**Evaluation reports:** `01-frontend.md` through `08-performance.md` in this directory

## Executive summary

The evaluated skills are compatible with DhobiXpert when adopted selectively and incrementally. They reinforce the current architecture rather than justify replacing it. The strongest cross-cutting decisions are:

- Keep App Router pages and layouts as Server Components by default, with narrow Client Component boundaries for state, events, effects, browser APIs, and interactive navigation.
- Authenticate, authorize, and validate every Server Action and Route Handler; enforce data isolation with Supabase grants and RLS rather than application filtering alone.
- Keep request-bound Supabase server clients and refreshed cookies on the server, use verified claims for authorization, and never expose service-role or management secrets.
- Use semantic HTML, accessible names, keyboard-complete interaction, visible focus, actionable errors, responsive mobile-first layouts, reduced-motion support, and measured contrast/touch-target checks.
- Prefer evidence-led performance work: parallelize independent reads, audit bundles and latency before editing, use Suspense/dynamic imports selectively, and avoid blanket caching or memoization.
- Add Playwright as an isolated TypeScript E2E layer only after reading the existing project configuration and using dedicated non-production Supabase accounts/data.

**Important distinction:** “Adopted” below means the evaluation approved the practice as a DhobiXpert engineering standard. It does not claim that every practice has already been implemented in the unavailable project checkout. The supplied evaluations found no source-level implementation evidence; therefore implementation status is explicitly recorded as **not verified / apply at the next touched surface** unless a practice is described as an immediate project guardrail. Skills and examples that were inspected but not approved are listed separately and must not be treated as project requirements.

## Adoption matrix

| ID | Capability / inspected skills | Approved for DhobiXpert | Status and intended application | Compatibility with current architecture | Rejected or deferred |
|---|---|---|---|---|---|
| 01 | Frontend engineering and React architecture: Vercel React best practices, composition patterns, web-design guidelines | Server Components by default; narrow client boundaries; `Promise.all` for independent reads; auth/authorization/input validation inside each Server Action; minimal serializable RSC props; verified import optimization; composition over boolean-prop growth; measured re-render hygiene; focused accessibility review | **Adopted as engineering standard; implementation not verified.** Apply during page/action/component work. Treat optimization as evidence-led, not mechanical. | Directly compatible with Next.js 16 App Router, React 19, TypeScript, Tailwind 4, Supabase, and Vercel. Preserve existing App Router, RLS, and deployment model. | Do not adopt React Native/Expo guidance, unconditional SWR, blanket memoization/caching/content-visibility/resource hints, generic hydration suppression, blanket `forwardRef` removal, or unverified Next.js 16 features such as Cache Components, React Compiler, View Transitions, `after()`, or proxy migration. |
| 02 | UI/UX and design systems: Anthropic frontend-design, UI/UX Pro Max, design-system, Vercel open-agents frontend-design | Primitive → semantic → component tokens; documented states; keyboard/focus/contrast/labels; mobile-first layout; useful empty/error/loading states; reduced motion; product-specific palette/typography/layout plan; pre-delivery visual and selector-specificity review | **Adopted as additive design-system standard; implementation not verified.** Apply incrementally at touched surfaces; preserve existing theme tokens and visual consistency. | CSS/Tailwind-oriented and framework-agnostic; no routing, data, auth, or deployment replacement required. | Do not adopt slide requirements, chart/presentation systems, automatic asset/font fetching, raw-hex wholesale migration, optional generators, paid add-ons, anti-Inter/Roboto rules, maximal asymmetry, custom cursors, decorative motion, or hover-only/placeholder-only interaction. |
| 03 | Accessibility and inclusive interaction: Community-Access accessibility-agents, wshobson WCAG patterns, LambdaTest skill, Next.js accessibility guidance | Native semantic HTML before ARIA; accessible names/labels; `htmlFor`/`id`, `fieldset`/`legend`, `aria-describedby`; keyboard operation and focus repair; landmarks/heading hierarchy/skip link; meaningful live regions; plain actionable errors; WCAG AA target checks; reduced-motion, zoom/reflow, manual keyboard and representative screen-reader testing | **Adopted as quality gate; implementation and CI coverage not verified.** Baseline brownfield issues before adding automated gates; test rendered Tailwind 4 colors rather than trusting palette labels. | Fits existing JSX/CSS and Next.js route announcements/jsx-a11y boundaries without new runtime architecture. | Reject LambdaTest/TestMu as a required dependency; defer cloud scanners, browser binaries, automatic edit hooks, and wholesale MCP bundles. Do not claim WCAG/ADA/Section 508 conformance from skills or scans; do not add redundant ARIA, blanket focus traps, or misclassify COGA heuristics as universal WCAG failures. |
| 04 | Responsive design and mobile layout: Anthropic frontend-design, GitHub web-design-reviewer, Hoodini mobile-responsiveness | Mobile-first Tailwind utilities; responsive flow and readable containers; selective container queries; checks at 320, 375, 768, 1280, and 1920px; overflow/clipping/overlap/touch-target review; typed viewport/safe-area only when needed; small semantic Client Component for interactive mobile navigation | **Adopted as review checklist; implementation not verified.** Re-verify after each responsive change, one issue at a time. | Presentation-layer practices fit Next.js App Router and Tailwind 4; no architecture replacement. | Do not use runtime `useMediaQuery` for ordinary layout, disable zoom, add global safe-area/viewport-fit, ship an unmanaged full-screen drawer, copy hard-coded breakpoints as policy, or add paid visual-testing/remote assets. |
| 05 | Backend integration and API design: Supabase agent skills, Supabase Postgres best practices, Vercel create-a-backend, OpenAI Vercel API skill | Existing Next.js Route Handlers/Vercel Functions for app APIs; request-bound Supabase clients; Next.js 16 `proxy.ts` cookie refresh; `getClaims()` for verified authorization; RLS plus grants; `app_metadata` for authorization; migrations/index/query/connection discipline; pinned dependencies and lockfiles | **Adopted as backend/security architecture; implementation not verified.** Use the operator-only Vercel API skill only for explicitly authorized deployment tooling. | Highly compatible with the stated stack; ordinary endpoints do not need Express/Fastify/Hono, separate services, or containers. | Never expose service-role/secret/management credentials. Do not trust `getSession()` or raw cookies, editable user metadata, or `TO authenticated` without ownership. Defer queues/workflows/daemons/services/containers and extra stores absent a concrete workload. |
| 06 | Database security, Supabase, and RLS: official Supabase skills and GitHub Supabase RLS policies | RLS on every exposed table; least-privilege grants; access matrix and explicit `TO`; ownership predicates; `USING` plus `WITH CHECK`; server-only secrets; restricted `SECURITY DEFINER`; security-invoker/unexposed views; pgTAP owner/second-user tests; policy-column indexes after correctness; migrations/advisors; SSR clients and `getClaims()` | **Adopted as mandatory security baseline; implementation not verified.** Apply to every schema change and auth/data path; preserve reproducibility in migrations/tests. | Directly compatible with Next.js/Supabase/Vercel and requires no replacement architecture. | Reject application-only filtering, blanket policies, exposed `SECURITY DEFINER`, `auth.role()`, editable metadata authorization, shared/staging destructive policy-break tests, generic unsafe `current_setting` examples, and production runtime dependence on pgTAP/CLI/Docker. |
| 07 | Automated and browser testing: Playwright Test/agent skills, Next.js testing guidance, LambdaTest comparison | Playwright Test in TypeScript; dedicated `tests/` or `e2e/`; read existing config first; role/label/text/test-id locators; web-first assertions; isolated contexts/data; route-boundary mocks only; configured `webServer`/`baseURL`; CI-only retries and traces; Chromium first, broader projects when justified; targeted accessibility checks | **Adopted as a proposed additive test layer; not installed or verified in the unavailable checkout.** Begin with critical admin flows and dedicated non-production Supabase accounts/data. | Compatible with the current App Router stack and Vercel preview testing; no app architecture change. | Do not replace the stack with Cypress/Jest/Vitest, use brittle selectors/hard waits/shared state, mock behavior under test, commit credentials/cookies/storage state, over-parallelize without isolation, or adopt LambdaTest/TestMu cloud, tunnels, real devices, HyperExecute, or SmartUI without approved credentials/budget. |
| 08 | Performance and deployment: Vercel React/deploy skills, Next.js performance and bundle optimizer | Diagnose server latency vs browser JS; audit bundle with recorded evidence; parallelize reads; use Suspense/streaming/direct/dynamic imports selectively; review cache freshness/tenant isolation/invalidation; version-match Next.js docs; previews by default; inspect Git/Vercel linkage and environment separation | **Adopted as change-management standard; implementation not verified.** Audit first, edit only with an explicit performance/deployment request, and prefer governed preview/Git deployments. | Incrementally compatible with Next.js 16, Supabase, and Vercel. Keep Local/Preview/Production variables and Supabase environments distinct. | No automatic production deploys, pushes, project linking, team selection, temporary unauthenticated production setup, blanket caching, unverified Request Insights/Cache Components/partial-prefetch changes, paid-only observability, or architecture replacement. |

## Practices applied now versus inspected only

### Applied as project-level decisions

These are the decisions this synthesis applies immediately to future DhobiXpert work:

1. The existing Next.js/Supabase/Vercel architecture remains the system of record; no evaluated skill authorizes a framework, auth-provider, database, or deployment replacement.
2. Server-side authorization and database-enforced RLS are mandatory boundaries. Every action/API must authenticate, authorize, and validate; every exposed table must have an intentional access model.
3. Secrets remain server-only. No service-role key, Supabase secret, Vercel token, management credential, production cookie, or sensitive test state belongs in client code, public environment variables, Git, logs, or reports.
4. Accessibility, responsive behavior, and reduced-motion behavior are release-review requirements, not optional visual polish.
5. Performance and deployment changes require evidence, scoped review, and preview/environment discipline rather than automatic application of every skill rule.
6. Testing guidance is additive: Playwright is the preferred E2E direction, but installation/configuration and implementation remain pending project-checkout verification.

### Approved but not yet verified as implemented

The evaluations approve the detailed practices in the matrix, but the source checkout was unavailable for source-level inspection. Consequently, the following are **not claims of completed implementation**: token migration, component state coverage, focus restoration, RLS/pgTAP coverage, Playwright configuration, bundle baselines, viewport verification, `proxy.ts` behavior, `getClaims()` usage, or any specific page/action refactor. Apply and verify them at the next relevant change, then record evidence in the corresponding report or project change log.

### Inspected only / not adopted

The following source families and practices were examined for applicability but are not DhobiXpert requirements: React Native/Expo patterns; slide-generation and presentation CSV/chart workflows; vendor-cloud accessibility or browser testing; automatic edit hooks and broad scanner/MCP installation; remote fonts/assets/scripts; paid services and add-on platforms; Express/Fastify/Hono or separate backend services for ordinary endpoints; Vercel management API examples in public app endpoints; unconditional SWR, caching, memoization, Cache Components/PPR, React Compiler, View Transitions, `after()`, or proxy migration; full-screen mobile drawers without focus management; runtime layout media queries; and automatic production deployment/management automation.

## Evidence and source URLs

The following are the primary sources cited by the completed evaluations. They are retained here so each adoption decision can be traced to the inspected skill or official documentation.

### Frontend, React, composition, UI

- Vercel Agent Skills repository: <https://github.com/vercel-labs/agent-skills>
- React best practices skill: <https://raw.githubusercontent.com/vercel-labs/agent-skills/main/skills/react-best-practices/SKILL.md>
- Parallel async rule: <https://raw.githubusercontent.com/vercel-labs/agent-skills/main/skills/react-best-practices/rules/async-parallel.md>
- Server Action auth rule: <https://raw.githubusercontent.com/vercel-labs/agent-skills/main/skills/react-best-practices/rules/server-auth-actions.md>
- Server serialization rule: <https://raw.githubusercontent.com/vercel-labs/agent-skills/main/skills/react-best-practices/rules/server-serialization.md>
- Barrel-import rule: <https://raw.githubusercontent.com/vercel-labs/agent-skills/main/skills/react-best-practices/rules/bundle-barrel-imports.md>
- Composition patterns: <https://raw.githubusercontent.com/vercel-labs/agent-skills/main/skills/composition-patterns/SKILL.md>
- Web design guidelines: <https://raw.githubusercontent.com/vercel-labs/agent-skills/main/skills/web-design-guidelines/SKILL.md>
- Anthropic frontend design: <https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md>
- UI/UX Pro Max: <https://raw.githubusercontent.com/nextlevelbuilder/ui-ux-pro-max-skill/main/.claude/skills/ui-ux-pro-max/SKILL.md>
- Design system: <https://raw.githubusercontent.com/nextlevelbuilder/ui-ux-pro-max-skill/main/.claude/skills/design-system/SKILL.md>
- Vercel open-agents frontend design: <https://raw.githubusercontent.com/vercel-labs/open-agents/main/.agents/skills/frontend-design/SKILL.md>
- Next.js Server and Client Components: <https://nextjs.org/docs/app/getting-started/server-and-client-components>
- Next.js 16 release notes: <https://nextjs.org/blog/next-16>
- Tailwind CSS Next.js guide: <https://tailwindcss.com/docs/installation/framework-guides/nextjs>
- Supabase Next.js starter: <https://vercel.com/templates/next.js/supabase>

### Accessibility and responsive design

- Community-Access accessibility agents: <https://github.com/Community-Access/accessibility-agents>
- Accessibility core: <https://raw.githubusercontent.com/Community-Access/accessibility-agents/main/skills/a11y-core/SKILL.md>
- ARIA specialist: <https://raw.githubusercontent.com/Community-Access/accessibility-agents/main/skills/aria-specialist/SKILL.md>
- Cognitive accessibility: <https://raw.githubusercontent.com/Community-Access/accessibility-agents/main/skills/cognitive-accessibility/SKILL.md>
- Contrast master: <https://raw.githubusercontent.com/Community-Access/accessibility-agents/main/skills/contrast-master/SKILL.md>
- WCAG guide: <https://raw.githubusercontent.com/Community-Access/accessibility-agents/main/skills/wcag-guide/SKILL.md>
- Wshobson WCAG patterns: <https://raw.githubusercontent.com/wshobson/agents/main/plugins/accessibility-compliance/skills/wcag-audit-patterns/SKILL.md>
- LambdaTest accessibility skill: <https://raw.githubusercontent.com/LambdaTest/agent-skills/main/accessibility-skill/SKILL.md>
- Next.js accessibility architecture: <https://nextjs.org/docs/architecture/accessibility>
- WCAG 2.2: <https://www.w3.org/TR/WCAG22/>
- WAI preliminary evaluation: <https://www.w3.org/WAI/test-evaluate/preliminary/>
- GitHub web design reviewer: <https://raw.githubusercontent.com/github/awesome-copilot/main/skills/web-design-reviewer/SKILL.md>
- Mobile responsiveness skill: <https://raw.githubusercontent.com/hoodini/ai-agents-skills/master/skills/mobile-responsiveness/SKILL.md>
- Tailwind responsive design: <https://tailwindcss.com/docs/responsive-design>
- Next.js viewport API: <https://nextjs.org/docs/app/api-reference/functions/generate-viewport>
- Agent Skills specification: <https://agentskills.io/specification>

### Backend, Supabase, RLS, and deployment

- Supabase Agent Skills: <https://github.com/supabase/agent-skills>
- Supabase skill: <https://raw.githubusercontent.com/supabase/agent-skills/main/skills/supabase/SKILL.md>
- Supabase Postgres best practices: <https://raw.githubusercontent.com/supabase/agent-skills/main/skills/supabase-postgres-best-practices/SKILL.md>
- Supabase security/RLS basics: <https://raw.githubusercontent.com/supabase/agent-skills/main/skills/supabase-postgres-best-practices/references/security-rls-basics.md>
- Supabase Next.js SSR: <https://supabase.com/docs/guides/auth/server-side/nextjs>
- Supabase RLS documentation: <https://supabase.com/docs/guides/database/postgres/row-level-security>
- Supabase skill installation guidance: <https://supabase.com/docs/guides/ai-tools/ai-skills>
- GitHub Supabase RLS policies: <https://raw.githubusercontent.com/github/awesome-copilot/main/skills/supabase-rls-policies/SKILL.md>
- Vercel create-a-backend: <https://raw.githubusercontent.com/vercel/vercel-plugin/main/skills/create-a-backend/SKILL.md>
- OpenAI Vercel API skill: <https://raw.githubusercontent.com/openai/plugins/main/plugins/vercel/skills/vercel-api/SKILL.md>
- Vercel deployment skill: <https://raw.githubusercontent.com/vercel-labs/agent-skills/main/skills/deploy-to-vercel/SKILL.md>
- Vercel deployments: <https://vercel.com/docs/deployments>

### Testing and performance

- Playwright agent skills: <https://playwright.dev/agent-cli/skills>
- Playwright Test introduction: <https://playwright.dev/docs/test-intro>
- Next.js testing guidance: <https://nextjs.org/docs/app/building-your-application/testing>
- Magnus Playwright skill: <https://raw.githubusercontent.com/magnus919/agent-skills/main/playwright/SKILL.md>
- LambdaTest Playwright skill: <https://raw.githubusercontent.com/lambdatest/agent-skills/main/playwright-skill/SKILL.md>
- Next.js AI-agent guide: <https://nextjs.org/docs/app/guides/ai-agents>
- Next.js performance skill: <https://raw.githubusercontent.com/vercel/next.js/canary/skills/next-performance/SKILL.md>
- Next.js bundle optimizer: <https://raw.githubusercontent.com/vercel/next.js/canary/skills/next-bundle-optimizer/SKILL.md>
- Next.js skills directory: <https://api.github.com/repos/vercel/next.js/contents/skills?ref=canary>
- Vercel Agent Skills directory: <https://vercel.com/docs/agent-resources/skills>

## Report index

- [01 — Frontend engineering](./01-frontend.md)
- [02 — UI/UX and design systems](./02-uiux.md)
- [03 — Accessibility](./03-accessibility.md)
- [04 — Responsive design](./04-responsive.md)
- [05 — Backend integration and API design](./05-backend.md)
- [06 — Database security and RLS](./06-security.md)
- [07 — Automated and browser testing](./07-testing.md)
- [08 — Performance and deployment](./08-performance.md)

## Maintenance rule

Re-check version-sensitive guidance against installed Next.js, React, Supabase, Tailwind, Playwright, and Vercel documentation before enabling optional features. Any future implementation should record the changed surface, evidence or test result, environment, and rollback/authorization considerations. This matrix is an adoption decision record, not a claim of legal accessibility conformance, production deployment, or completed source migration.
