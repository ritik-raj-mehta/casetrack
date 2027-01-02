# Known limitations (living document)

- Active local development; final browser/security/performance/restore verification is not yet complete.
- Host memory is constrained. The standard multi-process browser runner hit native OOM; the same journey passed with the single-process runner and reduced local PostgreSQL memory. Run heavy checks sequentially; do not count allocation failures as passes.
- No hosting provisioned or deployed. Free-plan terms/account compatibility are deliberately not asserted before a separate hosting request.
- No configured email recovery/invitations, SMS, payments or passkeys/MFA. Customer self-registration and owner role management provide the local demonstration path; no recovery links are exposed publicly.
- Local upload adapter only; hosted uploads must be disabled until durable private storage is verified. Process interruption during file/database coordination can leave orphan files; backup/maintenance procedures must account for them.
- Estimate revisions are supported before execution and require fresh approval. In-progress price/scope changes are blocked; they must not be recorded as unapproved extra work.
- One physical centre per organisation. Lists are bounded (usually latest 100); broader administration/export work remains in progress.
- Annotation saving currently requires online access. Technician inspection/work draft persistence, offline refresh/recovery/reconnect/sync passed a production-browser journey.
- Draft storage is not encrypted or a backup. Browser eviction/removal/profile access can expose or lose drafts. Initial online shell installation is required for offline refresh.
- API process sleeping delays notifications. No exact-time SLA reminder promise or artificial keepalive.
- Audit/ledger application immutability does not protect against database administrators. Development and test use a local superuser; hosted runtime/migration role separation must be configured before deployment.
- Repository privacy has not been independently verified even though the supplied remote accepts tracking pushes.
