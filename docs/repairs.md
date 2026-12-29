# Execution, quality and handover

Work starts only against a customer-approved current estimate. Every approved part quantity must be issued. Work logs reference an exact scope line and distinguish repair action from blocker, active minutes, internal notes and customer-visible summary. Minutes are operational time, not an extra charge. New chargeable work cannot be added through work logs.

Submission for QC needs a repair action in the current repair cycle, no unresolved issues and no unissued reservations. Required QC checks are power, functional and safety. A pass requires all three; a failure needs an actual failed check plus a reason. Failed QC creates a new repair cycle, so earlier work cannot be reused as evidence of rework. History remains immutable.

Collection requires ready_for_collection, passing QC for the current cycle, resolved stock, named collector, explicit accessory return and collection confirmation. Only reception/manager/owner can confirm handover. Terminal records cannot accept further ordinary commands; repeat repairs are new requests on the same asset.

Cancellation/unrepairable decisions require a reason. Unresolved issued stock blocks the transition; unissued reservations release transactionally with ledger entries. No automatic good-stock return for damaged parts. No real payments.
