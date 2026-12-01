# HS-FA01B.1 — Visual runner recovery and residual reference inventory

2026-12-01. Baseline 9da5c208a0320a70abddde4cf39a3b505d46cb2a. PR #393 merged. Visual run 46745564493 failed before Chromium launch because ubuntu-latest resolved to Ubuntu 26.04, unsupported by pinned Playwright 1.51. Pin ubuntu-24.04, leave zero-pixel acceptance intact. User manually approved the live grade pages. Automated proof still pending.

Add a separate read-only full tracked-source inventory for historical grade benchmark CSS, index2 migration pages and forensic probes. Report literal basename references, source locations and byte-identical index siblings. Generic basename hits deliberately overmatch; no hit is not proof of no consumers, especially dynamic/external paths. No production files deleted or altered in this increment. Further removal contingent on inventory review and visual proof.
