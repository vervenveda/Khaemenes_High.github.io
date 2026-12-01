# Bubble 16B — Pre-Algebra curriculum and rubric audit

Date: 2026-12-01. Pinned main baseline: `9d28f2eda8fb881a2231a0072fae4851eadfc53e` (PR #344 merged; main rechecked before submission). Documentation only. Static inspection completed across 103 permanent HTML lessons, Units 00–13, in successive batches. No changes to production lessons, curriculum maps, CSS, engines, assessment banks, mastery gates, learner storage or capstone pacing.

## Scope and method

Unit 00: read all six refresher HTML lessons, unit map and refresher engine. Inspect actual instructional sections and weekly cadence rather than requiring standard adapter markers. Units 01–13: inspect every lesson listed in its external unit map, parse LESSON_DATA and embedded fallback objects, account for separately assigned quick_checks/reading_sections or authored reading cards, compare titles/objectives/vocabulary IDs against external map and dictionary, count explicit rubric markers, examples and instructional fields, check option indexes/explanations, and identify direct game URL patterns. Compare embedded/external maps by serialized values; for Units 06–13 identify differing or missing top-level fields. Unit 13 additional field-level comparison. Counts are structural indicators, not a mathematical proof of all answers, quality certification, or runtime tests. Original failed Units 03–04 batch was retried successfully in smaller increments. Unit 00 Week 05 uses a middle dot rather than em dash in its five Reading Room session headings; manual inspection confirmed all five.

| Unit | Lessons inspected | Explicit standard markers | Formative checks | Scored practice | Findings |
|---|---:|---|---:|---|---|
| 00 | 6 | Refresher-specific | 30 | 20 practice + 10 quiz per week (engine specification) | F04; six review items, fourteen authored instructional accordions per lesson |
| 01 | 6 | 65/72 | 24 | 120 | F05: L01 five explicit markers; all twelve authored rubric headings present. F06: L03/L05 vocab assignments differ |
| 02 | 8 | 96/96 | 32 | 160 | F07: L01–05/L08 objectives and vocab assignments differ; L01–07 vocabulary fallback differs. F08: reading depth |
| 03 | 8 | 96/96 | 32 | 160 | F09 map inequality |
| 04 | 8 | 96/96 | 32 | 160 | F09; F10 L06–08 no direct game URL pattern |
| 05 | 8 | 96/96 | 32 | 160 | F09 |
| 06 | 7 | 84/84 | 28 | 140 | F09 support_resources missing; practice differs |
| 07 | 8 | 96/96 | 32 | 160 | F09 support_resources missing; practice differs |
| 08 | 8 | 96/96 | 32 | 160 | F09 support_resources missing; practice and assessment differ |
| 09 | 7 | 84/84 | 28 | 140 | F09 assessment, support_resources, practice missing |
| 10 | 8 | 96/96 | 32 | 160 | F09 assessment, support_resources, practice missing |
| 11 | 8 | 96/96 | 32 | 160 | F09 support_resources missing; practice differs |
| 12 | 8 | 96/96 | 32 | 160 | F09 support_resources missing; practice differs |
| 13 | 5 | 60/60 | 20 | 100 | F09 pacing/support_resources missing; schema_version/unit/practice differ |
| Total | 103 | 1157/1164 standard markers | 418 | 1940 standard embedded questions; 180 preparatory generated practice/quiz slots per engine specification | Static inventory complete |

Standard course: 97 lessons, 96 with twelve explicit markers; U01 L01 has five but all twelve authored rubric headings. All 97 titles match the corresponding map entries; 91/97 exact objective arrays (six U02 differences); 89/97 vocabulary assignment arrays match (two in U01, six in U02). All assigned vocabulary IDs resolve in external dictionaries. Vocabulary fallback exact equality 90/97 (seven U02 differences). All 97 standard lessons have 20 embedded scored questions, four formative checks and 80% thresholds; question shape checks found no invalid structures in the inspected arrays. Unit 00 thresholds and generated counts are source contracts, not generated question execution. Direct game URL pattern detected in 94/97 standard pages; three Unit 04 pages require launcher tracing. No exact embedded/external unit-map match among 97 standard pages, based on serialized object comparison (not evidence that every difference is semantically harmful). Units 03–13: 83/83 lessons, 996/996 markers, 332 objectives, 482 concept entries, 332 examples, 249 reading sections, 332 quick checks, 1660 scored questions. Unit 02 detected reading sections/cards: 1,1,1,1,1,3,4,1; counts do not establish missing text or insufficient depth by themselves.

## Findings register and correction sequence

- F01/F02 resolved in #344: consolidated Markdown plans, removed probe. Existing isolated visual preview retained.
- F03 HOLD: Unit 00 index.html/index2.html ownership, admission/exit routing and CSS comparison. Do not delete/promote until 16C/16E.
- F04 instructional equivalence supported: all six preparatory pages contain goals, concepts, five reading sessions, quick checks, activities, examples, pathway support, vocabulary, application, notes, practice, weekly quiz and reflection; six-item review checklist. Existing 20 practice/10 weekly quiz and 80% requirements remain authority. No extra checklist gates inferred.
- F05 review U01 L01: five explicit markers; twelve authored headings. Trace adapter recognition and checklist behavior before adding attributes.
- F06 reconcile U01 L03/L05 vocabulary assignments. Preserve relevant enriched terms and avoid removing valid curriculum.
- F07 reconcile U02 L01–05/L08 objectives and vocabulary assignments with map; L01–07 vocabulary fallback dictionaries differ. Establish authority field by field; do not overwrite enriched lesson content.
- F08 review actual Reading Room depth in U02 L01–05/L08 against instructional goals, rather than uniform count alone. Preserve valid text; add lesson-specific instruction only where needed.
- F09 systematic map reconciliation: compare shared map consumer behavior online/offline, classify harmless representation differences versus missing or conflicting metadata, and preserve route/assessment/storage semantics. Units 01–05 still need field-level comparison. U06/07/11/12: support_resources missing, practice differs. U08 additionally assessment differs. U09/10: assessment/support_resources/practice missing. U13: pacing/support_resources missing; schema_version 1.0 vs 1.1, unit and practice differ. Assessment metadata changes require 16D/16E checks before promotion. External practice arrays vs embedded keyed objects may require compatibility verification; do not blindly replace. No new runtime layer.
- F10 trace Unit 04 L06–08 game registry/shared launcher under 16F; absence of direct URL does not prove broken connectivity.

Suggested next order: 16C engine/CSS and rubric recognition; focused curriculum reconciliation F06–F08 in bounded PRs; 16D assessment and fallback contract, 16E routing/mastery; then metadata sync F09 with offline regression; 16F resource connectivity, 16G browser/retention, 16H final certification. Keep approved presentation and official scored banks intact.

## Owner-approved Unit 13 pacing preservation

Owner explicitly approved preserving newer external schema 1.1 ten-session/two-week capstone rather than older embedded schema 1.0 five-session specification. External unit recommended_sessions=10; embedded=5. External architecture/readiness note specify two weeks and separate readiness evidence from completed course mastery; embedded lacks that additional protection wording. The capstone_gate statement matches: NAIB may summarize readiness strengths, gaps and suggested supports; placement remains parent/guardian decision. External practice is an array of three 20-question, 80%-threshold practice entries; embedded practice is a keyed path object. Retain the five individualized instructional lessons and fictional community art workshop example, with independent approved project choice. Do not add five new content-heavy lessons.

| Week 1 — Build, Test & Verify | Week 2 — Challenge, Communicate & Defend |
|---|---|
| Lesson 01 | Lesson 04 |
| Lesson 02 | Revision Studio |
| Lesson 03 | Lesson 05 |
| Capstone Work Studio | Presentation / Defence |
| Verification Checkpoint | Portfolio Submission & Readiness Reflection |

Preserve ten-session external pacing and record-protection language during later fallback reconciliation, subject to consumer compatibility, gate and course-calendar verification. No production pacing or calendar change in this documentation PR; no automatic placement decision.

## Certification status

Bubble 16B static inspection complete, 103/103; findings remain open as listed. Course-wide certification HOLD until correction and regression evidence, mathematical answer verification, live browser rendering, functional assessment/gate tests and learner retention checks. No production changes authorized or made in this checkpoint.
