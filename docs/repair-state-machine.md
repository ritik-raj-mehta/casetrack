# Repair lifecycle

| From | To | Actor / required evidence |
| --- | --- | --- |
| submitted | awaiting_intake | Reception/manager/owner acknowledgment |
| submitted, awaiting_intake | received | Reception/manager/owner: condition, accessories, consent |
| received | under_inspection | Manager/owner: active technician assignment |
| under_inspection | awaiting_warranty_review | Assigned technician/manager: inspection and safe summary |
| awaiting_warranty_review | awaiting_estimate_approval | Manager/owner: reasoned warranty assessment and published estimate |
| awaiting_estimate_approval | awaiting_parts | Owning customer: accept latest unexpired estimate |
| awaiting_parts | in_repair | Technician/manager: approved scope, required parts issued |
| in_repair | quality_check | Technician/manager: work log, issued stock resolved |
| quality_check | in_repair | Technician/manager: failed QC with rework reason |
| quality_check | ready_for_collection | Technician/manager: passing QC after latest repair |
| ready_for_collection | closed | Reception/manager/owner: collection/accessory confirmation |
| Active before ready | unrepairable | Manager/owner: reason and resolved stock |
| Active | cancelled | Reception/manager/owner: reason, release reservations, resolve issues |

Estimate rejection is recorded; manager revises or arranges cancellation/return. Publishing revisions pauses chargeable work for fresh approval and is forbidden after QC/closure. No endpoint accepts arbitrary state changes. Terminal histories cannot reopen; repeat repair is a new linked request. Every write checks expected version and commits event/audit/outbox. Public summaries never include internal notes. No payments.
