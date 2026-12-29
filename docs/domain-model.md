# Domain and invariants

| Aggregate | Records and constraints |
| --- | --- |
| Identity | User, Session, Organisation, Membership; unique user/org; role enum defines permissions; final active owner protected |
| Assets | CustomerProfile, Asset, AssetOwnership; tenant-unique serial; explicit ownership |
| Warranty | Immutable WarrantyPolicyVersion, reasoned WarrantyAssessment with reviewer and exception |
| Cases | RepairCase (tenant/customer/asset, version, opaque reference, state, priority, target); public/internal CaseEvent; Assignment history |
| Inspection | InspectionTemplateVersion, versioned Inspection, private Attachment and normalised versioned Annotation layer |
| Estimates | Immutable EstimateVersion/EstimateLine, exact-version EstimateDecision, expiry, server totals |
| Stock | Part balances backed by immutable StockMovement; PartReservation; PartIssue; unique tenant operation key |
| Execution | RepairWorkLog, QualityCheck after latest rework, Handover with accessories |
| Delivery | Notification, leased/retry-bounded OutboxJob with unique source, append-only AuditEntry |

Composite foreign keys prohibit cross-tenant relations. Business history is restricted from deletion; archive records instead. Lists are bounded to 100 with stable ordering. Version conflicts return 409 and preserve drafts. Idempotency keys cannot be reused for a changed payload.

Money: safe bounded integer quantity × unit amount, discount ≤ subtotal, coverage ≤ discounted subtotal, explicit currency. Price OR scope changes require a new approved version. Issuance/consumption references accepted part scope.

Available = usable onHand − active reserved. Receipts/good returns increase usable stock, issues decrease it. Damaged returns never increase availability. Reserve/issue are transactional. Cancellation releases only unissued reservations; all issues require consumption or explicit return. Never replace totals to hide discrepancies.
