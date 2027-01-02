# Progress and verification

## Task 2 — executable foundation (2026-12-29)
- Added npm workspace, Next 16.5.3/React 19.3.1, Express, shared Zod/domain helpers, strict TS, Prisma 7.10.1, native local PostgreSQL 18.7, lockfile and test tooling.
- Initial migration applied to local development DB. Sandbox-started child DB was unreachable; restarting launcher outside sandbox isolation resolved it. No remote DB substituted.
- Verified: Prisma generation, strict typecheck, 4 unit/HTTP tests, Express bundle and full Next production build.
- Playwright Chromium: 390×844 foundation page renders, no horizontal overflow; screenshot inspected.
- npm audit initially found 6 advisories; upgraded sharp and compatible scoped overrides for effect/mysql2/esbuild; subsequent install audit: 0 vulnerabilities.
- Foundation is deliberately small; authentication and business flows remain next. Architecture commit 4667227 pushed successfully.

## Task 1 — architecture (2026-12-29)
- Defined domain aggregates, tenant relationships, permission matrix, controlled lifecycle, money/stock/version invariants and threat model before sensitive code.
- Reviewed state transitions against required demo and approval/inventory failure cases. Runtime tests are not applicable to documentation.
- Task 0 commit 59ed37a pushed successfully to origin/main. Repository privacy remains unverified.

## Task 0 — workspace (2026-12-29)
- Inspected project: empty, no repository, no applicable ancestor AGENTS.md.
- Checked Node 22.18.0, npm 11.6.0, pnpm 11.25.0, Git 2.42.0.
- Existing Git identity preserved; credential helper is manager.
- PostgreSQL/psql and gh not on PATH; no PostgreSQL installation directory found.
- Created ignore rules before secrets, context, working agreement and plan.
- Checks: documentation and ignore diff reviewed; no runtime tests applicable.
- User supplied https://github.com/ritik-raj-mehta/casetrack.git; connected origin and verified no remote branches. Privacy not independently verified. Initial push follows commit.

## Task 3 — identity (2026-12-29)
- Argon2id accounts; opaque PG sessions with login rotation, 8h expiry, logout/revoke; host-only HttpOnly/SameSite cookies; production Secure requirement.
- Session-derived membership checked on every operation, exact-origin CSRF, PG rate limiter, request IDs/safe errors, owner/recent-auth staff controls and final-owner lock.
- Migration applied dev/test. Synthetic seed creates local accounts with ignored random credentials. No email recovery/invitation service configured.
- Checks: strict typecheck/full build pass; 7 tests pass (3 real PG identity regressions), browser login via Next proxy passes at 390px without overflow. Restart after Prisma regeneration required.
- UI login uses RHF/Zod and TanStack Query. No business features claimed yet. Previous commit cab5fb7 pushed.

## Task 4 — assets, requests and intake (2026-12-29)
- Tenant-scoped composite asset/case relationships; product ownership; request retry deduplication; bounded search/filter/pagination; reception intake, assignment history, safe timeline and printable receipt.
- Serializable/versioned case command helper, transactional audit/event and permission recheck. Customer, tenant and assignment substitutions deny access.
- 10 tests pass including concurrent intake (one success, one conflict, exactly one audit/event). Typecheck and API bundle pass.
- Browser screenshots reviewed desktop/mobile; all five requested widths pass page-overflow check. Fixed a visually hidden table header causing overflow; mobile now shows product and status together.
- Previous identity commit 719ab9d pushed. Inspection/warranty/private evidence are next.

## Task 5 — inspection, warranty, evidence (2026-12-29)
- Added immutable inspection/template and warranty-policy/assessment records, checklist matching, safe summaries and reasoned manual exceptions.
- Private JPEG/PNG/WebP decode, 5 MB/16 MP/8000px limits, WebP re-encode/metadata stripping; authorise every byte request; separate versioned normalised SVG annotation layers, keyboard coordinate entry. Opaque authenticated case QR.
- 13 tests pass: image format/dimension rejection, stripping, private access denial, internal note projection and warranty boundary/exception. Strict typecheck and five-width UI review pass.
- Fixed hidden-directory sendFile handling; test-only rate limits reset between isolated runs. PG driver emits a deprecation warning during transaction batching (no test failure).
- Previous c2e9d9e pushed; estimates next. Browser-storage drafts and QR scanning remain later tasks.

## Task 6 — immutable estimates (2026-12-29)
- Server-calculated integer totals, explicit currency, immutable versions/lines, exact latest unexpired customer decisions and preserved history.
- Publication pauses for fresh approval. Staff approval forgery and stale versions reject. Request-key retries create one decision. Database history triggers guard published records and evidence layers.
- 15 tests pass, strict typecheck passes; case detail estimate section included in responsive review. Prisma nested writes inherit tenant keys; removed redundant nested orgId found by integration test.
- Previous 3fdd17b pushed. Part-linked estimates and stock-backed execution follow next; no payments.

