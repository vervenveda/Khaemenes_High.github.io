# Algebra I diagnostic promotion regression

Founder reported non-response after merging PR 235; isolated preview had previously been responsive. Promotion introduced selected-learner record binding and a load-time course service-worker registration, plus offline inventory changes. Remove only the new load-time registration to restore the approved preview's registration boundary. Retain learner-scoped engine, question configuration, CSS, chrome, existing course worker and cached asset inventory. This is a controlled single-variable source repair, not a confirmed root-cause fix. Existing browser worker may still control requests; use Chrome DevTools Application > Service Workers > Bypass for network for a reversible diagnostic comparison if needed. Do not clear site data or unregister all workers. No real student records changed. Live browser verification pending.

## Live browser acceptance — November 30, 2026, 09:05 ET

Founder confirmed the corrected permanent Algebra I diagnostic worked and supplied a Chrome screenshot of the recovery URL. The screenshot shows the two tickers, official header with embedded translator, centered breadcrumbs, charcoal hero, symmetrical action and information buttons, worksheet identity row populated for the selected learner, objective/directions cards, question navigation, progress indicator and both corner toolbars. Do not include learner names in workflow records.

- PR #234: isolated index2.html proof, visually approved and reported stable.
- PR #235: promotion to index.html, learner-scoped integration and offline registration/inventory changes; founder reported non-response.
- PR #236: removed only the new load-time registration; merged as 2ca270ed76070f22e939f1e82b7514c4c81b420d; GitHub Pages run 46433764687 passed. Founder confirmed recovery.
- Approved worksheet stylesheet and 36-question configuration unchanged. Synthetic tests previously verified 12/12/12 sections, 36/36 scoring, duplicate submission prevention and learner isolation.

Conclusion: the registration removal is associated with the successful recovery. The underlying browser scheduling/cache mechanism is not independently established. Do not describe the entire assessment as fully production-certified: complete live submission, retake, print, tablet and offline acceptance remain outstanding.

Permanent release rule: promote only the approved page and essential tested academic connections; keep service-worker registration, cache lifecycle and unrelated infrastructure changes in separate releases. Never clear learner storage to fix presentation. Next: Geometry and Algebra II advisory diagnostics, then all four midterms, all four finals, unit assessments and weekly mastery.
