# L08–L09 — persistence and integration preparation, v0.7.0

## Implemented locally
- Parameterized PostgreSQL preparation record/event store, row locks and revision CAS. Dedicated-client SERIALIZABLE transaction wrapper; error rolls back. Tested against a transactional fake, NOT a real PostgreSQL service.
- Append-only product metadata proposal history. Incoming availability claims and release evidence are discarded; authoritative product state stays with host.
- HTTP Request/Response review boundary: explicit command whitelist, 8 KiB body limit, safe errors, no-store, disabled gate, injected trusted context. No public or browser route is mounted.
- Immutable asset byte/digest validation contract. No storage binding. No live publication: legacy application port also refuses publish; older pure domain transition remains a simulation only.
- Unnumbered SQL candidate and unmounted Hono sketch in integration/candidates. Neither has been applied or compiled against the host.

## Main repository reconciliation (read-only, 2026-12-14)
- `apps/api/src/middleware/require-platform-role.ts`: re-resolves active role, denies impersonation. Use host guard, never trust browser or role claims from JWT.
- `apps/api/src/db/client.ts`: `pg.Client` with Drizzle and Hyperdrive; integrate through existing request lifecycle, use exactly one connection for transaction, never combine independent connections for state/audit. Reconcile raw SQL candidate with host Drizzle conventions and transaction types.
- `apps/api/src/platform/network-permissions.ts`: existing admin role grants author/moderate only. Direct publish, official management, delegation and publication audit are owner/delegation resolved through `network-authority.ts`. TIDCS cannot override, widen, or substitute for this. v0.6 separation-of-duties proposal is preparation-only until approved/reconciled with direct publishing and existing multi-approver path.
- `apps/api/src/lib/response.ts`: success envelope. Boundary uses no-store and error codes; reconcile actual AppError integration.
- Existing PCC registry and MEDIA/GOV-ENG own console navigation, publishing, moderation and policy. Extend those; no parallel public feed, campaign eligibility or sanction engine.

## Before host mounting
Confirm exact staging ref; reconcile authoritative product and campaign record IDs, owner grants, moderation, private assets, legal policy version, destination, current evidence, audit, CSRF, request cleanup and database access roles. Implement host resolvers on the same transaction (including concurrency/revocation rules). No implicit privileges. Adopt existing official publication mechanism only after owner approval. Candidate schema needs migration generation, immutable audit permissions and FK/retention review. No assigned migration number. No application to any DB. No scheduler or actual posting. A serialization/commit failure must not be treated as success; reconcile uncertain commit outcome by authoritative read before retry.

## Acceptance
Local unit/fake-transaction tests, syntax and static-server smoke are evidence only. Required: real disposable PostgreSQL migration/rollback rehearsal, host TypeScript build, lint, integration tests (RBAC, impersonation, CSRF, current evidence, concurrency, moderation and audit), browser test and full staging approval. L12 education/protection and L13 analytics are still open; include in v0.8 scope.
