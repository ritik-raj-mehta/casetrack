# Threat model — defined before sensitive implementation

Assets: sessions, private customer/evidence data, estimate scope, stock and history. Boundaries: browser/API, API/database, image parser/storage, offline/server, worker/outbox. Threat actors: unauthenticated callers, malicious customers, compromised staff, accidental concurrent operators.

| Threat | Mitigation and regression |
| --- | --- |
| Cross-tenant/ownership substitution | Session-derived tenant, composite FK and scoped predicates; ID-substitution tests |
| Unassigned technician | Assignment predicate on reads/files/writes; reauthorise draft sync |
| Privilege escalation | Strict schemas, role gates, recent auth, locked final-owner check |
| Forged/stale approvals | Customer-only exact current immutable version, expiry, transaction, preserved decisions |
| Malicious/private files | Decode actual raster signature, byte/pixel bounds, metadata-free re-encode, random private path, authorised stream |
| Session theft/fixation | Argon2id, regenerate at login, PG opaque session, HttpOnly, host-only, SameSite Lax, Secure HTTPS, expiry/revoke |
| CSRF/XSS | Exact origin plus session CSRF on mutations, no wildcard credentialed CORS, CSP, React escaping |
| Credential stuffing | Durable database limiter, generic errors, bounded bodies/queries |
| Stale offline writes | User/org partition, expected version, assignment check, idempotency, preserve conflicts |
| Concurrent stock | Serializable transaction, balance checks, reserve/issue/return ledger; last-unit race test |
| Audit leakage/modification | Restricted safe projection, append-only application path and DB trigger |
| Outbox duplication/crash | Atomic enqueue, unique notification source, expiring lease, bounded retry/diagnostics |
| Data loss | Local backup/restore drill, isolated test DB, no destructive deploy resets/durable hosted filesystem |

Residual risks: browser-profile access can reveal drafts; explain storage risks and clear on logout. DB/filesystem administrators remain trusted. Ordinary audit is not tamper-proof. No compliance or production-availability claim. Recovery/email stay disabled until safe delivery exists; never expose recovery links publicly.
