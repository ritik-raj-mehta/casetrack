# Security behaviour and verification

Express is the authority. Sessions contain only trusted identity/organisation IDs, authentication version/time and CSRF material in PostgreSQL; browser storage never receives credentials. Login regenerates the session. Cookies are host-only, HttpOnly, SameSite=Lax and Secure in production. Membership and session-version revocation are checked per request. Sensitive staff changes require recent authentication and a transactional final-owner check.

Every mutation requires an exact configured Origin and a session-bound CSRF header. JSON/multipart fields are strict Zod boundaries. Body/file/pixel/query bounds, security headers, non-cacheable API responses, safe errors and request IDs are implemented. Logs avoid request bodies, cookies, credentials and evidence. Parameterized Prisma/raw SQL is used throughout. Production Next CSP currently permits inline framework scripts/styles; it does not permit arbitrary script origins, framing, plugins or unsafe-eval. Nonce-based CSP remains a hardening option.

Tenant/customer/assignment scopes apply to list, detail, files and writes. Case writes recheck membership inside serializable transactions, use expected versions and deduplicate exact request keys. Estimate approval is customer-only and exact-version/current/unexpired. Published estimates, decisions, inspections, policies, annotation layers, stock ledger, QC/work/handover, case events and audit have append-only database triggers. Administrators of the database remain trusted; this is not a tamper-proof audit system.

Private raster files are re-encoded and streamed only after case authorisation. No private attachments or API responses are cached by the service worker. Local drafts are explicitly partitioned and contain no session credentials. Browser-profile access and database/filesystem administrator access remain residual risks.

Verified regressions so far: cross-tenant/customer/assignment substitution, forged role/approval input, CSRF absence, inactive memberships, logout, final owner, stale/duplicate approvals, concurrent intake/stock, duplicate inventory operations, malicious raster formats, private file denial, internal note projection, QC/closure/cancellation, atomic audit/outbox and job retries. Full browser/security review and restore drill remain tracked in progress.

Email recovery/invitations, passkeys/MFA and hosted private storage are not configured. No public recovery links or real payments exist. No legal-compliance or production-readiness claim.
