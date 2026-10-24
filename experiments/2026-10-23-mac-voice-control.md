# mac-voice-control · gedanken · 2026-10-23/24

**Why:** user-provided prompt, foreign domain (desktop accessibility / input), no docs.
**Where:** `~/Professional/mindseye-lab/mac-voice-control` → `prototype/mac-voice-control/gedanken.html` + `model.js`, pack `docs/prototypes/mac-voice-control/`.
**Cost:** ~232k tokens · interrupted twice by usage limits (~9 h wall clock, ~2–2.5 h active).

## Prompt

> A prototype for macOS that allows voice commands to make controls like a mouse/trackpad, and allows for copy/paste functionality. Think it through before we build anything: how would voice actually drive pointing, clicking, dragging, selecting text and copy/paste, what are the real approaches, and how would each behave for someone using it all day?

## Measured (score.mjs)

| Measure | Value |
|---|---|
| states / stubs | 12 / 0 (incl. 2 zoom levels, 4 overlays) |
| scenarios / steps | 1 (compare, 60 seeded tasks) × 3 presets |
| visuals | 2 graphs · 6 charts · 2 zoom levels · a 2D canvas (grid pointing) |
| params / presets | 11 / 3 (calm, typical, stressed; every parameter set) |
| checks | 7 invariants × presets = 28, 0 failing (incl. the hand case: 40×28 px button → 4 grid levels at 3×3, 2 at 6×6) |
| decisions made / assumed | 3 / 5 |
| questions | 5 |
| captures / errors | 43 / 0 |
| crawl | 12/12 states reached · 33 clicks · 0 problems |
| template residue | 5 of 97 template lines kept · ids shared: frame, system, compare, checks |
| API used | 24 incl. Space.canvas/dot/grid, P.zoom, Chart.render, P.runScenario, P.shape |

## Verdict (agent's)

Names first (accessibility tree), a hierarchical numbered grid as the universal fallback, absolute nudges only to finish or to drag; select text by content where the AX tree exposes it and structurally (caret + "select next N words") elsewhere, never by pointing at words; copy/paste as one-word commands gated by an explicit command mode with a visible badge. "Voice as a trackpad" (continuous nudging) rejected: slowest on all three presets (1.3× the grid, 1.6–2.3× the winner); the mouse reference is 4–7× faster than the best voice scheme. No flip between grid and nudge at any latency (200–1200 ms) or target size (10–160 px); AX-name coverage is the lever that matters (10.3 s → 2.3 s per click as coverage goes 0→100%). The all-day finding: even the best scheme means ~8,400–13,600 utterances and 62–77 minutes of command speech per 8-hour day, so the design must cut utterances, not just speed them up.

Honesty worth noting: the agent's first nudge model was a straw man (half-speed correction loop, 19 utterances per click) and it replaced it with what a real user does before comparing; it also flags its "wrong actions" metric as a made-up constant whose differences are noise.

## Judged (reviewer agent, RUBRIC G1–G10) — 18 / 20

| Criterion | Score | Evidence |
|---|---|---|
| G1 Framings | 2 | frame.png: five framings each with a measure; "ADDRESSING ✓ … the decision then depends on things a model can show"; the others kept as a view, a design rule, or folded in |
| G2 Core tension | 2 | "Precision vs utterances"; sweeps@typical shows where it lies (Names→Grid a quarter faster from 40% coverage) |
| G3 Strongest alternative | 1 | "voice as a trackpad" is modelled as stop-based one-axis nudging while the stronger absolute-offset form sits unused in model.js; macOS Voice Control named only in the Analogy card, not as the baseline |
| G4 Identical inputs | 2 | "same inputs: click/drag/copy = 29/19/12 for all"; common random numbers keyed by task + utterance index |
| G5 Question-driven views | 2 | header maps every view to a sub-question |
| G6 Fit of representation | 2 | per-candidate mini-screen traces (grid cells spoken, nudge moves, name tags) composed with a cumulative line and the mouse reference; sweeps as small multiples; day as mean + min–max over 10 seeds |
| G7 Distrust | 2 | 7 checks on every preset incl. hand case and coverage-0 equivalence; a surprise investigated ("nudged drags lose to grid drags whenever the drop zone is bigger than the overshoot") |
| G8 Honesty | 2 | simplifications in the frame footer; captions computed live; "Not modelled: vocal fatigue raising WER through the afternoon" |
| G9 Verdict traceability | 1 | the verdict says what isn't covered but names neither the preset nor the view behind each claim; recommends nudges for path drags the model never covers |
| G10 Handoff | 2 | shape.json: 4 rejections with reasons, `routes` honestly empty, the AX-coverage question says how to measure it |

**Strongest:** the simulation discipline, and a day view that turns "which is faster" into "71 minutes of command speech a day", which is what the user asked.
**Weakest:** the candidate the user cares most about is rejected on a near-strawman form.
**Also:** "wrong per 100" reads identical for all schemes (an artefact of wrong actions coming only from commit words); `clipboard-preview` and "confirm, never act" in shape.json were asserted, not discovered.

## Agent's friction log (verbatim, trimmed)

- gedanken SKILL.md is thin on its own and leans on ~900 lines of other material; the reading order isn't stated (kit-api.md discovered from a link in step 4). Still had to grep kit.js/charts.js/space.js for what `P.runScenario` returns, how presets merge over defaults, `Space.canvas`'s signature, whether `Chart.render` needs a container.
- kit-api.md doesn't say `Kit.table` HTML-escapes cell values; `<span>`s in cells rendered raw and produced a 5300-px screenshot. Found only by looking at PNGs.
- Harvest renders `D?` for every question without a level; looks like a defect.
- Harvest archive step needs consent; no non-interactive path.
- The template's worked example is a support-queue simulation; keeping its arc for a different problem means deleting ~90%. The useful parts (`P.runChecks()` usage, the `after:` canvas pattern) belong in kit-api.md, not only in the template.
- simulation.md says put the model in its own file, but `new.sh` doesn't scaffold one and the template doesn't load one.
- No guidance on capture width for wide LR graphs (10-node system graph captured at 5218 px); nothing suggests TB or splitting.
- capture.mjs is slow for simulations with heavy per-view computation (~2 min per run; sweeps/day/selection/verdict each rerun the model thousands of times on render); no caching between `--check` and the full capture.
- States only linked from the panel need canvas doors to count as reached; guessed right.
- Vega-Lite x-axis showed fractional ticks at early steps; nothing sets `tickMinStep`.
- Worked well: `P.check` + `presets: true` gave 28 checks for free; `--check` clean first run; the seeded generator copied into `model.js` let the model be validated in Node first; `shape.json` complete without retyping.

## Reading before first line of code

≈990 lines (SKILL ~95, five references 241, kit-api 196, template 173, scripts ~105, harvest SKILL 77, ~100 lines grepped from kit source).
