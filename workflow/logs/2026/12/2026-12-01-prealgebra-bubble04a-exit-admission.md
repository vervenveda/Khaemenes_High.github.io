# Pre-Algebra Bubble 04A — Unit 00 exit admission

UTC date: 2026-12-01. Prior checkpoint: merged PR #315.

## Finding and repair
The canonical course entrance returned exit-review even after an 80% exit pass. Existing Unit 01 dashboard already recognizes the exit record. The entrance now checks the active learner's scoped readiness and exit evidence plus six scoped weekly records (practice and quiz each >=80), completed diagnostic corrections, and a consistent qualifying 30-item Form A/B exit attempt matching the saved best percentage. No readiness record is rewritten. Existing evidence is preserved; incomplete/unverifiable evidence remains on hold.

Only the existing entrance contract and entrance module are edited. No HTML, CSS, layout, curriculum, assessment bank/scoring, service worker, shared runtime, or learner data changes. No new runtime layer.

## Verification
Executed the patched branch admission function against 12 synthetic cases: valid prep, no learner, wrong learner, missing diagnostic, incomplete corrections, missing week, low quiz, no attempt, inconsistent score, failed exit, direct 36-week route, string score. All passed. A thirteenth synthetic unit-state check confirmed only the initial lesson opens with no subsequent mastery. Entrance module syntax and scoped week reads checked. Browser/device/offline verification and downstream direct-link gate parity remain outstanding; no live student data was accessed. Legacy records without qualifying attempt detail remain preserved but require review.

Next: Unit 02 eight-lesson pairing, with no approved presentation changes.
