# SCI9-AV02 — Shared Monte Carlo engine integrity

PR #399 verified merged. Existing courses/shared/monte-carlo-assessment-v1.js patched in place from 1.3.0 to 1.3.1. Selection now prefers unseen/nonprevious, then seen/nonprevious, then repeats, within existing quotas. New sessions expose retakeOverlap. Storage writes verify readback; complete reports persisted/conflict; newAttempt returns actual persistence result; isActive rejects submitted sessions. Existing API names and storage keys retained.

Added tests/sci9-av02-monte-carlo.test.mjs covering 100 consecutive forms, balanced options, quotas, resume, stale/duplicate completion, silent storage failure, unavoidable overlap, fixed ordering. Tests authored, not executed in this environment. Remote patch readback inspected.

Limitations: callers may ignore persistence/conflict results; cross-key score/session atomicity and failed openSession handling remain unresolved. Shared consumers require regression before merge. Existing historical records and page styles untouched. Next SCI9-AV03/04: fill quota shortages and independently verify science content; complete caller-level persistence checks in AV05. No replacement runtime.
