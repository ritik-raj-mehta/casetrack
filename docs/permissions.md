# Permission matrix

All operations require active session membership. Unknown operations deny access. Platform operators have no automatic customer-content access.

| Operation | Customer | Reception | Technician | Inventory | Manager | Owner | Auditor |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Read cases/files | Own | Centre | Assigned | Centre operational | Centre | Centre | — |
| Register/request | Own | Centre | — | — | Centre | Centre | — |
| Intake/handover | — | Yes | — | — | Yes | Yes | — |
| Assign/warranty/publish | — | — | — | — | Yes | Yes | — |
| Inspect/work/QC | — | — | Assigned | — | Yes | Yes | — |
| Estimate decision | Own only | — | — | — | — | — | — |
| Stock mutations | — | — | — | Yes | Yes | Yes | — |
| Reports | — | — | — | Stock only | Yes | Yes | — |
| Staff/settings | — | — | — | — | — | Recent auth | — |
| Audit | — | — | — | — | Yes | Yes | Yes |

Owner cannot forge customer approval. Membership edits lock the organisation before counting owners. Endpoints whitelist fields. Audit excludes credentials and private evidence. CSV exports use list scope and formula escaping.
