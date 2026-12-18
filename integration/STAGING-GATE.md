# Integration plan — DO NOT EXECUTE YET

Read-only findings from GitHub default branch (Dec 14, 2026): root uses pnpm 11.9.0 and Node ≥22; API Hono, Drizzle, Hyperdrive and Zod; web Next.js, next-intl and Tailwind. PCC already contains a ten-department registry (`apps/web/src/lib/platform-console.ts`) and department-aware home/navigation. Avoid reimplementing them. The customer directory API implements explicit D3 data minimization, audited lookup, and sanctions; do not broaden access. Existing legal route patterns use authenticated platform roles, permission middleware, server-derived actors and service-layer separation of duties.

Repository evidence paths (main, inspected read-only):
- `package.json`, `apps/api/package.json`, `apps/web/package.json`
- `apps/web/src/lib/platform-console.ts`, `apps/web/src/app/platform/platform-nav.tsx`, `apps/web/src/app/platform/page.tsx`
- `apps/api/src/platform/legal-permissions.ts`, `apps/api/src/platform/legal-documents.routes.ts`
- `apps/api/src/platform/customer-directory.routes.ts`

Exact `staging` ref not found (GitHub 404). Do not assume any staging-related feature branch is the integration target. No remote write was made.

## Proposed integration targets, subject to latest code inspection

1. Shared domain contracts: integrate into existing shared-types package where appropriate, keeping pure helpers separate.
2. Backend: integrate adapters inside `apps/api/src` using existing Hono auth and service patterns; reconcile MEDIA, legal, policy, asset and existing campaign models first. Add only missing schema changes via Drizzle's normal generation process; never hand-allocate a migration number in advance.
3. Web: extend the existing Publishing department; add localized workspace labels and authorized product information pages only after paths and feature controls are agreed. Use existing UI, brand tokens and next-intl. Add permission and feature gates to both server routes and UI listings.
4. Bind QR destinations to a configured canonical origin and a server-owned allowlist; use existing QR tooling, verify printed scan and fail closed on disabled services.
5. Connect publication to existing MEDIA moderation and private asset storage. No external provider provisioning or personal-data transfers without separate authorization.

## Mandatory release gate

- Owner approves taxonomy, template system, control policies and integration target.
- Diff actual latest target; reconcile open work and confirm no duplicated service/schema.
- Implement actual transactional persistence, identity resolution, route guards, moderation and feature controls; validate negative RBAC and tenant isolation.
- Run repository typecheck, lint, test, DB migration checks and browser acceptance; run disposable migration rehearsal if needed. Validate Arabic/RTL and every supported locale against authoritative language list.
- Verify real asset references, availability evidence, allowed origins, QR scan destinations, privacy, archival and exact 24h server enforcement.
- Confirm rollback and environment separation, then request owner authorization for a direct staging push. No pull requests. No deployment by default.

v0.9.2 adds a read-only host composer overlay generator and text-only concept handoff. It does not apply the overlay, mount TIDCS APIs, register migrations, publish, schedule or grant permissions. See `docs/V092-FUNCTIONAL-CLOSURE.md`. No staging push allowed.
