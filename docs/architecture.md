# Architecture

```mermaid
flowchart LR
  Browser[Next.js / React / Query] -->|same-origin /api| Proxy[Next rewrite]
  Proxy --> API[Express / sessions / policy / Zod]
  API --> DB[(PostgreSQL / Prisma)]
  API --> Files[Private local images]
  DB --> Jobs[Leased outbox processor]
  Browser --> Drafts[Partitioned Dexie drafts]
```

Express owns authorisation, totals and transitions. Next renders and forwards; it never grants permissions. One centre per organisation initially. Sessions select one membership; identity/tenant come from that trusted context. All case reads use a central scope predicate. Customers see owned cases, technicians assigned cases. Operators have no automatic tenant-content access.

Mutations use serializable transactions with bounded conflict retries and optimistic case versions. Events, audit and outbox commit with source writes. Inventory uses immutable movements and explicit reservations/issues. Random private file names live outside web roots; metadata and bytes require authorisation. UTC storage, organisation timezone for display. Integer minor currency units. Polling first, opportunistic jobs while the server is awake, no exact-time delivery promise. Established express-session/connect-pg-simple and Argon2id; no custom cryptographic protocols.
