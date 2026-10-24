# Round 2 · mindseye 0.4.0 vs 0.3.0 · 2026-10-24

Same seven prompts as [round 1](2026-10-23-summary.md), fresh agents, skills at 0.4.0, each run in its own `r2-*` repo. Unattended, but agents list the questions they would have asked with the assumption taken; `--timeout 20`; two builders at a time. Each run's record has the measured diff (`scripts/score-diff.mjs`) and a criterion-by-criterion table against round 1.

## Scores

| Run | Skill | r1 | r2 | Δ | Moved |
|---|---|---|---|---|---|
| replay-screens | prototype · screens | 16 | **18** | +2 | P4, P5, P8 up (the targeted text); P10 down (a clipped capture) |
| orders-backfill | prototype · pipeline | 19 | **18** | −1 | P3 down (an emitted dataset not shown); UTC-day now a question |
| shop-checkout | prototype · screens | 17 | **17** | 0 | P4 up (no PSP codes, facts as questions); P9 down (calendar arithmetic) |
| replay-nudges | gedanken | 17 | **17** | 0 | G10 up; G8 down (candidate-defining params unswept) |
| api-ratelimit | gedanken | 18 | **16** | −2 | G8, G10 down (margin set by an unswept constant; shape adds unrun design) |
| mac-voice-control | gedanken | 18 | **16** | −2 | G9 up; G7, G8, G10 down (assumptions named, not tested; shape adds unrun design) |
| hive-dashboard | gedanken | 17 | **16** | −1 | G2 up (the trade-off curve drawn); G7 down (a metric out of range, no range check); G9 down (shape is an unrun hybrid) |

Wall clock: six round-2 runs finished in 11–22 minutes with no stalls (hive-dashboard was interrupted once by the monthly spend limit); round 1's three interrupted runs are not comparable on time.

Totals: round 1 **122**/140, round 2 **118**/140. Prototype runs +0 net (18+18+17 vs 16+19+17), gedanken −4 (17+16+16+16 vs 17+18+18+17).

## What the round says

**Prototype runs: the text change worked.** The two criteria it targeted, grounding (P4) and questions (P8), rose or held in every run; replay-screens went from the lowest score to 18. Self-review (P9) is still the soft spot: the shared-fixture-day idea fixed the round-1 contradictions, and the slips left are of a new kind (weekday names, a session timed on a done win). The one structural change the reviewers keep asking of pipeline pages, design variants (P6), isn't in the skill text; decide whether it should be.

**Gedanken runs: more candid, not more rigorous.** Per-claim citations (G9) improved in two of three. But G8 fell in all three and G10 in two, for one reason: the agents now *name* the assumption or waiver a verdict rests on (the queue cap, the fatigue slope, a revised selection rule) and stop there, and the shape.json carries design the model never ran (headers, admin pages, a clipboard HUD). The round-1 text said "sweep any parameter a rejection rests on"; the agents applied it to shared parameters and not to the one that sets the winning margin. **The single most repeated gedanken failure across both rounds (4 of 8 runs): the verdict or shape recommends a hybrid the model never ran as a candidate.** G3 did not move in any gedanken run across both rounds: the strongest alternative is structurally different (a digest instead of a timing variant; the layered version of the loser), and nobody builds it.

**Rubric and harvest effects.** The "Confirm:" duplication of every assumption in `anaxi.md` is what the reviewers mean by "23 unranked items" (P8 in two runs); that's a harvest change. Reviewers are now reading the measured diffs too: the regression in api-ratelimit is real (the reviewer found the margin was the unswept 4 s cap), not noise.

## Fixes for 0.5.0 (from both rounds) — gedanken/prototype text and the five kit bugs are done (CHANGELOG 0.5.0); harvest and reading-order items remain

Skill text (gedanken):
1. "The parameter that sets the winning margin is the first to sweep; a disclosed assumption the verdict rests on is a sweep, not a sentence."
2. "The strongest alternative is usually a different *kind* of candidate (the loser with the winner's extra layer; a digest instead of a timing); build at least one."
3. "If the pre-registered rule is wrong or selects nobody: revise once, record the revision as `assumed`, and say so in the verdict." (Two runs hit this.)
4. "If the verdict is a hybrid, run the hybrid as a candidate. shape.json lists only what a view shows; everything else is `assumed`."
4b. "Every bounded metric (a share, a ratio, a probability) has a range check."
5. "A citation points at the view that *displays* the number." Model-resolution smell: a 0.0 that is below the tick size is an artefact, not a result.

Skill text (prototype): fake dates derived from one anchor date (weekday arithmetic); a stub for every "next page" the copy promises; pipeline pages: say whether design variants are expected.

Harvest: stop duplicating assumptions as "Confirm:" lines (list them once, as decisions); fix the "(91 lines)" count; drop map self-loops; show scenarios on the map.

Kit/capture: dump page console errors when the manifest is missing (cost the most time in one run); `stepData` keeps resolved function fields (rows); hop token offset from the edge label; flag content under the frame's home indicator as clipped; `P.fixture` signature in screens.md; fixtures inherit `variants` (document or stop); `P.scenario` has no `n`; `Chart.render` width vs facet specs; seed set *before* `init` draws, or document; `P.runScenario` memo clearing.

Reading order: one statement (SKILL → starter guide → template as documentation → kit-api when surprised); step 4 still says "read kit-api.md" and contradicts it.

## Round 3

Run the same seven prompts at 0.5.0. Expect: gedanken G8/G10 back to 2, G3 to move for the first time if rule 2 lands; prototype P9 is the one to watch.
