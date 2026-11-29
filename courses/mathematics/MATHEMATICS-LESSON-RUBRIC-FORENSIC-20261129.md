# Mathematics lesson rubric forensic baseline — 2026-11-29

Scope: four existing adapter sources and Unit 01 Lesson 01 source per course. Curriculum maps report 97/87/90/92 lessons respectively. Not a full lesson-by-lesson or browser certification.

| Course | Existing shell contract | Proposed subject specialization (not yet implemented) |
| --- | --- | --- |
| Pre-Algebra | 12 definitions: goals/warm-up, record, reading, lab, quick check, examples, pathways, vocabulary, global application, notes, practice, reflection | Concrete-to-symbolic representations, number sense, misconceptions, procedural and conceptual transfer |
| Algebra I | 17 definitions including Mystery, Discover, Learn, Experiment, Challenge, Defend plus general lesson sections | Preserve inquiry cycle, equation verification, symbolic reasoning and model justification |
| Geometry | 9 definitions: intention, visual model, worked reasoning, practice, vocabulary, pathways, connected studio, reflection, mastery | Diagram interpretation, construction, conjecture, proof, counterexample, measurement and spatial transfer |
| Algebra II | 9 definitions: worked, guided, independent, error, transfer, feedback, reflection, record, mastery | Function representations, domain restrictions, modelling, error analysis and evaluated evidence |

All four checklist implementations filter definitions by rendered sections. Absence of a required section therefore may reduce the checklist denominator rather than report missing curriculum. Do not silently add mandatory gates or change historical mastery. Next pass: identify required vs optional sections for each lesson family, inspect every source and actual rendered DOM using synthetic isolated learner fixtures, then reconcile missing content and gate behavior.

Confirmed source defects: Algebra I single-element selectors used as collections in staged and fallback normalization; Algebra II observer reacts to its own checklist DOM writes. This patch corrects selector use and limits observer to relevant late content, disconnecting before writes. Center lesson section headings in existing adapter CSS. No assessment scoring, learner storage keys, curriculum files, gate policy, or course entrances changed. No live browser or executable DOM regression results yet.

Acceptance: one engine owner, all required instructional sections represented, no self-triggered DOM churn, no duplicate toolbars, no answer credit for blanks, preserved existing learner evidence, correct course-specific 80% progression and assessment boundaries. ADMIN inspection should remain source-only until isolated synthetic browser harness is established.
