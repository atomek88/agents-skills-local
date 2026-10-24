# r2-replay-nudges · gedanken · 2026-10-24 · mindseye 0.4.0

Same prompt as [round 1](2026-10-23-replay-nudges.md) (17/20). Fresh agent, Carpe product/ and tech/ docs, unattended but allowed to list questions.
**Where:** `~/Professional/mindseye-lab/r2-replay-nudges` → `prototype/nudge-timing/gedanken.html` + `model.js`, pack `docs/prototypes/nudge-timing/`.
**Cost:** 250k tokens · 44 tool calls · 17.1 min (round 1: 255k · 20.7 min).

## Measured, round 1 → round 2

| Measure | Nudge timing · gedanken | Nudge Timing · gedanken |
|---|---|---|
| states | 13 | 6 ◂ |
| stubs | 0 | 0 |
| scenarios | 1 | 1 |
| scenario steps | 14 | 28 ◂ |
| graphs | 1 | 0 ◂ |
| charts | 5 | 9 ◂ |
| zoom levels | 1 | 0 ◂ |
| params | 7 | 15 ◂ |
| presets | 3 | 6 ◂ |
| checks | 9 | 7 ◂ |
| checks failing | 0 | 0 |
| decisions made | 2 | 5 ◂ |
| decisions assumed | 9 | 8 ◂ |
| questions | 6 | 6 |
| captures | 29 | 50 ◂ |
| errors | 0 | 0 |
| states reached | 13/13 | 6/6 ◂ |
| crawl problems | 0 | 0 |
| template lines kept | 7 | 6 ◂ |
| API calls used | 20 | 15 ◂ |
 API: + Chart.timeline − Chart.vega Kit.esc P.graph P.paramDefaults P.runChecks P.zoom

## Verdict (agent's)

Timing within the day is a second-order lever; the daily budget is first-order and has a cliff (knee at ~3/day); back-off after ignored days is what keeps the buddy heard by day 14. The three speaking candidates (at-the-cue, wait-then-nudge, last-safe-window) land within 2 coverage points on the typical day, inside seed noise, but differ in volume (2.4/day vs 2.9 for the same wins). Drill Sergeant (5/day) collapses trust to 0.14–0.34 by day 14; with back-off on, trust at day 14 is 0.90–0.94 at no coverage cost. Counter-evidence named: last-safe-window loses to at-the-cue when evening responsiveness ≤ ×0.6 or self-drive ≤ 0.02; on the stressed day everything collapses and timing is noise.

A third framing of the same question (round 1 original: gap-fit timing; round 1 replay: policy with knobs; now: budget cliff + back-off, timing second-order). **The confound rule worked as written:** the agent first built back-off as a fourth candidate, then removed it because only one candidate would have had it, and made it a shared swept parameter. Pre-registered selection rule in the frame. Every claim in the verdict cites a view and preset.

## Judged (reviewer, RUBRIC G1–G10) — 17 / 20 (round 1: 17)

| Criterion | r1 | r2 | Evidence (r2) |
|---|---|---|---|
| G1 Framings | 2 | 2 | four framings + invert; "trust account" chosen because "it makes the decision depend on a curve we can draw" |
| G2 Core tension | 2 | 2 | "Coverage vs trust"; the budget panel locates the knee at 3/day with trust per candidate |
| G3 Strongest alternative | 1 | 1 | shared gates and Silent baseline present, but B is A with `patience=2`, and the docs' own alternative (one end-of-day digest) was asked, never run |
| G4 Identical inputs | 2 | 2 | pre-drawn world; "30 self-done wins compared, 0 differ" check |
| G5 Question-driven views | 2 | 2 | every view mapped to a sub-question; `moments` runs the real `decide()` on 11 situations |
| G6 Fit of representation | 2 | 2 | calendar lane + four candidate lanes on one day-timeline; sweeps; trade-off scatter; moments table |
| G7 Distrust | 2 | 2 | 7/7 checks incl. hand case and budget-0 ≡ Silent; the surprise chased with 30 seeds |
| G8 Honesty | 2 | 1 | `patience` and `slack`, the only knobs defining B and C, never swept; "within 2 points everywhere" overstated (up to 4 on Zen) |
| G9 Verdict traceability | 1 | 1 | claims cite view + preset and counter-evidence is named, but the shape recommends "C + back-off" while the rule's own pick on backoff-typical is B |
| G10 Handoff | 1 | 2 | shape honest (`graphs {}`, `routes []`), entities derived from the model, questions tied to panels |

**Strongest:** genuinely paired model; the owner can watch the three timings act on the same Tuesday and then see that budget, not timing, is the lever.
**Weakest:** alternatives are three variants of per-win nudging; their defining parameters were never swept; the shape is a combination the pre-registered rule did not pick.
**Diff reading:** same total, shape moved. G10 up (shape only claims what was run), G9 citations improved but the rule-vs-shape inconsistency cost the point again, G8 down: the new "sweep any parameter a rejection rests on" rule was applied to the shared parameters (six sweeps) but not to the candidate-defining ones. The text needs one more sentence: "the parameters that *define* a candidate are the first to sweep". G3 unchanged across three explorations of this question: the strongest alternative is structurally different (a digest), not a timing variant; worth a line in thinking.md ("Change the unit" of the candidate, not just its timing).

## Agent's friction log (verbatim, trimmed)

- **Seeding still confusing**: kit.js sets `__seed` *after* `init()` returns, so draws made inside `init` (pre-drawing the world, as simulation.md recommends) use the model's own seed unless a `seed` param is declared. The template's `P.init({ seed: 7 })` and model.js's `defaults: { seed: 1 }` are two sources of truth.
- Crawler reachability is a surprise on first `--check`: the gedanken template has one door (frame → model); every other state needs a nav row. The template should ship one.
- Step 0 renders the un-stepped model; render must tolerate it. One sentence in simulation.md.
- `--timeout 20` read as seconds; the flag is minutes. (Instruction wording, not the kit.)
- `.pk-table td { white-space: nowrap; font-family: mono }` fights prose tables.
- `Chart.timeline` legends truncate for long labels; no per-lane legend split.
- kit-api "Calls an exploration uses" is a paragraph, not a list: the most-needed section and the hardest to scan.
- simulation.md has leftover "### Original section" editing debris.
- Harvest doubles every assumption as a "Confirm:" line.
- Reading order: the template teaches the arc; read it second, before kit-api.
- The question is retyped three times (brief comment, `P.init`, frame).
- Ignored: graphs/zoom (not structural), Anaxi levels, archive. elk loaded but unused.

## Reading before first line of code

≈930 lines (SKILL 87, five references 253, kit-api 214, anaxi.md 29, harvest SKILL 81, new.sh ~70, template 180 + model.js 11, capture header ~60). Round 1: ≈1,150.
