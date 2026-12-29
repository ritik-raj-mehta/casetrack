# CaseTrack working agreement

1. Read CONTEXT.md, docs/plan.md and docs/progress.md before changes.
2. Inspect Git status and recent commits; verify handover claims against files.
3. Preserve existing work. Continue the next unfinished task in focused changes.
4. Follow implement → test → inspect UI/diff → update context → stage related files → inspect for secrets → commit → push.
5. If a push is blocked, keep local commits, record the blocker and continue independent work. Never invent a remote or force push.
6. Keep deployment manual. Do not provision hosting without a separate hosting request.
7. Zero spend: no paid resources, trials, cards, upgrades, artificial keepalive traffic or purchases.
8. No Docker or Kubernetes. Use local PostgreSQL; never silently substitute a hosted database. Tests use an isolated local test database only.
9. Express owns business rules. Use tenant-scoped relationships, authenticated ownership/assignment checks, transactions and version checks.
10. Use synthetic data. Never commit secrets or private customer records. Update context before yielding.
