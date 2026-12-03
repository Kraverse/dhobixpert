# Development and QA history

This document consolidates the former phase, visual-evolution, production-audit and QA notes. The original individual reports were removed from the working tree to reduce clutter; their prior versions remain recoverable from Git history.

## Timeline

| Period | Work recorded | Important caveat |
|---|---|---|
| 24 Aug 2026 | Initial preview/visual QA; public home, booking, tracking and contact surfaces; responsive fixes. | Early preview captures were affected by a stopped Vite process and unavailable images; later captures used replacement assets. |
| 24–25 Aug 2026 | Authentication, profiles, addresses, catalogue, booking, order lifecycle, tracking, notifications and review moderation phases. | Live integration checks used temporary fixtures that reports state were cleaned up. |
| 25 Aug 2026 | Phase 7 production-readiness audit and handover; SEO, robots, CSP/security headers, Supabase policy/index hardening and deployment checklist. | The audit explicitly said Vercel/domain configuration was not verified, payment was deferred, and leaked-password protection needed dashboard configuration. |
| Late Aug 2026 | Visual evolution phases 2–4; Fabric Orb, service imagery, reduced-motion behavior, navigation/account-shell polish. | Several later QA reports recorded Supabase integration failures caused by disabled legacy local keys; visual-focused tests and builds were reported separately as passing. |
| 27 Aug 2026 | Booking minimum-subtotal removal and PIN-coverage restoration migrations. | Historical production verification was reported; re-test against the current database before release. |
| Sep 2026 | Contact-message schema and customer cancellation function added. | Source review later identified missing slot-capacity release on cancellation and overly broad table-level contact INSERT grants; corrective migrations are on the hardening branch. |
| 29 Oct 2026 | Latest known main commit added Google Search Console verification file. | This is the last inspected main commit before the current hardening branch. |

## Why the reports existed

The project was developed in user-approved phases. Each phase generated a separate QA/audit note to record scope, browser checks, build/test outcomes, screenshots or deployment evidence, and unresolved client-owned tasks. This was useful during active development but left many overlapping files at repository root.

The following report families were consolidated: Phase 5/6/7 QA, Phase A/B/C audit/QA, booking minimum-subtotal QA, UX priority QA, visual evolution Phase 2/3/4 audit and QA, and general QA notes. Historical reports had differing test totals because they were written at different commits and environments; the newest result must never be inferred by adding or comparing those counts.

## Key historical limitations preserved

- Supabase integration tests were at times skipped or failed because local legacy credentials were disabled; this was an environment limitation, not proof that the tests passed.
- A Supabase Auth leaked-password protection warning was recorded in the Phase 6/7 period and must be checked in the current project.
- The 25 Aug handover and roadmap refer to `dhobyexpert.in`; current source defaults to `dhobixpert.com`. Verify hosting and Auth redirects against the current domain.
- Razorpay remained deferred; no checkout or verified webhook was documented as deployed.
- The delivery route was not demonstrated as a full delivery-partner operational workflow.
- Historical QA does not prove current production security, current dependencies or current website availability.

## Audit trail

The Git commit history retains the deleted report contents and the code/migration sequence. Use GitHub file history/blame for exact authorship and commit dates. This summary is a navigation aid, not a substitute for the original commit-level evidence.
