# Local verification

Use Node 22.18+ (22 line) or a supported newer LTS, `npm ci`, `npm run db:generate`, and keep `npm run db:local` running in a separate terminal. The native launcher uses loopback PostgreSQL with a bounded development memory budget. No containers or hosted test databases.

| Command | What it verifies |
| --- | --- |
| `npm run typecheck` | Strict API, shared contracts, test and web typing |
| `npm test` | Domain, HTTP headers, image validation, IndexedDB and component tests; PostgreSQL-dependent suites skip |
| `npm run test:integration` | All tests against the dedicated local `casetrack_test` database, after migrations |
| `npm run test:integration -- tests/identity.test.ts` | One focused PostgreSQL suite |
| `npm run test:e2e` | Separate production web build, isolated synthetic fixture, same-origin API proxy and full Playwright journey |
| `npm run test:e2e:runner` | Same browser journey through the standard Playwright runner, with traces on failure; needs more memory |
| `npm run build` | Prisma generation, native API bundle, standard Next production build |

Browser tests use API port 4100 and frontend port 3100. Their production frontend output is `.next-e2e`, separate from normal development. The backend runs in test mode over local HTTP. Production HTTPS cookie behaviour still needs its explicit security/hosting checks.

Both test runners reject non-loopback URLs and databases not named `casetrack_test`. Browser setup creates a new synthetic organisation and generated credentials under ignored `.local/e2e-accounts.json`. It does not reset deployed or development data. Test-only rate-limit rows are cleared between suites. Fixture records can accumulate in the isolated database.

The browser journey registers a product, submits a request, records reception intake, assigns a technician, saves an inspection offline, refreshes into local recovery, reconnects and syncs, reviews warranty, publishes an exact estimate, approves as customer, reserves/issues a part, repairs/consumes it, records QC and confirms collection. It checks the terminal screen at 360/390/768/1024/1440px. Screenshots are synthetic and saved under `.local/screenshots`.

`npm run test:e2e -- --skip-build` may reuse an already successful build after a **test-only** change. Never use it to validate changed frontend code. Run heavy checks sequentially on memory-constrained machines. Native allocation failures and interrupted runs are not passes; actual results belong in progress/context.

Coverage includes denied tenant/customer/assignment substitution, forged role/approval input, CSRF, revoked membership/session, stale versions, duplicate commands, last-unit reservation races, issue/return retries, rollback, private bytes, malicious formats, internal-note projection, QC/rework/closure, cancellation stock resolution, atomic event/audit/outbox and controlled-time retry behaviour. Browser traces and backups may contain sensitive synthetic session material; keep them ignored and do not publish them.
