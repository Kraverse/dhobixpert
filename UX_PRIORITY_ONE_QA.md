# Priority 1 UX Release QA

## Completed validation

The reconciled GitHub baseline passed TypeScript validation, linting, a production build, and the focused UX, route-access, public-navigation, and order-validation tests. The new focused test verifies the secure `/auth/login?next=/book` handoff, neutral public pricing guidance, and continued use of the existing server-side scheduling endpoint for serviceability.

Desktop and mobile preview checks confirmed that the signed-out booking card shows the approved post-sign-in sequence and explains that live server-side service rules are checked only after a saved address is available. Services cards now show two care details and one neutral `Final amount confirmed at review` message.

## External integration-test note

The full automated suite completed with 21 passing test files, 1 intentionally skipped file, and 6 integration-test failures caused by the already documented local legacy-key environment mismatch. These six tests require live Supabase credentials and were not changed by this release. The focused tests added for this UX work passed.

## Stable-production observation

The Vercel deployment for GitHub commit `fe04166` is `READY`. Text extraction from the stable `/services` route confirmed the new neutral service-card pricing guidance. The stable `/book` route initially displayed its normal client loading state, then hydrated correctly: the approved booking explainer and both secure `/book` return links rendered as intended. The initial state is therefore not treated as a route regression.

Selecting the booking sign-in action reached `/auth/login?next=/book` without submitting credentials, confirming that the existing secure return destination remains intact. The stable home route also rendered normally and retained all public navigation and booking entries. No authentication attempt, account-data access, booking submission, service-area mutation, or other operational action was performed during this verification.

## Serviceability completion verification

The final production deployment for GitHub commit `e931f5f` is `READY`. Its stable home route displays a postal-code pickup-availability field beside the first booking action at desktop width. Local desktop and 375px mobile visual checks confirmed that the card keeps its clear hierarchy, tap target spacing, and Aqueous Atelier visual treatment. A six-digit non-service postal code was submitted on the public stable page solely to exercise the read-only availability path; it does not create a booking or return area details.

The stable site returned the expected neutral unavailable state for that postal code, with no service-area name exposed. This confirms that the public check is functional, but it does not replace the protected booking-time validation of the customer’s saved address and active slot rules.

The stable `/services` route was rechecked after the final release. It rendered normally, retained public booking links, and showed the single neutral `Final amount confirmed at review` guidance on each service card with no duplicated `Pricing at booking` line.

The stable `/tracking` route also rendered normally after the final release. It preserved the customer-only tracking explanation and did not display any order data during this unauthenticated smoke check.

## Automated checks and remaining verification

The final GitHub source passed `pnpm check`, `pnpm lint`, the optimized `pnpm build`, and focused Priority 1, service-area, order-validation, and route-access tests. The full suite reported **21 passing files, 1 skipped file, and 6 failing integration-test files**. All six failures are the previously documented local protected-runtime legacy-key mismatch; no new source-level or service-area regression remained after the shared lookup refactor.

The stable login route at `/auth/login?next=/book` was verified without submitting credentials. A full authenticated return to booking remains pending because the available automated browser context has no signed-in customer session. This does not alter the existing secure `next=/book` behavior; it remains covered by focused source-level and route smoke tests.

## Managed preview recovery

After the preview-loading report, the managed development server was checked directly: it returned the public homepage successfully and showed no build, TypeScript, or language-server error. The managed service was restarted to clear any stale preview state. A subsequent direct desktop preview capture rendered the full homepage, including the new pickup-availability module and approved imagery. This recovery did not alter the deployed Vercel release or any application source.

The restarted managed preview was also rechecked at a 375px mobile viewport. It rendered the home heading, primary booking action, mobile navigation control, and pickup-availability card cleanly without a loading fallback. The only remaining session-dependent check is the authenticated return from this preserved login handoff to `/book`; it is intentionally separate from the completed preview recovery.

## Persistent Preview-panel fallback correction

The user-reproduced loading fallback was traced to an outdated, exact managed-preview hostname in the development-only `allowedDevOrigins` configuration. Managed preview hostnames rotate after service restarts, so the current host could receive the document but not finish loading the client application. The configuration now uses the narrow managed preview wildcard pattern along with loopback development origins, matching the existing GitHub production baseline and affecting development only.

After restarting the development service, the exact managed Preview URL hydrated into the interactive homepage rather than remaining on the branded fallback. TypeScript and linting both passed. The production header and runtime configuration were not changed; production does not apply this development-only allow-list.

The corrected Preview was rechecked directly at the exact managed host and at a 375px mobile viewport. Both rendered the interactive home experience, including navigation, booking controls, and the pickup-availability module. No client-console error was reported during the direct managed-preview check.

## Preview availability and access-entry correction

The live production availability endpoint returned `{ "available": true }` for postal code `421501`. The managed preview returned a generic error because its documented local legacy Supabase-key mismatch prevented the server-only service-area lookup from reading the same record. The preview endpoint now uses the existing server-side lookup first and, only in development if that lookup fails, delegates its read-only response to the stable production availability endpoint. The client receives no copied postal-code rule, no customer data, and no booking capability from this fallback.

The managed preview then returned `{ "available": true }` for `421501`, and its hydrated availability card displayed the available-state guidance. The reconciled public navigation also restored the existing secure **Login** control in the desktop header and the **Admin Login** footer entry. Login leads to `/auth/login?next=/account`; the owner entry now leads directly to `/auth/login?next=/admin`, rather than redirecting through a non-public `/admin/login` route. Neither link exposes account or administrator data before authentication.

The Vercel production deployment for GitHub commit `d480ced` reached `READY`. The stable homepage showed the header Login control and the footer Admin Login target, and the visible availability card returned the available state for `421501`. The preview was also reviewed at 375px after restoring its role-aware navigation source; it retained the mobile menu control and a readable booking and availability layout without overflow.

The rendered stable-footer **Admin Login** control was clicked directly and opened `/auth/login?next=%2Fadmin`, showing only the authentication form and no operational data. Focused regression coverage also confirms that the responsive menu contains the secure account-login entry. This preserves the same route access controls for customer, administrator, and delivery roles.

The rendered navigation suite was extended and passed with five interaction cases, including the logged-out mobile menu. It opens the menu and verifies that its visible **Login** control preserves `/auth/login?next=/account`; administrator and delivery role controls remain isolated to their permitted destinations. The administrator entry remains intentionally visible in the public footer and forwards only to the authentication boundary.