## Task 7 — stock ledger and concurrency (2026-12-29)
- Tenant-linked parts, approved-scope reservations, separate issues/resolutions, receipts, signed reasoned adjustments, release, low-stock display and immutable ledger.
- Database nonnegative/reserved constraints; serializable last-unit protection; revisions blocked while stock unresolved; damaged returns do not increase usable stock.
- 18 tests pass; typecheck passes. Real PG tests cover last-unit race, receipt/issue/return retries, negative adjustment rollback, reconciliation and history rewrite rejection.
- Inventory UI and case controls connected to saved records. Previous cdbb7f1 pushed. Execution/QC/handover next.

## Task 8 — repair, QC/rework and collection (2026-12-29)
- Approved-scope start/work logs, required issued parts, resolution before QC, checklist QC with new rework cycles, collection/accessory confirmation and terminal history protection.
- Cancellation releases unissued reservations atomically and blocks unresolved issued parts. Immutable work/QC/handover triggers.
- Assignment board, technician workbench and QC queue connected to authorised cases.
- 20 tests pass, strict typecheck passes. Real PG journey covers repair through failed QC/rework/passed QC/collection and rejects premature/terminal writes. Cancellation return/release tested.
- Browser review passes all requested widths plus inventory/detail. Previous 371026d pushed; outbox next.

## Task 9 — durable in-app notifications (2026-12-29)
- Atomic event/audit/outbox; PostgreSQL SKIP LOCKED/token leases, expired-lease recovery, five attempts/backoff, safe failure diagnostics and unique notification source.
- Customer/tenant-recipient scoped notification read/list; manager job diagnostics. Native process timer only, no exact-time delivery or email promise.
- 23 tests pass including rollback consistency, delivery replay/lease recovery and bounded failure under controlled time. Mobile notification UI passes no-overflow; fixed duplicated page content in breadcrumb and refactored shell routing for reviewability.
- Previous e8da42e pushed. Offline drafts next.

## Task 10 — drafts (implementation, verification blocked)
- Implemented partitioned Dexie drafts, durable-save status, original-version preservation, exact retry keys, reconnect/server checks, offline note recovery, discard/navigation/logout safety, public-shell-only service worker.
- Unit run: 9 passed, 16 PG-dependent tests skipped. Includes reopen/partition persistence and Testing Library check that local-save acknowledgement waits for IndexedDB completion. Strict typecheck subsequently passed after adding JSX/DOM iterable typing for component tests.
- Full rerun did NOT pass: worker native OOM plus identity assertion failures in the same low-memory run. Earlier full 23-test baseline remains the last successful full run. Production offline refresh not yet verified.
- Next development server also hit native allocation failure. Host ~440 MB free RAM of 8 GB. Asked user to free memory; did not close user applications. Configured webpack/two workers for subsequent verification. No code committed as a completed offline feature yet.

## Task 10 — verified and completed (2027-01-02)
- Resumed after app update; checked interrupted state before retries. Focused identity passed, then all 25 tests passed. Additional conflict-preservation regression and persistence/save UI suites passed 3 focused tests; strict typecheck passed.
- Production frontend build and full Playwright journey passed through collection, including offline save, refresh, local recovery, reconnect and sync. All five responsive widths passed; screenshots reviewed.
- Browser verification found/fixed offline paused identity-query startup, stale-version feedback, and mobile grid overflow. Test locators use semantic roles for selects/restored textareas, and wait for prior mutation refreshes.
- Memory pressure was addressed within the project: webpack/one worker, 32 MB PostgreSQL shared buffers/30 connections and a single-process browser harness. No user apps/global settings changed. Standard Playwright runner remains available for larger hosts.
- New browser data/credentials/builds/screenshots remain ignored. Next-generated environment declaration is ignored instead of committing build-specific generated paths. This task is ready for its reviewed tracking commit; reports/admin next.

## Task 11a — reports, exports and audit (2027-01-02)
- Implemented bounded tenant-scoped operational reports, business-timezone date boundaries, state/workload/overdue/repeat/consumption/decision measures and defined phase/turnaround timing.
- CSV uses the same authorised filters and neutralises formula prefixes. Auditor explorer is tenant-scoped, paginated and excludes credential/private-evidence content.
- Five focused tests passed (timezone boundaries/defaults, timing, formula protection, export/role/tenant restrictions). Production build and full Playwright journey including manager reports and auditor history passed; screenshots reviewed.
- Previous dc04061 committed/pushed offline drafts. Staff/settings/profile/version UI and QR scanning remain next.

## Task 11b — customer and organisation administration (2027-01-02)
- Added private versioned contact preferences, notification opt-out, customer registration/join UI, owner staff/settings screens, closed registration, currency locks and immutable policy/template publication controls.
- Saved inspection drafts retain their original selectable template version. Platform operators receive audited metadata/failed-job retry controls, with no case/file permission.
- Migration 202701020009_administration applied locally to dev/test. Ten focused administration/outbox/identity tests passed; strict typecheck and production build passed.
- Extended Playwright journey passed staff/settings and customer registration in addition to the complete repair/offline/report/audit journey. Settings screenshot reviewed.
- Previous c7e985a pushed. QR/history/receipt and final security/recovery/performance/handover remain.
