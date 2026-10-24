# r2-orders-backfill · prototype (pipeline) · 2026-10-24 · mindseye 0.4.0

Same prompt as [round 1](2026-10-23-orders-backfill.md) (19/20). Fresh agent, no docs, unattended but allowed to list questions.
**Where:** `~/Professional/mindseye-lab/r2-orders-backfill` → `prototype/orders-nightly/index.html`, pack `docs/prototypes/orders-nightly/`.
**Cost:** 154k tokens · 37 tool calls · 11.7 min wall clock (round 1: 186k · 14.6 min).

## Measured, round 1 → round 2

| Measure | Orders Backfill · pipeline | Orders Nightly · pipeline |
|---|---|---|
| states | 4 | 4 |
| stubs | 0 | 0 |
| scenarios | 4 | 4 |
| scenario steps | 28 | 27 ◂ |
| graphs | 1 | 1 |
| charts | 0 | 0 |
| zoom levels | 0 | 0 |
| params | 1 | 2 ◂ |
| presets | 2 | 3 ◂ |
| checks | 6 | 7 ◂ |
| checks failing | 0 | 0 |
| decisions made | 0 | 1 ◂ |
| decisions assumed | 10 | 7 ◂ |
| questions | 5 | 6 ◂ |
| captures | 44 | 53 ◂ |
| errors | 0 | 0 |
| states reached | 4/4 | 4/4 |
| crawl problems | 0 | 0 |
| template lines kept | 4 | 3 ◂ |
| API calls used | 19 | 18 ◂ |
 API:  − Kit.esc

## What it built

7-node DAG, five schema cards with grain and partition column, a "two clocks" table (order_date vs landed_date per event), a checks view. Six pure stage functions; seven nights of history replayed so every scenario starts from a consistent world. Four scenarios with before/after diffs: normal night, late row (parameterised by `lag` and recompute `lookback`, three presets; the `deeper` preset shows the stale-aggregate failure when lag > lookback), three duplicate flavours, three-day backfill including an accidental replay of a processed day. Seven invariants (28/28 across presets) incl. "backfill converges to the never-outage world" and "replaying a processed day is a no-op". `--check` caught two real bugs in its own data on the first run.

Round-2 behaviours the 0.4.0 text asked for: six questions each with the assumption taken (store-local vs UTC day is now a question, the round-1 reviewer's complaint); the lookback trade-off is a swept parameter with a preset that shows the failure.

## Judged (reviewer, RUBRIC P1–P10) — 18 / 20 (round 1: 19)

| Criterion | r1 | r2 | Evidence (r2) |
|---|---|---|---|
| P1 Question | 2 | 2 | three cases map 1:1 to scenarios; `schemas` answers takes-in/emits |
| P2 Starter fit | 2 | 2 | pipeline lens, DAG, 5 entities, stepView |
| P3 Complete map | 2 | 1 | the aggregate stage's stale log (`w.staleLog`) is emitted but has no schema card or view |
| P4 Grounding | 2 | 2 | 7 assumed + 6 questions surface the real gaps, incl. UTC vs store-local day (round 1's missing question) |
| P5 Awkward cases | 2 | 2 | three duplicate flavours; late under three presets incl. STALE; operator replays a day by mistake; quarantine |
| P6 Variants | 1 | 1 | presets only; the structural alternatives the page names (recompute every touched date / fail the run) never modelled |
| P7 Fidelity | 2 | 2 | wireframe, meaningful row marks only |
| P8 Decisions and questions | 2 | 2 | 6 questions each tied to a shown behaviour; `D?` correct without Anaxi |
| P9 Self-review | 2 | 2 | fixture arithmetic checks out by hand; a check encodes a hand-derived expected value |
| P10 Harvestable | 2 | 2 | 4/4 reached, 32 clicks, 0 problems, 53 captures, no clipping |

**Strongest:** the late-row trade-off is visible and falsifiable: the same step under three presets shows repair vs STALE, and the invariants are hand-verified.
**Weakest:** names structural alternatives but never models them; the stale log is never shown as a dataset.
**Diff reading:** same shape as round 1 (one point down on P3 for an omitted emitted dataset, a real catch). The round-1 reviewer's "UTC day should have been a question" is now a question. P6 unchanged: the prototype text doesn't ask pipeline pages for design variants, and the reviewer wants them; decide whether the rubric or the skill moves.

## Agent's friction log (verbatim, trimmed)

- SKILL.md reading order says kit-api.md "only for a call that surprises you", then step 4 says "Read references/kit-api.md". Contradictory; read all 214 lines. The reading order lists the template before `new.sh` has produced it.
- pipeline.md names `panel(ctx)` "read by `side`" but stepView has no such reading; it's an idiom, wired by hand (`side: (ctx) => ctx.step.panel(ctx)`). `Kit.diff` signature is `(before, after, { key, cols })`, not `(before, after, key)`. Scenario `ctx` also carries `params` (undocumented, needed under presets).
- Nothing says `P.check` must hold under every preset; a preset that demonstrates a failure would fail `--check`, so checks had to assert the policy, not the data.
- "Variants differ in structure" is meaningless for a pipeline page; scope it to screens or say "use params/presets here".
- Prototype step 8 should repeat harvest's "open questions are the verdict" for unattended runs.
- **`stepData` drops step fields that are functions**, so `rows: (ctx) => …` (which graph.js invites) never reaches manifest or catalogue: zero sample rows in the harvested catalogue.
- The hop token is drawn at the edge midpoint where the label sits; the active hop's label is always occluded.
- Even the built-in layout makes a 7-node LR DAG ~1850 px; scenario PNGs ~3950 px at 2×.
- `capture.mjs --out` doesn't clear an existing folder; ghost PNGs from another page in the contact sheet.
- Self-loop `dag --> dag` from nav doors; scenarios don't appear on the map at all.
- `Kit.table` prints numbers raw next to formatted strings; no formatter hook.
- Docs could say "omit levels when there is no Anaxi item" explicitly.
- Worked: `--check` catching two real bugs; params/presets for alternatives.

## Reading before first line of code

≈566 lines of docs (SKILL 74, pipeline.md 31, new.sh 75, template 91, kit-api 214, harvest SKILL 81) + ~120 lines of kit source. Round 1: ≈400 + 100 + 150.
