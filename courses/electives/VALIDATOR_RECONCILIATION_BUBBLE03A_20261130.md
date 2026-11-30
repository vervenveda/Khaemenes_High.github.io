# Bubble 03A — Validator reconciliation

Date: 2026-11-30. Baseline main: 09ba00972d4db266ae25996d706456c6afe14685. Bubble 03 PR #262 merged; its Elective record integrity workflow passed all three tests (run 46492706945).

Root cause: Career source validation passed but ownership topology expected retired fine-arts-visual-studio/course-map.json. Discovery Hall curriculum validation failed at the same removed path. Its second-stage test also expected nine exact-class cards; current catalog contains ten explicit IDs and statuses.

Repair: replace obsolete manifest catalog-plan owner with art-201; register old doorway as compatibility redirect to Art 101; validate actual Art 201 curriculum ID and exact non-authoritative map authority; maintain five-map, 65-week, 325-planned-day validation and all mastery/privacy/promotion checks. Discovery Hall validation now requires ten unique explicit IDs and exact statuses, retaining question-bank and UI checks. No runtime, course content, record, CSS, enrollment or release-authority modifications. Art 201 remains a catalog plan, not an executable course. Final academic placement remains a separate decision. Existing outdated landing/chrome/translator tests are reserved for Bubble 04.

Source readback verified current manifest entry, redirect, absence of executable Art 201 matrix registration, 13-week/65-day map, and ten catalog classifications. Actual Node/CI results on this branch pending; no repository-wide certification claimed. Other inherited workflow failures and browser/offline acceptance remain outstanding.
