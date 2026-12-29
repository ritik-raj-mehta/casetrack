# Testing

Install with `npm ci`. Keep `npm run db:local` running in another terminal (real local PostgreSQL, no containers). `npm run db:migrate` applies checked-in migrations to development only. `npm run db:seed` will create synthetic demonstration records.

- `npm test`: pure domain and HTTP/component tests; controlled dates, no long sleeps.
- `npm run typecheck`: strict API/contracts/web TypeScript checks.
- `npm run build`: regenerate Prisma, bundle native Express, build Next.
- `npm run test:integration`: dedicated runner will enforce loopback `casetrack_test`, apply migrations and run real PostgreSQL regressions. Never use a deployed database.
- `npm run test:e2e`: Playwright core journey, responsive and keyboard tests against an isolated local test database. Browser setup instructions follow implementation.

Tests must prove failures too: cross-tenant/customer/assignment substitution, stale versions/approvals, duplicate part operations, rollback, CSRF and revoked sessions. Do not replace PostgreSQL concurrency tests with mocks. Progress contains actual executed results; commands here describe the intended suite and are not a claim of success.
