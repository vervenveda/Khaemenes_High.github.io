# Bubble 16A — Pre-Algebra certification baseline and residual architecture

Date: 2026-12-01. Baseline main: 89413727ae134b231efdf3f305ea4b73a7b7bb06; PR #343 confirmed merged. Documentation-only checkpoint; no production changes.

## Inventory

| Unit | Permanent HTML lessons | Inspection directories |
|---|---:|---:|
| 00 | 6 | 0 |
| 01 | 6 | 0 |
| 02 | 8 | 0 |
| 03 | 8 | 0 |
| 04 | 8 | 0 |
| 05 | 8 | 0 |
| 06 | 7 | 0 |
| 07 | 8 | 0 |
| 08 | 8 | 0 |
| 09 | 7 | 0 |
| 10 | 8 | 0 |
| 11 | 8 | 0 |
| 12 | 8 | 0 |
| 13 | 5 | 0 |
| Total | 103 | 0 |

Inventory independently verified in two batches after combined request exceeded tool call limit. Migration complete; certification not complete.

## F01 — retain six Unit 00 Markdown curriculum references

All six documents read in full: number foundations, rational/proportional, algebraic reasoning, functions/coordinates, geometry/measurement, data/probability. Unit 00 README explicitly enumerates them. They specify weekly cadence, secure-strand compact path, reasoning corrections, mastery evidence and NAIB refresh/readiness outputs. No Markdown lesson references found in either inspected Unit 00 landing or unit-map.json. Retain as pedagogical reference; do not treat as duplicate runtime.

## F02 — retain diagnostic probe pending broader dependency verification

`courses/mathematics/pre-algebra/units/unit-01/lessons/khaemenes-math-forensic-probe.js` v1.0.0. Opt-in query presence check (`math_audit`; documented usage `?math_audit=1`), DOM diagnostics panel, mutation observer, component visibility, typography, duplicate IDs, overflow, stylesheets and error events. No direct storage or network reporting calls found in source. It mutates diagnostic DOM and observes page text; do not claim total non-mutation or unrestricted privacy guarantee. All six current Unit 01 lesson HTML files checked: zero direct probe references. Repository code search returned zero results even for known existing identifiers, so it is not reliable evidence of absence. Do not delete or reattach probe until broader dependency/history check; parameter is not a production gate bypass.

## Recovered approved inspection method

`workflow/logs/2026/12/2026-12-01-math-administrator-lesson-inspection-protocol.md` and `2026-12-01-math-ins01-canonical-inspection-repair.md`; current `courses/mathematics/lesson-preview.html` source inspected. Existing URL https://vervenveda.com/Khaemenes_High.github.io/courses/mathematics/lesson-preview.html defaults to Pre-Algebra Unit 01 Lesson 01. Other courses selected by documented course query. Isolated demonstration, not authenticated admin portal or bypass. Credential-omitted fetch, temporary in-memory storage, restrictive CSP and script isolation described in existing protocol; current source confirms credential-omitted fetch, memory store and CSP. Arbitrary lesson selection not implemented. Live browser and production gate/persistence tests remain pending. Do not fabricate learner records or add production bypass parameters.

## F03 — Unit 00 alternate landing page (HOLD)

Only Unit 00 retains index2.html among fourteen unit directories. Earlier index.html uses refresher.css; index2.html uses refresher-workspace-v1.css, has noindex and architecture-preview language, and loads newer canonical integrations. Both remain untouched. Course maps reference units/unit-00/; course root loads prealgebra-index2-preview.mjs and its contract, so naming alone cannot establish orphan status. Compare entry, admission, exit routing, learner scope and approved layout before any promotion/deletion; defer gate verification to 16E and CSS ownership to 16C. No authorization inferred to alter routing or style.

## Certification disposition

16A inventory and initial classification PASS; unresolved F02 broader dependency and F03 landing ownership tracked as HOLD, not deletion candidates. Next 16B full lesson curriculum/rubric audit. 16C engine/CSS; 16D assessments; 16E progression; 16F connectivity; 16G browser/retention; 16H final certification. Existing embedded/external map differences tracked from earlier migration. No production lesson, shared runtime, CSS, assessment, mastery gate, storage, or learner data changed. No live browser test performed.

## Owner-directed consolidation — supersedes initial F01/F02 dispositions

Owner approved removing the diagnostic probe and keeping one concise unified lesson plan rather than divergent documents. Consolidate all six Unit 00 Markdown specifications into Unit 00 README.md, with shared cadence, strand-specific objectives, applications, compact paths, correction rules, exit and evidence contracts. Remove the six individual Markdown copies and Unit 01 diagnostic probe. Six canonical HTML lessons remain byte-for-byte unchanged. Direct checks of all six Unit 01 lesson HTML pages, Unit 00 landing pages, course maps, course/units README and course service worker found no probe or removed Markdown runtime references; the former Unit 00 README references are replaced with HTML links. Code search was inconclusive, so repository-wide absence of indirect references is not certified. Existing sandbox lesson-preview.html is retained. F03 alternate landing remains HOLD for gate and ownership audit. Unit 00 lessons use refresher-specific engine/checklist markup rather than standard data-checklist-section markers; evaluate actual equivalent rubric coverage in 16B rather than counting them as missing solely by marker. No production HTML/CSS/gate/assessment/learner record changes.
