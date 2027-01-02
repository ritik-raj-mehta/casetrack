# Technician drafts

Inspection and work-note forms use Dexie/IndexedDB keyed by organisation, user, case and kind. Save is explicit and awaited before “saved locally”. Raw fields, exact payload, original server version and operation key survive refresh. No password, session cookie/token or attachment bytes enter IndexedDB. The sessionStorage pointer contains only the last user/organisation IDs for offline recovery in that tab; it grants no server authority.

Reconnect validates the session/user/organisation and fetches the scoped case (rechecking assignment). Version conflicts keep the draft for manual review, with no silent rebase or overwrite. Server rechecks permissions/version transactionally at sync. Exact saved operation keys deduplicate a replay after a lost response. Editing the payload generates a new key. Only successful server sync removes a draft.

Unsaved edits warn on workspace navigation/page unload. Logout warns before discarding pending work, clears that user's drafts and pointer before revoking the server session. Browser storage may be cleared/evicted, unavailable or accessible to someone controlling the profile; it is not an encrypted vault or backup. Keep real customer data out of portfolio demos.

Production service worker caches only the public static root shell and fingerprinted Next static files. `/api/*`, session responses and private evidence are never cached. Initial online visit is required. Offline refresh presents a local recovery screen with editable notes and preserved checklist/scope choices. Reconnect and sign in to review/sync. Development mode intentionally does not install a service worker. No offline approvals, stock mutations, warranty decisions, closure or permission changes. Annotation layers currently require online saving.
