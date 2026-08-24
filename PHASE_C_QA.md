# Phase C Verification Notes

The preserved Services and Booking screens, along with the new Login and Sign-up screens, rendered correctly after the Phase C authentication integration. The login and sign-up routes retain the approved Aqueous Atelier palette, editorial typography, and rounded-panel system.

The first post-integration capture of the Home route failed, while the other requested routes rendered. This was traced to the preview process exiting during capture rather than to an application regression. After restart, the Home page rendered correctly with its approved hero and navigation intact. A local unauthenticated request to `/account` returned a `307` redirect to `/auth/login?next=%2Faccount`, confirming server-side route protection. The TypeScript, lint, production build, Supabase credential, and live authentication/RLS test suites passed.

## Deferred Provider Recheck

The live browser-safe `supabase.auth.signUp(...)` registration test passed once during Phase C verification, but the provider throttled the repeat smoke test with an email-rate-limit response. This item is intentionally deferred, **not bypassed**: after the Supabase Auth email rate limit resets, re-run `PHASE_C_RUN_PUBLIC_SIGNUP=true pnpm vitest run server/supabase.public-signup.live.test.ts`. The test deletes any generated account in cleanup. Phase C implementation is complete with this single verification recheck outstanding by explicit authorization; it must not be described as 100% verified until the recheck passes.
