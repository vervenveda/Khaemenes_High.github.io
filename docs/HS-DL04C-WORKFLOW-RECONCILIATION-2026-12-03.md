# HS-DL04C — Workflow failure reconciliation

PR #456 merged. Department browser run 47207414959/job 144615293369: 18 passed; all four department responsive, dialog, accordion and canonical chrome tests passed, plus Mathematics filter/pin/activity fixture and Science contrast. Seven other workflows remained failing. Original failure logs from PR #455 inspected: jobs 144596379706, 144596380351, 144596379029 (actual math job 144596379030), 144596379879, 144596380029, 144596379376, 144596378586. Latest PR #456 run names report same seven failures; detailed diagnoses based on #455 logs.

## Corrections
- Negative retired-loader test contained literal banned token, causing the repository guard to flag its own negative test. Construct name from parts, retaining absence assertion and unchanged guard.
- Offline validator expected v44; current service-worker declares v45-grade-benchmark-20261201. Exact expected version updated; independently checked all execution matrix entries present and all four grade manifest shortcuts present. No cache policy or runtime changes.
- Homepage style assertion previously recognized bare style tags only; current homepage uses style id=high-school-main-style. Recognize attributed inline style elements with closing tags; retain navigation and route assertions.
- Grade 09 schedule uses let current followed by try/current=await registry.resolveContinueFor(id), then passes current to addCourseActions and sets open.href from current?.url||first. Update declaration-specific assertion and add propagation assertions. No schedule runtime changes.

## Outstanding
Toolbar coverage: 8 student-facing pages (6 Algebra I, 1 Career Studies, 1 Fine Arts); exact paths require inventory. Mathematics validator: 26 Algebra I stale references, 1 Geometry and 1 Algebra II stale reference, Algebra II pending rollout 1/92. Preserve engine gates and require representative acceptance before full rollout. Subsequent assertions may expose further failures; no claim of green CI until rerun. Sitewide routes log passed 3791 pages/39293 references, zero missing. PROSE deferred. No production pages, lesson engines, academic records or assessments modified in this increment.
