# Administration and customer accounts

Owners manage predefined staff roles and active memberships with recent authentication. The final active owner is protected transactionally. New public accounts are customers; staff access requires an owner to promote an existing account. Email invitations/recovery stay unavailable until a safe delivery channel is configured; no public token workaround exists.

Each membership has a private contact profile and version. Users can change their phone and choose in-app notifications or none; pending delivery checks the current preference. Existing case timelines remain available. Profile writes cannot name another user/organisation, and stale writes conflict. Customers can explicitly join another open organisation as customers, then sign in using that slug; histories stay isolated.

Organisation name, registration availability, supported two-decimal currency and IANA timezone are owner controls. PostgreSQL/Intl both validate the timezone. Currency cannot be reinterpreted after any estimate/part exists. Settings use version checks and idempotent request keys. Policy/template publication creates a new immutable version; technical users choose a template version, and a saved draft retains its source template.

Platform operators receive audited aggregate operational metadata and bounded failed-job diagnostics. They may retry a failed job with a reason; they cannot alter its message/recipient or access customer cases/files through that role. Cross-organisation retries are audited in both operational and affected-tenant history. The synthetic platform account uses a separate closed-registration organisation; it is not created through customer registration or ordinary owner role editing.
