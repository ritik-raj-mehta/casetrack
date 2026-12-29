# CaseTrack handover

Last updated: 2026-12-29.

## Purpose and constraints
Persistent warranty/repair management for independent service organisations and customers. Portfolio demonstrations use synthetic data. Required stack: Next.js App Router, React, strict TypeScript, Tailwind, React Hook Form, Zod, TanStack Query; Express, PostgreSQL and Prisma; Vitest, Testing Library, Supertest and Playwright. No containers, paid services or hosting provisioning. Deployment requires a separate request; tracking pushes must not activate deployment.

## Current state
Phase 0: workspace and handover. Empty directory inspected; no ancestor AGENTS.md found. No previous repository/history. Node 22.18.0, npm 11.6.0, Git 2.42.0 and pnpm 11.25.0 available. Git identity exists and was not changed. PostgreSQL/psql and GitHub CLI absent from PATH. No existing work overwritten.

Architecture: Next.js interface → same-origin proxy → Express authoritative API → PostgreSQL. Private local uploads; database-backed sessions, audit and outbox. See docs/plan.md.

Completed: repository initialisation, ignore rules, working agreement and initial handover.
Exact next task: create executable workspace, shared contracts and local PostgreSQL test harness. Architecture/threat model are documented in docs/architecture.md, docs/domain-model.md, docs/permissions.md, docs/repair-state-machine.md and docs/threat-model.md.

## Commands and environment
Install/run/test/build commands pending foundation implementation. No secrets generated. Environment variable names will be listed in docs/environment-variables.md. Migrations: none. Tests: none yet (documentation-only initial task). UI: none yet.

## Git and blockers
Branch: main. Relevant commit: this commit (workspace initialisation).
Remote/repository URL: https://github.com/ritik-raj-mehta/casetrack.git (supplied by user). Task 0 commit 59ed37a pushed successfully. Privacy has not been independently verified. Current task: architecture (this commit).
PostgreSQL: investigate portable local PostgreSQL before integration implementation.
Uncommitted changes: this task's documentation only, staged at commit.
Hosting: no resources created, no deployment, no free-plan/account verification performed.

See docs/progress.md for evidence, docs/plan.md for remaining work.
