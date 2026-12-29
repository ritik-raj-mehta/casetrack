# CaseTrack handover

Last updated: 2026-12-29.

## Purpose and constraints
Persistent warranty/repair management for independent service organisations and customers. Portfolio demonstrations use synthetic data. Required stack: Next.js App Router, React, strict TypeScript, Tailwind, React Hook Form, Zod, TanStack Query; Express, PostgreSQL and Prisma; Vitest, Testing Library, Supertest and Playwright. No containers, paid services or hosting provisioning. Deployment requires a separate request; tracking pushes must not activate deployment.

## Current state
Phase 0: workspace and handover. Empty directory inspected; no ancestor AGENTS.md found. No previous repository/history. Node 22.18.0, npm 11.6.0, Git 2.42.0 and pnpm 11.25.0 available. Git identity exists and was not changed. PostgreSQL/psql and GitHub CLI absent from PATH. No existing work overwritten.

Architecture: Next.js interface → same-origin proxy → Express authoritative API → PostgreSQL. Private local uploads; database-backed sessions, audit and outbox. See docs/plan.md.

Completed: repository initialisation, ignore rules, working agreement and initial handover.
Current phase: notifications complete (this commit). Exact next task: partitioned IndexedDB technician drafts, refresh/conflict/reconnect/logout safety. Architecture/threat model are in docs/architecture.md, docs/domain-model.md, docs/permissions.md, docs/repair-state-machine.md and docs/threat-model.md.

## Commands and environment
Commands: npm ci; npm run db:local (keep running); npm run db:migrate; npm run dev; npm run typecheck; npm test; npm run build. Environment variable names only: DATABASE_URL, TEST_DATABASE_URL, SESSION_SECRET, APP_ORIGIN, PORT, NODE_ENV, UPLOAD_DIR, UPLOADS_ENABLED, TRUST_PROXY_HOPS, API_INTERNAL_URL. See docs/environment-variables.md.
Migrations: 202612290001_foundation applied to local development PostgreSQL 18.7. Portable launcher generates ignored random credentials. Local processes must run outside this session's sandbox process isolation to remain reachable.
Verified: Prisma generation, strict typecheck, 4 Vitest tests, API bundle and Next production build pass. Browser 390px heading/no-overflow check passed; screenshot .local/foundation-mobile.png visually inspected. npm audit reports zero vulnerabilities after scoped patched overrides and sharp 0.35.6. No business workflow exists yet.

## Git and blockers
Branch: main. Relevant commit: this commit (workspace initialisation).
Remote/repository URL: https://github.com/ritik-raj-mehta/casetrack.git (supplied by user). Task 0 commit 59ed37a pushed successfully. Privacy has not been independently verified. Current task: architecture (this commit).
PostgreSQL: project-local PostgreSQL 18.7 running on loopback port 55432; separate casetrack_dev/casetrack_test. Wrapper pinned to 18.7.0-beta.19 (wrapper prerelease packaging; stable DB binaries). No hosted database.
Uncommitted changes: this task's documentation only, staged at commit.
Hosting: no resources created, no deployment, no free-plan/account verification performed.

See docs/progress.md for evidence, docs/plan.md for remaining work.

Identity evidence: migration 202612290002_identity applied to dev/test. Seven tests passed including 3 PostgreSQL identity regressions; typecheck and full build passed. Browser login/proxy cookies/no overflow at 390px passed after restarting API to load generated Prisma. Seed credentials live only in ignored .local/demo-accounts.json. Foundation cab5fb7 pushed. Recent auth required for staff changes; self-registration is customer-only; recovery delivery disabled.
Task 4 evidence: migration 202612290003_cases applied dev/test; 10 tests pass including cross-tenant/customer/assignment denial and concurrent intake atomicity. Strict typecheck/API bundle pass. UI register/detail visually reviewed; overflow checks passed 360/390/768/1024/1440px. Previous identity commit 719ab9d pushed. Six synthetic seed requests, no invented metrics. QR support remains to implement.
Task 5: migration 202612290004_inspections applied dev/test. 13 tests pass, typecheck passes. Private raster decode/re-encode/metadata stripping, authorised bytes, separate normalised annotation layers, policy/template versions, customer-safe diagnosis projection and authenticated opaque QR generation implemented. New uploads disabled with UPLOADS_ENABLED=false. Last completed commit c2e9d9e pushed.
Task 6: migration 202612290005_estimates applied dev/test, immutable history triggers included. 15 tests pass, strict typecheck passes. Estimate version publication/server totals, customer-only exact current/unexpired decisions, retry deduplication and version history implemented. Part-linked lines await inventory task; execution-time revisions currently disallowed. Previous 3fdd17b pushed.
Task 7: migration 202612290006_inventory applied dev/test; 18 tests pass and typecheck passes. Ledger/reservation/issue/consumption/good/damaged-return/release/adjustments, bounded stock UI, part-linked accepted estimate scope, immutable movement trigger and balance constraints. Last-unit race and duplicate operations verified. Previous cdbb7f1 pushed.
Task 8: migration 202612290007_repairs applied dev/test; 20 tests pass, strict typecheck passes; responsive review passes all five widths and inventory/detail. Approved-scope work, issued-part prerequisites, work logs/blockers, failed-QC cycles, current-cycle QC, collection/accessory confirmation, stock-safe cancellation and immutable terminal history implemented. Assignment board/workbench/QC screens added. Previous 371026d pushed.
Task 9: migration 202612290008_outbox applied dev/test; 23 tests pass. Source event/audit/outbox atomicity, expiring token leases, bounded retries, safe diagnostics and unique in-app delivery implemented. Mobile notifications page checked after breadcrumb fix. Previous e8da42e pushed. No email service or external worker created.
