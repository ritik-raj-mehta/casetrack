# Environment

Keep `.env` ignored at repository root. `npm run db:local` creates local random database/session credentials, never printed. For web-only configuration use `apps/web/.env.local` (also ignored). Never put secrets in `NEXT_PUBLIC_*`.

| Name | Purpose |
| --- | --- |
| DATABASE_URL | Development/demo PostgreSQL connection; bounded 8-connection application pool |
| TEST_DATABASE_URL | Separate loopback PostgreSQL database named casetrack_test; integration runner refuses anything else |
| SESSION_SECRET | At least 48 random characters, rotate with session revocation |
| APP_ORIGIN | Exact browser origin (no trailing slash), CSRF/origin enforcement |
| PORT | Express native Node port; default 4000 |
| NODE_ENV | development/test/production; production requires HTTPS |
| UPLOAD_DIR | Private local development raster storage |
| UPLOADS_ENABLED | false for hosted demo without verified durable private storage |
| TRUST_PROXY_HOPS | 0 local, at most 1 only after inspecting host topology |
| API_INTERNAL_URL | Next server-only rewrite destination; no browser credentials in URL |
| NEXT_BUILD_DIR | Optional server-only build output directory; browser tests use .next-e2e |

Provider account/plan checks are deferred to separately authorised hosting. No remote database is used for local tests.
