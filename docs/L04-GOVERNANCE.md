# L04 — Institutional governance and release control (v0.6.0)

## Boundary
The local studio is not a trusted platform. Its IndexedDB records, local review, catalogue claims and imported backups must never authorize live publication. The Governance Centre is read-only; it does not simulate a privileged login or grant roles. The new server-oriented TypeScript contracts are not wired to the preview or production API. `release_check` always returns `publicationBlocked: true` even after successful validation.

## Authority and evidence
Use the existing platform authentication/RBAC and MEDIA/GOV-ENG systems. Proposed permission contracts are `tidcs:read`, `tidcs:author`, `tidcs:review`, `tidcs:publish`, `tidcs:archive`, `tidcs:asset-review`, `tidcs:audit-read`. They are not deployed grants. Business/customer identities, inactive and impersonated principals fail closed. The proposed independent author, reviewer and release operator must be distinct; owner approval of this operational rule is outstanding. Asset-review and audit-read are contracts, not implemented workspaces.

The trusted adapter must compute a content digest from canonical content and immutable media bytes and resolve current product availability, active policy, approved brand and destination versions, moderation evidence tied to content, and each approved asset's digest, rights and approval reference. The review evidence digest is canonical and order-independent for assets. Any change makes an earlier approval unusable. The service binds evidence to campaign, product, locale and audience. No client-provided approval, timestamp, actor identity or product claim is trusted.

## State and transaction
Draft / changes requested -> submitted -> approved -> release check (no publication). Independent reviewer may request changes, clearing approval. Archive clears approval. The transaction adapter must resolve the principal, lock the record, obtain consistent evidence, use authoritative time and atomically persist both state and audit event. A failed commit must roll back both. An optimistic revision check rejects stale concurrent commands. Production integration must also handle revocation races and idempotent delivery via a transactional outbox or existing equivalent. Do not call external publishers inside the transaction.

## Integration work (v0.7+)
Reconcile permission mapping and existing state machines, authoritative evidence resolvers, Drizzle transactions and database constraints, append-only audit, Hono authentication/validation and actual media storage. Implement asset approval and audit viewing by reusing existing services, test cross-tenant access and revocation, and verify approved output bytes. Validate 24-hour post edit and archive enforcement in the existing MEDIA API; they are not newly implemented here. Confirm staging ref separately. No schema migrations or live writes in this increment.

## Acceptance
Run `npm test`. In the local browser open Governance Centre, verify release blockers and proposed permissions, export the contract, confirm that local reviewed campaigns remain blocked and that no release or publish action is available. Test backup recovery and regression of existing studio operations. Automated tests exercise a transaction fixture only, not a database or actual identity provider.
