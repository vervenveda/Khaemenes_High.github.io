# Mathematics Bubble 01 — Assessment authority reconnaissance

Date: 2026-11-30. Source tree inspected: c9c798280a38d0e84fcaf7d3b9246f4cdf68cd8f (tree SHA, not commit SHA).

## Verified source findings
- 52 formal unit mastery-check.html routes (13 per course), plus weekly, midterm and final routes for each course.
- Geometry Unit 00 exists as an index.html with geometry-refresher-v1.js and shared Pre-Algebra refresher CSS. It is not a missing route; six-week content/runtime still requires inspection.
- Algebra II Unit 01 owns an inline BANK and explicitly promises identical 25-question retakes and option ordering. Units 02 and 13 load unit-assessment-engine-v3.js, whose fixedUnitDepth branch also implements fixed formal unit selection. Midterm and final contain inline BANK and inline scripts. Therefore the two shared JS files alone do not describe ownership. Final advertises 100 selected response plus 10 required constructed responses, weighted 70/30.
- Algebra I Unit 01 loads unit-mastery-engine-v3.js plus unit-assessment-workspace-v1.js; Pre-Algebra Unit 01 loads a unit-local assessment-engine.js; Geometry Unit 01 references shared result directives, with scoring owner not yet traced.
- Algebra II readiness uses shared directives; general assessment engine and unit engine both load depth banks and apply pathway selection. Formal fixed retake policy conflicts with intended Monte Carlo retakes unless an explicit exception exists.

## Holds and next increment
Inventory every graded route including inline scripts, bank sources, record writers, prerequisites and result directive consumers. Trace actual authority before deleting any engine. Verify history of fixed-form policy, then propose balanced alternate forms with sufficient unique questions and stable in-progress attempts; preserve all prior scores and attempt evidence. Verify remediation routing, evaluator authorization and blank/invalid score rejection using fictional learner fixtures. Confirm closed-book final policy and open-book weekly policy. Do not alter thresholds, question banks, answer keys, records or existing gates during reconnaissance.

## Validation
Source reconnaissance only; no executable tests or browser acceptance performed. A broad fetch batch exceeded connector call limits; remaining routes are not certified. No runtime files changed. This checkpoint is not assessment consolidation or release certification.
