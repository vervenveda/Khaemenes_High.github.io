# HS-DL01 — Department shell synchronization

2026-12-03. Scope: four department index pages only. Mathematics is the functional reference. VNV gateway index is authoritative for shared chrome.

## Source trace
- Gateway retains native 333 ticker; department adapter assets/vnv-333-ticker.js (blob 9cee1e33022043060a8e7a2e5f0cdcce55d0b592).
- Auto ticker assets/vnv-ticker-autopopulate.js (0bd454d19f16dc7d253c3ef37c86449d57d4e213), existing top-stack geometry retained.
- Header assets/vnv-header-autopopulate.js v2.2.0 (c53dd505544963b1b2be7e469b6e84bf31991a1c) owns hamburger and centered language slot.
- Gateway translator loader v1.1.2, class tools v1.6.3; aligned four pages from v1.1.1 and v1.6.1 respectively. Existing language core, phrase pack and local toolbar adapter retained.
- Ecosystem dock (252b78cc426011c7e8300424e067c6b5027bc97d) defines collapsed toggle 72 x 44 px; local left toggle matches.

## Changes
Screen-only page-scoped presentation rules: full-height flex footer, 14px footer type, centered breadcrumb, hero contrast and 33/66/24px desktop hierarchy, responsive title sizing, button contrast, 7px radii, equal collapsed toolbar size. Social Studies title explicitly visible. No new runtime or changes to course routing, curriculum, mastery or scoring.

## Verification
Fetched branch and main versions for all four pages: href lists identical, inline script bodies identical, updated version references present, shell rules present. Browser computed contrast, footer placement, toolbar behavior, responsive layouts and translation coverage remain untested; require visual review before acceptance. Existing odd grids, richer department-specific content, course dialogs and subject-specific tools are deferred to HS-DL02/03. Existing shared ticker/translator internal small-print sizing not changed in this increment.
