# Mathematics — Administrator visual lesson inspection protocol

Date: 2026-12-01. Documentation-only checkpoint. Recovered existing source: `courses/mathematics/lesson-preview.html` on main.

## Existing inspection destinations
Base: https://vervenveda.com/Khaemenes_High.github.io/courses/mathematics/lesson-preview.html

- Pre-Algebra: base URL (default).
- Algebra I: base URL + `?course=algebra-1`.
- Geometry: base URL + `?course=geometry`.
- Algebra II: base URL + `?course=algebra-2`.

The current source selects Unit 01 Lesson 01 for each of the four courses. These are source-verified destinations, not newly invented bypass parameters. Live deployment/browser operation has not been tested during this checkpoint.

## Isolation contract
The inspection page is a demonstration surface, not an authenticated administrator-only portal and not a bypass of production student routes. Its iframe uses `sandbox="allow-scripts"` without allow-same-origin. The source fetch omits credentials; production scripts are removed before constructing the isolated demonstration. The preview substitutes temporary in-memory localStorage/sessionStorage, restricts navigation and submission, and installs a restrictive content security policy. Reset demonstration discards temporary data. No official placement, practice, mastery, transcript or learner evidence may be fabricated or written for inspection. Student admission and 80% progression gates remain unchanged. The preview may differ from production because it removes or substitutes runtime components; it cannot certify production gate, persistence, translator, game, or offline behavior.

## Workflow procedure
1. Confirm the relevant preparation/cutover PR is merged and deployment is current.
2. Open the corresponding existing inspection destination, verify the course identity and inspection-only status, and reset the demonstration before testing.
3. Check approved hero, accordions, complete rubric, typography, controls, tablet layout and instructional content; note differences caused by the isolation layer rather than changing the canonical style.
4. Record visual findings, source revision, device/browser and any blockers in the unit workflow log. Separate visual acceptance from functional/runtime certification using isolated fictional learner fixtures.
5. Retain the parallel preparation -> visual approval -> functional verification -> permanent cutover -> retire temporary copies protocol. Do not add a production query-parameter gate bypass, alter scoring rules, or write fabricated student results.

## Open enhancement
Current inspection source hard-codes Unit 01 Lesson 01. Arbitrary unit/lesson inspection is not implemented. A future separately approved enhancement should extend this existing isolated inspection page with a validated course/unit/lesson selector based on authoritative curriculum maps, keeping the approved presentation and isolation intact. No new runtime layer or change to student admission is authorized by this log.

No runtime, CSS, assessments or student records were modified in this documentation checkpoint.
