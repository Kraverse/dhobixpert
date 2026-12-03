# Deployment Notes

Previous handover records describe Vercel + Supabase. Treat them as checklists, not proof of current production configuration.

## Canonical domain
The owner identified https://dhobixpert.com as the live domain. Older phase reports refer to dhobyexpert.in and dhobyexpert.vercel.app; those are historical and must not be copied into production settings without confirmation.

## Release checklist
- Confirm Vercel is connected to the intended repository and production branch.
- Confirm custom domain, HTTPS and apex/www redirect policy.
- Set NEXT_PUBLIC_SITE_URL to the confirmed canonical origin.
- Set Supabase Site URL and exact Auth redirect allowlist.
- Configure secrets only in the host secret manager; never commit .env files.
- Confirm production migration ledger and RLS policies.
- Verify catalogue, service area and future slot data with the business owner.
- Complete the release gate in TESTING.md, deploy and smoke-test the exact commit.
- Keep rollback plans for application and database changes.

See ../PRODUCTION_HANDOVER.md for the original operations handover. Reconcile its legacy domain/repository names before using it.