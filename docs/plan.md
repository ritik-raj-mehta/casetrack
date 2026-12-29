# Implementation plan

Each task ends with appropriate tests, UI/diff review, context update, secret inspection, commit and tracking push when a remote is available.

| Phase | Focus | Acceptance |
| --- | --- | --- |
| 0 | Workspace/handover | Inspect tools, ignore secrets, context, Git |
| 1 | Architecture | Domain, roles, transitions, invariants, threats |
| 2 | Foundation/design | Workspace, shared schemas, Prisma, API controls, responsive shell, test tools |
| 3 | Identity | Server sessions, staff/customer roles, tenant isolation |
| 4 | Assets/intake | Registration, ownership, intake, receipts, authenticated QR |
| 5 | Inspection/warranty | Versioned inspection, private images/annotations, review |
| 6 | Estimates | Immutable versions, exact customer decisions, stale checks |
| 7 | Inventory | Ledger, reserve/issue/return, concurrency/idempotency |
| 8 | Execution/QC | Work, controlled transitions, rework, handover |
| 9 | Tracking/jobs | Customer-safe timeline, durable in-app notifications |
| 10 | Offline | Dexie drafts, refresh/sync/conflict/logout safety |
| 11 | Administration | Reports, safe exports, membership controls, audit |
| 12 | UX/performance | Responsive/keyboard review, measurements |
| 13 | Security/recovery | Regression tests, dependency review, restore drill |
| 14 | Hosting preparation | Manual-only guide/config, no provisioning |
| 15 | Portfolio | Screenshots, demo script, honest limitations/handover |

Required acceptance journey: request → intake → assignment → inspection → warranty → versioned estimate → exact approval → reserve/issue → repair → QC → collection → audit.
