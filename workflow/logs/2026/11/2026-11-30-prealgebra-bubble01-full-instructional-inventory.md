# Pre-Algebra Bubble 01 — formal instructional inventory

Audited immutable source snapshot: b7efdbfa776f82d1fe22a35fcaba428431124846 (merged Unit 00 cutover #306).
Scope: all 97 formal lesson HTML sources in course-map-v2.json, individually fetched and parsed across audit turns. Six Unit 00 files previously verified on main are excluded from formal counts. No production changes in this audit.

## Method and limits
Extract balanced JSON following window.LESSON_DATA; inspect pre-data HTML for named hosts, IDs and headings; check exactly one current adapter v2.3.0 reference, canonical stylesheet and unit lesson-engine reference, 20 practice questions, 80% threshold, question prompt/explanation, four normalized distinct options and valid answer index. Structural source inspection, not mathematical validation, cross-lesson uniqueness, live rendering or proof that no equivalent content exists elsewhere. Inspect both instructional cores and adapter key resolver. No browser execution or full CI suite.

## Aggregate findings
97/97 adapter, stylesheet and unit engine references; 97/97 objectives, concepts, examples, practice and reflection hosts; 97/97 80% threshold; 1,940/1,940 structurally valid question records. Eight lessons have reading_sections data (U01 all six, U02 L06–07). Six have quick_checks data (U01 all six). Seven have recognizable guided notes inputs: U01 all six and U02 L08. U02 L08 also contains a static Reading Room section without reading_sections data. U01 L01 alone has the mathLessonChrome static marker; 96 rely on adapter-driven shell conversion by this marker. U03–04 all 16 have reasoning-lab IDs. Marker counts do not measure all game/diagram/resource content.

## Unit matrix
| Unit | Inspected | Reading data | Quick data | Notes field | Reasoning lab ID | Static chrome marker |
|---|---:|---:|---:|---:|---:|---:|
| 01 | 6/6 | 6 | 6 | 6 | 0 | 1 |
| 02 | 8/8 | 2 | 0 | 1 | 0 | 0 |
| 03 | 8/8 | 0 | 0 | 0 | 8 | 0 |
| 04 | 8/8 | 0 | 0 | 0 | 8 | 0 |
| 05 | 8/8 | 0 | 0 | 0 | 0 | 0 |
| 06 | 7/7 | 0 | 0 | 0 | 0 | 0 |
| 07 | 8/8 | 0 | 0 | 0 | 0 | 0 |
| 08 | 8/8 | 0 | 0 | 0 | 0 | 0 |
| 09 | 7/7 | 0 | 0 | 0 | 0 | 0 |
| 10 | 8/8 | 0 | 0 | 0 | 0 | 0 |
| 11 | 8/8 | 0 | 0 | 0 | 0 | 0 |
| 12 | 8/8 | 0 | 0 | 0 | 0 | 0 |
| 13 | 5/5 | 0 | 0 | 0 | 0 | 0 |

## Per-lesson classification
All lesson IDs in each range were inspected individually. U01 L01: reading and quick data/hosts, guidedNotes, explorer and static shell. U01 L02–06: reading and quick data/hosts, lessonNotes alias, authored interactive labs, runtime shell. U02 L01–05: no dedicated reading/quick data or notes IDs identified; L04 has Integer Sum Lab heading. U02 L06–07: reading data (3 and 4 entries respectively), static reading-room and sign-lab IDs, no readingSections renderer host, quick data or notes. U02 L08: static Reading Room, coordinate-lab and lessonNotes, no reading/quick data. U03 L01–08 and U04 L01–08: reasoning-lab IDs, no named reading/quick data or notes inputs; preserve additional game headings. U05 L01–08, U06 L01–07, U07 L01–08, U08 L01–08, U09 L01–07, U10 L01–08, U11 L01–08, U12 L01–08, U13 L01–05: no dedicated reading/quick data, notes or matching lab marker detected in pre-data scan; do not infer absence of all equivalent resources.

## Prioritized reconciliation
PA-01A: Unit 01 active core renderNotes/saveNotes selects #guidedNotes, but L02–06 author #lessonNotes. Reconcile using existing selector/record contract; verify restore, save, checklist, ownership and progression without changing markup/design or adding a runtime. U02 L08 notes field requires separate shared-core wiring review; do not change completion policy silently.
PA-01B: shared U02–13 core does not explicitly render reading_sections or quick_checks. U02 L06–08 static Reading Room must be preserved and checked for equivalence, not duplicated. U01 core already renders both using existing hosts.
PA-01C: 91 formal lessons lack quick_checks data; inspect equivalent activities before authoring ungraded checks. Preserve all scored banks and 80% thresholds.
PA-01D: preserve 16 reasoning studios and Unit 01/02 labs. PA-01E: check runtime shell and existing rubric resolver before parallel canonical pairing. No CSS changes, new runtime, or new academic gates without approval.

## Release holds
Full browser visual/functional verification, real scoped persistence, mathematical correctness and assessment alignment, direct admission/checklist parity, offline release and Unit 00 exit assessment certification remain outstanding. Inventory complete; course-wide functional certification not granted.
