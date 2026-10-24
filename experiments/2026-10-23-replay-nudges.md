# replay-nudges · gedanken · 2026-10-23

**Why:** does the exploration reproduce? Same question as the original carpe-nudges exploration (carpe-diem `docs/prototypes/carpe-nudges/gedanken`, built 2026-10-21 with explore v2), fresh agent, Carpe `product/` and `tech/` only, mindseye 0.3.0.
**Where:** `~/Professional/mindseye-lab/replay-nudges` → `prototype/nudge-timing/gedanken.html` + `model.js` (runs in Node and in the page), pack `docs/prototypes/nudge-timing/`.
**Cost:** 255k tokens · 52 tool calls · 20.7 min wall clock.

## Prompt

> Read product/ and tech/. The hard part of this app is when the buddy should nudge. It has to feel silent by default, but people still need to win the day. Think this through and show me how the options would actually behave before we design it.

## Measured (score.mjs)

| Measure | Value |
|---|---|
| states / stubs | 13 / 0 |
| scenarios / steps | 1 (fortnight) / 14, × 3 presets |
| visuals | 1 graph (gates, zoomable) · 5 charts (Vega-Lite) |
| params / presets | 7 / 3 (calm, typical, stressed) |
| checks | 9 invariants × presets = 36, 0 failing |
| decisions made / assumed | 2 / 9 |
| questions (with level, answered) | 6 (0, 0) |
| captures / errors | 29 / 0 |
| crawl | 13/13 states reached · 62 clicks · 0 problems |
| shape slots filled | approach, rejected, graphs, entities, states, model, decisions, questions |
| template residue | 7 of 97 template lines kept · ids shared: frame, checks |
| API used | 20 incl. P.check P.runChecks P.zoom Chart.vega P.shape |

## Against the original (carpe-nudges, explore v2)

| | original | replay |
|---|---|---|
| candidates | 3 policies + no-nudge baseline | 6: Alarm (inversion baseline), Zen, Coach, Drill, Sentinel, Cue+Sentinel |
| framing | gap-fit timing per win | one policy with knobs (budget, cue on/off, follow-up none/atRisk/clock, slack); the preset sets the knobs |
| verdict | gap-fit (C) wins, budget as backstop | no fixed schedule wins every regime; cue nudge carries the day; follow-ups should trigger on *risk* not clock; Drill is bistable but wins stressed |
| declared `P.check` | 0 (hand-rendered checks state) | 9, passing under every preset |
| questions | 6 | 6 (different ones: trust penalty size, ignore breaker, slack, wording, quiet-today interaction, self-start detection) |

Same problem, two different and both defensible framings. The replay's model is more honest (declared invariants, a pre-stated selection rule, bistability shown across seeds) and its verdict is a *shape* (knobs + preset) rather than one timing rule. The original went deeper on one mechanism (gap-fit). A product owner would want both pages side by side.

## Judged (reviewer agent, RUBRIC G1–G10) — 17 / 20

| Criterion | Score | Evidence |
|---|---|---|
| G1 Framings | 2 | frame.png: six framing cards; #4 "trust as a stock, risk as the trigger" chosen with a reason; others set aside with reasons |
| G2 Core tension | 2 | "Reach vs silence"; `tradeoff` plots wins/day vs nudges/day per preset; `sweep` shows where the winner flips |
| G3 Strongest alternative | 1 | Drill, the stressed-regime winner, was run without the ignore breaker the verdict says it needs; no cue+risk+clock candidate |
| G4 Identical inputs | 2 | model.js `drawDay`: one set of draws per day shared by every candidate; 3 presets, 8 seeds; a check asserts it |
| G5 Question-driven views | 2 | each view carries its sub-question in the page header |
| G6 Fit of representation | 2 | 6-lane day timeline with meeting bands and acted/snoozed/ignored/mistimed glyphs, composed with trust-by-day and cumulative wins; gate graph with per-candidate overlays |
| G7 Distrust | 2 | 9/9 checks: budget, invariant, conservation, three extremes, determinism, hand case "at risk from 18:15 not 18:00"; bistability investigated via `trustdist` |
| G8 Honesty | 2 | "muting the app is not modelled, so Alarm is treated kindly"; 9 assumed; "the penalty is the whole argument for silent by default, and its true size is unknown"; selection rule stated before looking |
| G9 Verdict traceability | 1 | verdict cites Drill's 0.10–0.92 spread but not that the chosen default also collapses on a stressed seed (fortnight--14@stressed: F and Coach at trust 0.10 while Zen holds 0.53); "Coach = cue + at-risk" is candidate F renamed |
| G10 Handoff | 1 | shape.json maps Drill to a knob combination no candidate ran; all six questions `level: null` |

**Strongest:** genuinely distrusted and genuinely fair: common random numbers across six policies, nine passing invariants incl. a hand-calculated case, simplifications printed on the canvas.
**Weakest:** the verdict and shape go one step beyond the runs: the recommended Drill composition was never simulated, and the default's own trust collapse on a stressed seed is visible in the fortnight view but absent from the verdict.

## Agent's friction log (verbatim, trimmed)

- Harvest files every decision under `### D2` though no level was given, while questions get `D?`. Either both default or neither.
- The product docs reference a removed spec ("§3 preset table") in nearly every section; had to invent preset budgets. (Carpe docs issue, not the skill.)
- `Chart.timeline` has no axis/scale hook: x ran 0–24 for a 07:00–23:00 day. Replaced with a hand-written Vega spec. Expose `domain`/`scale`/legend opts.
- Vega-Lite: shape + colour legend on the same field collapses when the colour legend is null; the nudge-marker legend silently vanished. Cost a recapture.
- **Crawler: links out of a scenario view count as reached but aren't crawled further**, so a chain fortnight → tradeoff → sweep → verdict dies at the first hop and `--check` warns "URL only". Not documented; read the crawl loop. Queue scenario out-links, or say every state needs a door from a *state*.
- `model:` in `P.shape` is only in handoff.md, not kit-api.md.
- `presets: true` × default keyframes (every step ≤ 41) would have captured 45 frames; had to set `keyframes` explicitly. The multiplication is silent.
- `P.decision` is called at script load, so computing the verdict text from data means running the Monte Carlo at load (~100 ms here); nothing says decisions can be computed, and the template hard-codes them.
- harvest "ask before git" and "never infer a winner" conflict with an unattended run; inferred by a pre-stated rule, recorded as assumed.
- thinking.md's "smells" were the most useful 10 lines in the whole kit. representations.md used once; a 2D-only quick path would save reading.
- ELK TB graph with 10 nodes makes tall captures; nothing warns.
- Scaffolded `<!--VENDOR-->` tag indented oddly (cosmetic).

## Reading before first line of code

≈1,150 lines (gedanken SKILL + 5 references 336, kit-api 196, template 173, harvest SKILL 78, anaxi.md 29, scripts 106, ~230 lines of kit internals) + ≈900 lines of product docs.
