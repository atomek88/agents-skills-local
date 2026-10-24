# r2-api-ratelimit · gedanken · 2026-10-24 · mindseye 0.4.0

Same prompt as [round 1](2026-10-23-api-ratelimit.md) (18/20). Fresh agent, no docs, unattended but allowed to list questions.
**Where:** `~/Professional/mindseye-lab/r2-api-ratelimit` → `prototype/api-ratelimit/gedanken.html` + `model.js`, pack `docs/prototypes/api-ratelimit/`.
**Cost:** 195k tokens · 52 tool calls · 18.3 min, no interruptions (round 1: 253k, ~2.5 h active across two cut-offs). Full capture ~22 s.

## Measured, round 1 → round 2

| Measure | API rate limiting under bursts · gedanken | API rate limiting · gedanken |
|---|---|---|
| states | 10 | 10 |
| stubs | 0 | 0 |
| scenarios | 1 | 1 |
| scenario steps | 120 | 60 ◂ |
| graphs | 1 | 1 |
| charts | 5 | 7 ◂ |
| zoom levels | 1 | 1 |
| params | 15 | 15 |
| presets | 4 | 3 ◂ |
| checks | 9 | 7 ◂ |
| checks failing | 0 | 0 |
| decisions made | 3 | 4 ◂ |
| decisions assumed | 7 | 7 |
| questions | 5 | 6 ◂ |
| captures | 52 | 41 ◂ |
| errors | 0 | 0 |
| states reached | 10/10 | 10/10 |
| crawl problems | 0 | 0 |
| template lines kept | 8 | 8 |
| API calls used | 19 | 22 ◂ |
 API: + Chart.vega Kit.table P.paramDefaults P.route − P.runScenario

## Verdict (agent's)

Per-key token bucket at the edge plus per-key queues at the shared backend served by max-min fair share (D). Under `stressed`, every shared-FIFO candidate pins small customers' p99 wait at the 4 s queue cap and sheds 2–8% of their requests across 20 seeds; D holds small p99 at 0.0 s and sheds none. Among the three named algorithms token bucket is the best shaper (small p99 0.4 s vs 1.6 s sliding log vs 2.8 s fixed window at `typical`); fixed window admits 1.0–1.9× the contract depending on burst alignment; the sliding log holds 717 log entries at peak vs 86 numbers. Counter-evidence named: D pushes the overload onto the bursting big customers (p99 6.1 s, 4% shed); once capacity exceeds the sustained admitted rate all four converge.

Same winner as round 1 by a different route. New this round: the selection rule was **revised once and the revision recorded** (the first draft rewarded fixed window for admitting 1.67× the contract at a boundary, a defect); three sweeps incl. burst alignment; six questions with levels; a `P.route` and two entities in the shape.

## Judged (reviewer, RUBRIC G1–G10) — 16 / 20 (round 1: 18)

| Criterion | r1 | r2 | Evidence (r2) |
|---|---|---|---|
| G1 Framings | 2 | 2 | four framings + two set aside; "the shared resource ✓ … the one to simulate" |
| G2 Core tension | 2 | 2 | burst tolerance vs tail isolation; the trade-off sweep plots C's whole curve against A, B and D |
| G3 Strongest alternative | 1 | 1 | no no-limiter baseline; "sliding log + fair queue" never run, so B's rejection rests on the FIFO backend the winner replaces |
| G4 Identical inputs | 2 | 2 | one uniform per (tick, key); check "3165 · 3165 · 3165 · 3165" |
| G5 Question-driven views | 2 | 2 | every view is a question |
| G6 Fit of representation | 2 | 2 | stacked admitted/s small multiples with a capacity rule; frontier scatter; 20-seed strip |
| G7 Distrust | 2 | 2 | 7/7 checks incl. contract bounds and hand case; the rule was revised after a Node run exposed a defect |
| G8 Honesty | 2 | 1 | the headline margin is the unswept 4 s queue cap under a preset that overloads the backend by construction; D's 0.0 s is a 1-s-tick artefact; the "fixed before results" rule was revised after results |
| G9 Verdict traceability | 1 | 1 | citations don't all land on views showing the quoted numbers (717 vs 86 never charted; shed % quoted from the wrong keyframe; big p99 6.1 s in no view) |
| G10 Handoff | 2 | 1 | shape.json adds undiscovered design (X-RateLimit headers, an admin page, DRR field notes) |

**Strongest:** the reframing from "which algorithm counts most accurately" to "the small customer meets the backend queue, not the big customer's limiter", backed by a real frontier and a capacity sweep.
**Weakest:** the winning margin is manufactured by the model's own constants (overloaded preset, unswept queue cap, tick-granularity zero wait) and the citations don't all land where they point.
**Diff reading:** −2, the only round-2 regression so far. Same winner, same G3 gap (and the same recommendation from both reviewers: run the layered versions of the losers). G8 and G10 are new failures: the agent followed "cite per claim" but cited keyframes that don't show the number, and revised a pre-registered rule after seeing results (disclosed, but the reviewer counts it). Lesson for the text: citations must point at a view that *shows* the number (add "the view must display the number you quote"); and the honesty rule needs "sweep the parameter that sets the winning margin" (here `queueMax`), which is a sharper version of "sweep what a rejection rests on". The 1-s-tick artefact is a modelling-resolution smell worth a line in simulation.md.

## Agent's friction log (verbatim, trimmed)

- kit-api says `P.scenario(id, { … steps|n … })`; only a `steps` array exists. `n` does not.
- `Chart.render` forces `width: "container"` on specs without `width`, invalid for a Vega-Lite `facet` spec; had to call `Chart.vega` directly and register with `P.chart` separately.
- "D? (level not set)" on every decision; nothing suggests a default.
- **The pre-registered-rule instruction has no guidance for when the rule is itself wrong**; the agent revised it and recorded the revision. Say that's the expected move.
- Workflow ordering fights itself: brief first, representations before brief, simulation before model, but the reading order puts the template before both; the template is the least useful of the lot and the most prominently placed.
- **The template page ignores the scaffolded model.js** (its scenario inlines its own model), so the worked example doesn't demonstrate the prescribed pattern; the wiring (params to `init`, `__seed` overridden after init, `apply` → `Model.step`) had to be inferred.
- Seed semantics: a model that draws lazily in `step` would get a different stream in the page than in Node. One sentence in simulation.md.
- `presets: true` on sweep states triples captures with nothing to say in `calm` (13 of 41 captures are flat zeros).
- "Never reached" for a state listed in the panel: say up front every state needs an on-canvas link.
- PROTOTYPE.md promises archiving to a branch; the unattended rule skips it, so the file now states something that did not happen.
- `--timeout 20` was moot (22 s run).
- Nothing in the kit was broken; capture/crawl/harvest worked first time.

## Reading before first line of code

≈1,100 lines (SKILL 87, references 253, kit-api 214, template 173 + model.js 11, harvest SKILL ~75, scripts ~70, headers ~100, greps ~150). Round 1: ≈1,180.
