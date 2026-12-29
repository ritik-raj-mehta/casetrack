# Estimates

Published versions and lines have no edit endpoint. Publication calculates totals on the server and requires a recorded warranty review. A new version pauses the case for customer approval. Only the owning authenticated customer can decide; staff roles never inherit that power. Decision names the exact latest version, checks expiry and case version, and is atomic with event/audit. Duplicate request keys return the original result; changed payload/key reuse conflicts. Prior decisions remain visible.

Expiry is exclusive. Once accepted before expiry, scope remains accepted for execution; expiry is a decision deadline. Decline retains history and awaits a manager revision or return/cancellation. Version one has no payment collection.

Revisions currently allowed before execution (warranty review, approval, awaiting parts). In-progress scope changes require pausing and resolving stock before a revised version can be supported; no unrestricted case-update endpoint exists.
