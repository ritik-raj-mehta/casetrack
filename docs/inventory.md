# Inventory authority

Usable on hand and reserved are materialized balances maintained only with immutable stock movements in one serializable transaction. A database CHECK requires 0 ≤ reserved ≤ onHand. Receipts are positive; signed adjustments need a reason and cannot invalidate reservations. Available = onHand − reserved. Seed opening stock has an explicit synthetic receipt and never resets existing stock.

Reservations reference the exact approved estimate version and cannot exceed accepted part quantities. Concurrent readers cannot both reserve the final unit. Issuance is separate and decreases both onHand/reserved; one PartIssue per reservation. Consumption requires in_repair and issued stock. Good returns increase usable onHand; damaged returns do not. Both return types resolve the issue, and released reservations cease to count against current scope. All operations require an operation key; retries return the original result, changed key input conflicts.

New estimate versions are blocked while active reservations/issues exist. Cancellation (execution task) must release unissued reservations and require all issued parts to be consumed or returned. No generic balance overwrite endpoint. Inventory page lists up to 100 SKUs; ledger shows latest 100 movements, not an unbounded export.
