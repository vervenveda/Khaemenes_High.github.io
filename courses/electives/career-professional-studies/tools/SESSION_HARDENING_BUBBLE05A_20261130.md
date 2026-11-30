# Bubble 05A — Career runtime session hardening

Baseline: 2dc960dcb3a54ba2685320bd6aaf84693b85b6fe. Prior Chromium run 46510750513 aborted at page.reload line 55 after synthetic learner initialization. Unsolicited reload on pageshow/storage was a plausible race, not proven sole cause.

Changed Career lesson/portfolio and assessment runtimes to invalidate stale sessions without automatic reload. Clear and disable draft/answer inputs, block export/print/completion/scoring, preserve stored records, offer explicit reopen. Keep existing synchronous learner identity checks. Bump course cache version. Existing Chromium test now initializes synthetic learners on inert fallback page and exercises cross-tab switch, draft isolation, stale UI lock, explicit reopen and assessment answer clearing.

No curriculum or question banks changed. No new engine or stylesheet. No official transcript authority granted. Actual CI, offline network-disconnect proof, storage failure recovery, complete assessment attempt history, targeted correction and parallel forms, navigation and lesson-depth certification remain pending. The existing service worker is not fully offline-certified and activation depends on browser lifecycle.
