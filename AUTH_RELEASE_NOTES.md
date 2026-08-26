# Authentication Release Notes — 26 August 2026

The Supabase Auth **Site URL** was set to `https://dhobyexpert.vercel.app`. The permitted redirect list now includes both that Production URL and `http://localhost:3000` for local development.

GitHub commit `8e494b6` deployed successfully to Vercel Production in 35 seconds. The stable URL `https://dhobyexpert.vercel.app/auth/login` was smoke-tested with a non-customer credential. It rendered the updated sign-in screen and returned the generic message, “We couldn’t sign you in with those details. Check your email and password, then try again.” This avoids revealing whether an account exists.

The update adds a visible spinner and accessible live status while a sign-in request is in progress, disables form controls while submitting, and retains existing role and redirect safeguards.

> **Operational follow-up:** the managed local project runtime still needs its protected modern Supabase publishable and server keys synchronized before local secret-backed integration tests can be re-run. This does not change the successful Production Vercel smoke test or the deployed application configuration.
