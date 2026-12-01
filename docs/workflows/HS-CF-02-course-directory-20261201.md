# HS-CF-02 — Course Directory

2026-12-01. The existing layout received visual approval before changes. Scope: courses/index.html and this log only. Pin VNV tools 1.6.2/1.0.11; normalize existing 333, auto ticker and header DOM order before hero and sticky offsets; K badge points to VNV. Preserve existing shared navigation resolver, including selected learner route and intentional enrollment fallback for no learner. Keep existing assessment-authority path (verified present). No academic changes.

Static checks:
- heroUnchanged: PASS
- mainUnchanged: PASS
- footerUnchanged: PASS
- singleStyle: PASS
- componentRefs: PASS
- toolbarVersions: PASS
- tickerOrder: PASS
- navigationPreserved: PASS

Post-merge browser verification pending: ticker order, embedded translator, hamburger, both Tools, selected and absent learner navigation, print, mobile and desktop. Next: HS-CF-03 Grade 9.
