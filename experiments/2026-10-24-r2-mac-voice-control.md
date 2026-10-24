# r2-mac-voice-control · gedanken · 2026-10-24 · mindseye 0.4.0

Same prompt as [round 1](2026-10-23-mac-voice-control.md) (18/20). Fresh agent, no docs, unattended but allowed to list questions.
**Where:** `~/Professional/mindseye-lab/r2-mac-voice-control` → `prototype/mac-voice-control/gedanken.html` + `model.js`, pack `docs/prototypes/mac-voice-control/`.
**Cost:** 207k tokens · 57 tool calls · 21.7 min, no interruptions (round 1: 232k, ~2.5 h active across two cut-offs).

## Measured, round 1 → round 2

| Measure | Mac Voice Control · gedanken | Mac Voice Control · gedanken |
|---|---|---|
| states | 12 | 12 |
| stubs | 0 | 0 |
| scenarios | 1 | 1 |
| scenario steps | 60 | 48 ◂ |
| graphs | 2 | 2 |
| charts | 6 | 13 ◂ |
| zoom levels | 2 | 2 |
| params | 11 | 13 ◂ |
| presets | 3 | 3 |
| checks | 7 | 9 ◂ |
| checks failing | 0 | 0 |
| decisions made | 3 | 4 ◂ |
| decisions assumed | 5 | 7 ◂ |
| questions | 5 | 6 ◂ |
| captures | 43 | 34 ◂ |
| errors | 0 | 0 |
| states reached | 12/12 | 12/12 |
| crawl problems | 0 | 0 |
| template lines kept | 5 | 6 ◂ |
| API calls used | 24 | 23 ◂ |
 API: + P.paramDefaults P.route − Kit.table P.runChecks Space.grid

## Verdict (agent's)

A ladder, not a joystick: accessible name → "show numbers" on collision → recursive 3×3 grid → discrete nudges as the universal finisher; "start drag"/"drop" for drags; selection by spoken anchors where AX text exists, caret + "select next N words" elsewhere, pointer-pair last; copy/paste one utterance each in every design, so the clipboard question is read-back and a paste stack. Labels→grid 7.3 s per pointing action vs grid 12.0 s vs continuous steering 19.6 s; steering never beats the grid at any target size and pays 4× more per 100 ms of latency. Counter-evidence named: in the stressed preset the ladder's margin shrinks to 1.2× and equals the grid at 0% named targets; every voice-only method exceeds 5% abandoned tasks there once fatigue drives errors up; the camera head pointer is fastest of all but rests on an assumed 16 px jitter and loses above 32–36 px.

Same verdict as round 1 by a different, more candid route. **The strongest-form rule was applied explicitly** ("steer gets adaptive per-leg speed; grid never refines below 12 px…; every method shares the same nudge finisher, retry/undo and misrecognition draws"), which was round 1's G3 failure. The pre-registered rule selected nobody (the 5% abandonment cap excluded every voice-only candidate); the agent waived it and recorded the waiver.

## Judged (reviewer, RUBRIC G1–G10) — 16 / 20 (round 1: 18)

| Criterion | r1 | r2 | Evidence (r2) |
|---|---|---|---|
| G1 Framings | 2 | 2 | five framings + inversion, each with a measure |
| G2 Core tension | 2 | 2 | "speed on the common target vs reach to every target"; the named-targets sweep shows the crossings |
| G3 Strongest alternative | 1 | 1 | the name rung escapes the content-word error multiplier that anchors pay; steer never anticipates latency |
| G4 Identical inputs | 2 | 2 | same 2400 tasks per method, check passes on every preset |
| G5 Question-driven views | 2 | 2 | brief maps every view to a sub-question |
| G6 Fit of representation | 2 | 2 | hand case drawn on a mock screen per method with its transcript; target-class × method matrix; day timeline; frontiers |
| G7 Distrust | 2 | 1 | the surprise (every voice method breaks the 5% cap when stressed) explained by assertion ("fatigue, not mechanism"), no fatigue=0 rerun |
| G8 Honesty | 2 | 1 | the cap waiver is disclosed, but `speed` and `fatigue`, which the steer rejection and the waiver rest on, are params not sweeps |
| G9 Verdict traceability | 1 | 2 | every decision cites view + preset; counter-evidence card names the thinnest margin and where the win disappears |
| G10 Handoff | 2 | 1 | shape.json fills clipboard read-back, a listening HUD and permissions onboarding the exploration never ran |

**Strongest:** the experimental discipline: rule before results, common random numbers, and a verdict where every claim names its view, preset and counter-evidence.
**Weakest:** the rejections rest on instrumentation the page never stresses (speed and fatigue unswept; the name rung instrumented more kindly than anchors; the cap breach explained rather than tested).
**Diff reading:** −2. G9 up (the per-claim citation rule landed). G7/G8/G10 down for the same family of reason as r2-api-ratelimit: the agent now *names* its assumptions and waivers but doesn't *test* them, and the shape carries design the model never ran. The 0.4.0 text made honesty more visible, not more rigorous; the next sentence to add is "a disclosed assumption that the verdict rests on is a sweep, not a sentence", and "shape.json lists only what a view shows".

## Agent's friction log (verbatim, trimmed)

- **capture.mjs on a runtime error prints only "No manifest" and swallows the exception**; had to serve the page and use Playwright to see `TypeError … reading 'secs'`. Cost the most time of anything in the run. Dump console errors when the manifest is missing.
- The pre-registered-rule instruction says nothing about a rule that selects nobody. (Second run to hit a rule problem; api-ratelimit's rule was wrong, this one was empty.)
- Only `P.chart`-registered charts are harvested; `Chart.matrix` output is picture-only. Say which shortcuts are harvested.
- simulation.md editing debris ("### Original section"); the template inlines `Kit.rand` while the reference says `model.js` + `Model.rand`; the template contradicts the reference it points to.
- The template's structure graph was a distraction here; ELK `direction: "TB"` made the resolver graph ~2400 px tall (per-layer label lanes); kit-api warns about LR width only.
- `P.runScenario` calls `setParams`, which clears the memo; every day-long check re-runs from zero per preset. Fine here, would stall `--check` on a heavier model.
- gedanken SKILL.md should say up front that every state needs a canvas door; the template only has doors on the frame.
- `P.check` detail strings lose per-preset numbers in the harvest.
- anaxi.md "D? (level not set)" and "Confirm:" lines are noise without Anaxi.
- Outside the skills: Playwright MCP blocks `file://`; a port was taken; zsh `=====`.

## Reading before first line of code

≈890 lines of docs/templates + ~130 lines of kit source. Round 1: ≈990.
