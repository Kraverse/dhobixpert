# Frontend engineering evidence

Adopted Vercel React/Next.js guidance: App Router server boundaries remain protected on the server, while `AdminOperations` is the narrow Client Component for interactive filters, selection, and transitions. Independent overview reads use `Promise.all`; admin handlers validate and authorize before data access. Evidence: `app/_components/AdminOperations.tsx`, `app/api/admin/overview/route.ts`, `lib/engagement/server.ts`.

Sources: https://raw.githubusercontent.com/vercel-labs/agent-skills/main/skills/react-best-practices/SKILL.md and https://nextjs.org/docs/app/getting-started/server-and-client-components
