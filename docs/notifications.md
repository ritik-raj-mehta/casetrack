# Durable in-app delivery

CaseEvent, AuditEntry and OutboxJob are created in the source transaction. Outbox messages contain only public case text. A native API timer processes up to 10 jobs per cycle while awake. PostgreSQL SKIP LOCKED and expiring 60-second leases allow interrupted work to recover. A token prevents an old lease holder completing a newly leased job. Notification source uniqueness prevents duplicate customer messages, including replay after delivery.

Five attempts maximum, exponential retry delay, safe failure codes and manager-only diagnostics. No email/SMS, no separate paid worker/cron. Sleeping hosts delay notifications; no exact-time promises. Overdue calculations use timestamps and do not depend on this timer. Notification read/list operations require the exact recipient and tenant.
