# Bubble 09B — Permanent Unit 07 canonical cutover

Baseline: PR #330 merged, 968d35367ac162cf8cf95cb136215cfa917bed9d.

Promote all eight approved inspection pages using their existing Git blob identities and retire the temporary copies in the same tree. No content edits during promotion. Original scored data compared against permanent legacy pages before promotion: 8/8 exact. 96 checklist sections, 160 scored questions, 32 formative checks, 24 reading cards, eight correct footer identities and game links. No residual Unit 06 identifiers.

| Permanent lesson | Approved blob SHA |
|---|---|
| lesson-01-variables-terms-coefficients-constants.html | 27b548213c96b167b065893c281a0618698fd2f5 |
| lesson-02-translating-words-contexts-expressions.html | 00baa9530dd96d294d6e26467a8a9d39d5ca3bfe |
| lesson-03-evaluating-expressions-substitution.html | 1bb0ceeb0ebc8346cdc9a7890cfabb643078202b |
| lesson-04-properties-operations-equivalent-structure.html | 5125e8b2285c5c11ae994b1fd4fd13fc4254e370 |
| lesson-05-distributive-property-factoring.html | 37589231abfb41849df1a3e21e8e316d1fd66582 |
| lesson-06-combining-like-terms-simplifying.html | d22d337bfd71c580b6d3b6571a9f18b14f207b42 |
| lesson-07-formulas-multivariable-expressions.html | d109ee483188ffe4f3a48579655cfa804b07a19d |
| lesson-08-structural-modelling-patterns-error-analysis.html | 0943942ff33ce660e3b69ae2a6b3fdf7909add0b |

Scope: eight replacements, eight temporary retirements, one log. No shared CSS, runtime, assessment, mastery or learner storage changes. Live browser and functional acceptance remain outstanding. Projected migration after merge: 59/103 permanent lessons (57.3%).
