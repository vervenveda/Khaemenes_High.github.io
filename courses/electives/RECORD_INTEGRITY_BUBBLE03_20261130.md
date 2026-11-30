# Bubble 03 — Learner identity and record integrity

2026-11-30; baseline main 11b7fa78ba088492fb5f7a7cd0d01a7291993206. Bubble 02 merge verified.

Discovery Hall validates the selected learner against the family registry before passport save, export and clear. A detected identity change clears unsaved reflections and quiz state and reloads only the newly selected learner's passport. Existing saved passports are preserved.

Psychology retains its engine and scoped keys, rejects stale and missing identities for academic record mutations, blocks cross-owner or unattributed imports, and requires a full daily review before recording a score. Career retains its key formats and verifies registry membership and page-session ownership before draft, completion and assessment writes; incomplete assessments are rejected. Guest Career drafts may be explicitly exported without learner attribution. Course-owned cache versions are refreshed; no academic record storage is deleted or migrated by deployment.

Synthetic regression tests and a CI workflow are added, including the previous inventory and single-component guards. New tests are not yet executed; browser and offline upgrade behavior, import schema validation/atomic recovery, all inline assessment error states, same-tab learner switching between actions, Career retake evidence and transcript authority still require certification. Existing unattributed records remain untouched and require separate recovery review. Existing repository-wide workflow failures remain outside this PR. Local browser identity is not an authentication or security boundary against a malicious browser user. No course content, mastery threshold, enrollment gate or CSS changed.
