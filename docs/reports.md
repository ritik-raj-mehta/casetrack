# Report definitions

The source cohort is cases opened between inclusive business dates in the organisation timezone. PostgreSQL converts date boundaries to UTC before comparing timestamps. Reports and exports require manager/owner permission and always filter the session tenant. Maximum cohort is 1,000; larger requests fail with a request to narrow dates, rather than silently truncating metrics.

Current state counts include cancellations. Overdue uses target timestamps and excludes closed/cancelled/unrepairable, without a scheduled marking job. Workload counts open cases by current assignee. Repeat requests mean additional non-cancelled/non-unrepairable requests on the same asset within the selected cohort. Parts consumed come from immutable consume movements for those cases.

Turnaround starts at recorded reception and ends at collection/closure. Cancelled/unrepairable cases are excluded. Active-phase elapsed time includes inspection, repair and QC; waiting includes other phases and explicit blockers until the next repair work update. This is occupancy time, distinct from recorded labour minutes. Cases without reception evidence do not contribute timing; coverage counts are shown. Estimate acceptance counts immutable versions with a decision, with undecided versions excluded from its denominator.

CSV applies the same scope/date filters, quotes delimiters/newlines/quotes and prefixes formula-like cell values with an apostrophe. Exports contain private operational data and require authentication; responses are not cached.
