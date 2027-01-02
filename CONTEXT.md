# CaseTrack handover

Last updated: 2027-01-02 (Asia/Calcutta). Verify claims against files and logs.

## Purpose and mandatory constraints
Persistent warranty/repair platform for independent service organisations and customers; one centre per organisation initially. Synthetic portfolio data only. Next.js App Router/React/strict TypeScript/Tailwind/RHF/Zod/TanStack Query; Express authoritative business rules; PostgreSQL/Prisma; Vitest/Testing Library/Supertest/Playwright.

Zero spend. No containers, paid resources, trials, cards, purchases, upgrades, artificial keepalive, real payments or real customer documents. Hosting requires a separate explicit request. Tracking pushes must never activate deployment. No hosting resources have been created or deployed.

## Architecture and implemented scope
Next same-origin `/api` rewrite → Express → local PostgreSQL. Argon2id accounts, opaque PG sessions, session-derived tenant/role, exact-origin CSRF, durable rate limits, recent-auth owner controls and final-owner protection.

Implemented and previously verified: owned assets; repair requests/intake/assignment; customer-safe timelines; versioned inspections/warranty reviews; private sanitised raster evidence and separate normalised annotations; opaque authenticated QR generation; immutable estimates and exact customer decisions; transactional stock ledger/reservations/issues/returns; repair/work logs/QC cycles/collection/cancellation; append-only history triggers; leased/retry-bounded in-app notification outbox.

UI: responsive case list/detail, products/request/intake, assignment board, technician workbench, QC queue, estimates, private evidence, inventory and notifications. Figures come from persisted synthetic records.

## Current phase and exact next task
Phase 10: offline drafts verified (this commit). Dexie stores inspection/work drafts partitioned by user/organisation; saves await persistence; sync preserves base versions and operation keys, rechecks session/assignment and retains conflicts. Public-shell-only service worker and offline recovery were verified in a production Chromium journey.

**Next:** authenticated QR scanning, asset history and safe customer receipt view; then keyboard/security review, performance measurements, backup/restore drill and API/hosting/portfolio handover documentation. Phase 11 reports/audit/staff/settings/customer profiles/version-management and limited platform operations are implemented and verified. Do not describe the entire product as complete.

## Commands and paths
- `npm ci`
- `npm run db:local` — keep running in its own terminal; random ignored local credentials.
- `npm run db:migrate`, `npm run db:seed` — local development only.
- `npm run dev` — API 4000/web 3000; development uses webpack after memory failure.
- `npm run typecheck`, `npm test`, `npm run test:integration`, `npm run build`.
- Focused PG check: `npm run test:integration -- tests/identity.test.ts`.
- `npm run test:e2e` builds an isolated production frontend and runs the full Playwright journey in one process. `test:e2e:runner` uses the standard multi-process runner when host memory permits.
- API bundle: `apps/api/dist/server.js`; Next workspace: `apps/web`.
- Schemas: `apps/api/prisma/schema.prisma`; contracts: `packages/contracts/src/index.ts`.
- Local generated credentials: `.local/demo-accounts.json` (never print/commit/include contents here).
- Draft implementation: `apps/web/src/features/offline`, `apps/web/src/lib/drafts.ts`, `apps/web/public/sw.js`.

Environment variable names only: DATABASE_URL, TEST_DATABASE_URL, SESSION_SECRET, APP_ORIGIN, PORT, NODE_ENV, UPLOAD_DIR, UPLOADS_ENABLED, TRUST_PROXY_HOPS, API_INTERNAL_URL. See docs/environment-variables.md.

## Database and verification evidence
Local PostgreSQL 18.7, loopback port 55432; `casetrack_dev` and isolated `casetrack_test`. Wrapper pinned to 18.7.0-beta.19 (wrapper packaging prerelease; stable DB binaries). Never substitute hosted data. Eight checked-in migrations through `202612290008_outbox` were applied to both local DBs. Restart API after Prisma generation to load its new client.

Latest full run: **25 tests passed** on 2027-01-02. After the additional draft-conflict regression, the focused draft suites passed **3 tests**, and strict typecheck passed. Production build and the full Playwright journey passed: registration/request → intake → assignment → offline save/refresh/recovery/reconnect/sync → warranty → exact approval → reserve/issue → repair/consume → QC → collection. Terminal screen overflow checks passed 360/390/768/1024/1440. Desktop/phone/offline screenshots visually reviewed.

Earlier failed/interrupted runs remain recorded in progress and are not counted as passes. Host memory exhaustion required webpack/one worker, a single-process browser runner, native cmd.exe and project-local PostgreSQL shared_buffers=32MB/max_connections=30. No user applications/global configuration were changed. Keep heavy checks sequential. Standard Playwright multi-process runner still encountered OOM on this host; the same assertions passed through the lower-memory runner.

On 2027-01-02 an app update interrupted a focused identity test. Its process/output is unavailable, so no result is claimed. PostgreSQL was stopped by the update; restarting the local launcher is in progress. Verify connectivity before tests.

## Git and unfinished work
Project: `E:\projects dev\casetrack`; branch `main`.
Remote: https://github.com/ritik-raj-mehta/casetrack.git (user supplied). Privacy has not been independently verified. Existing Git identity preserved; no global config changes, no force pushes.

Completed tracking commits: 59ed37a workspace; 4667227 architecture; cab5fb7 foundation; 719ab9d identity; c2e9d9e assets/intake; 3fdd17b inspections/evidence; cdbb7f1 estimates; 371026d stock; e8da42e execution; **5727585 notifications**. All reported successful pushes have tool evidence. Latest completed/pushed commit: 5727585.

Current commit: customer/organisation administration. Migration 202701020009_administration applied dev/test. Ten focused admin/outbox/identity tests, strict typecheck, production build and extended browser journey passed. Staff/settings and customer registration UI inspected. Previous completed/pushed commit c7e985a (reports/audit). No unrelated user work exists in the inspected tree.

## Limits and documentation
No configured recovery/invitation email or hosted private storage. In-progress scope revisions are blocked; pre-execution revisions need fresh approval. Annotation saves remain online. Production offline refresh, reports/admin and final hardening remain unfinished. No live URLs, deployment/account-plan checks or production availability claims.

Read docs/plan.md, docs/progress.md, docs/architecture.md, docs/domain-model.md, docs/permissions.md, docs/repair-state-machine.md, docs/threat-model.md, docs/security.md, docs/offline-drafts.md and docs/known-limitations.md. Hosting guide/prompt still need preparation; do not execute hosting during development.
