# HS-CF-01 — High School main landing

Date: 2026-12-01. Scope: root index.html only; no shared runtime or curriculum changes.

## Changes
- Master toolbar references: left 1.6.2, right 1.0.11, verified on VNV main.
- Initialize 333 ticker, auto ticker, then official header 2.2.0; anchor auto ticker before breadcrumbs. K badge points to VNV gateway. Header owns embedded language slot and branched menu.
- Remove unused legacy campus-header override block and local six-tool dock geometry/color overrides. Keep existing page CSS and routing logic.

## Static validation
- mainUnchanged: PASS
- footerUnchanged: PASS
- singleStyle: PASS
- masterRefs: PASS
- legacyDockOverridesRemoved: PASS
- legacyHeaderBlockRemoved: PASS
- profileRoutingPreserved: PASS
- correctVersions: PASS

## Pending visual acceptance
Open https://vervenveda.com/Khaemenes_High.github.io/ after merge/deploy. Check two tickers in order, single header/translator/hamburger, both 72x44 collapsed Tools buttons, right close/reopen, left expand, learner chooser (with and without selected learner), menu branches, mobile widths 360/390, tablet and desktop, print and offline behavior. No live browser test performed. Proceed to HS-CF-02 only after approval.
