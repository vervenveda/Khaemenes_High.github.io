# Course directory visual closeout — 2026-12-01

Founder visual review requested only compact breadcrumbs at the top of the hero and an eighth grid card. Main entrances are otherwise visually accepted by the founder, subject to this patch review.

- `courses/index.html`: predeclare the existing shared navigation ID inside the hero, preserving learner-specific shortcut updates from `high-navigation-v1.js` and preventing its duplicate insertion. Compact cream navigation, centered and wrapping, no separate parchment band.
- Add Student Portfolio as eighth card, using existing card classes and verified `portfolio/index.html` destination. This resource choice is an implementation decision for founder review.
- Static checks: eight course cards; one breadcrumb ID at hero top; every original href retained; script tags unchanged. No shared CSS, scripts, learner storage, course engines or gates modified.
- Browser rendering and authenticated navigation not tested; founder visual verification required after merge. All other landing design changes remain on hold.
