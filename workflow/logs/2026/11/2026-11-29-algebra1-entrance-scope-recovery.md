# Algebra I — restore approved entrance scope

PR 228 unintentionally extended a lesson freeze repair to the course entrance. The user reported missing core features. The canonical index.html is byte-identical before and after PR 228. Restore shared math-entry-gate.js and Algebra I course-progression-gates.js exactly to their pre-228 blobs (main 213e0cf). Retain only the lesson-blocked guard in student-experience-v2; preserve the Unit 01 lesson isolation and existing readiness/mastery logic. No landing HTML, CSS, learner records, assessments, question banks, or VNV gateway changes.

All three edited scripts passed syntax compilation. Live browser, service-worker cache and full CI acceptance remain pending. The original full-screen entrance gate is restored; its actual runtime behavior must be checked separately if core features remain absent. Do not alter the approved entrance or promote its index2 preview without explicit authorization.
