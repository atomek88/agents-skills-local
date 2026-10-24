# api-ratelimit · gedanken · 2026-10-23/24

**Why:** foreign domain, no docs. Does gedanken work outside Carpe?
**Where:** `~/Professional/mindseye-lab/api-ratelimit` → `prototype/api-ratelimit/gedanken.html` + `model.js` (Node-runnable), pack `docs/prototypes/api-ratelimit/`.
**Cost:** ~253k tokens · interrupted twice by usage limits (9 h wall clock, ~2–2.5 h active; two full captures died at capture's 10-minute watchdog while the machine was throttled).

## Prompt

> Our public API gets bursty traffic from a handful of big customers and a long tail of small ones. We need to pick a rate-limiting approach: token bucket, sliding window log, or fixed window counters, maybe something else. Show me how they actually behave under our kind of bursts before we choose, including what the small customers experience when a big one bursts.

## Measured (score.mjs)

| Measure | Value |
|---|---|
| states / stubs | 10 / 0 |
| scenarios / steps | 1 (burst) / 120, × 4 presets (calm, typical, stressed, pathological) |
| visuals | 1 graph (context, 2 overlays) · 5 charts |
| params / presets | 15 / 4 |
| checks | 9 invariants × presets = 45, 0 failing |
| decisions made / assumed | 3 / 7 |
| questions | 5 |
| captures / errors | 52 / 0 |
| crawl | 10/10 states reached · 31 clicks · 0 problems |
| template residue | 8 of 97 template lines kept · ids shared: frame, checks |
| API used | 19 incl. P.check P.runScenario P.runChecks P.zoom Chart.render P.shape |

## Verdict (agent's)

Per-key token bucket plus a global weighted max-min fair-share cap at backend capacity (candidate D); the per-key algorithm alone cannot protect small customers. At the stressed preset (3 big customers bursting together against a 100 req/s backend) small customers are hurt 13.8% (fixed) / 8.3% (sliding log) / 16.4% (token bucket) vs 0.3% with D. At typical, no candidate hurts a small customer; the algorithms differ only for big customers. The capacity sweep shows the fair-share layer moves the "small customers safe" point from 240 to 120 req/s for any algorithm, while swapping algorithms barely moves it; across 16 seeds D's worst seed beats every other candidate's best. Not covered: real burst shapes, SDK backoff, multi-gateway consistency of the global counter.

The framing move that mattered: "the small-customer question is a shared-capacity question, not an accounting-precision one; per-key limiters are isolated by construction". The model also caught its own plumbing acting as a policy (round-robin interleave was itself fair queueing; the extremes check exposed it).

## Judged (reviewer agent, RUBRIC G1–G10) — 18 / 20

| Criterion | Score | Evidence |
|---|---|---|
| G1 Framings | 2 | frame.png: five framings; "shared capacity ✓ … framings 1 and 2 as side views of the same run"; baseline framing set aside with a reason |
| G2 Core tension | 2 | "burst tolerance for big customers vs isolation of small customers"; montecarlo@stressed plots the trade-off cloud; sweep-cap shows where harm starts |
| G3 Strongest alternative | 1 | decision table compares A/B/C *without* the fair layer against D *with* it; sliding+fair and fixed+fair appear only in sweeps; no no-limiter baseline; the bucket-size knob is never swept |
| G4 Identical inputs | 2 | "All candidates read the SAME demand table"; check: same 5207 requests; 4 presets captured |
| G5 Question-driven views | 2 | every view headed by its sub-question |
| G6 Fit of representation | 2 | burst keyframes: four small multiples on one y-scale + shared cumulative harm line; precision as ratio-over-time with a rule at 1.0; sweeps as "per-key only" vs "+ fair share" panels |
| G7 Distrust | 2 | 9/9 checks: hand case with a boundary-straddling formula, weighted max-min invariant over shedding ticks, conservation, model = scenario, two extremes |
| G8 Honesty | 2 | simplifications on every burst frame; 7 assumed; the typical preset shows the flip ("no candidate hurt a small customer") |
| G9 Verdict traceability | 1 | the main decision names no view or preset; what the model doesn't cover lives only in open questions |
| G10 Handoff | 2 | shape.json complete: approach, 3 rejected with reasons, graph, entity, 3 states, specific questions tied to results |

**Strongest:** the model distrusts itself convincingly, so the decision table can be believed.
**Weakest:** the final comparison is asymmetric: D wins because it carries the fair-share layer, while the layered versions of the losers never reach the decision table, so the choice of *token bucket inside D* isn't compared like for like.
**Also:** the generated Monte Carlo caption misfires at typical ("ranking depends on the seed" when minima tie at zero); retries are assumed exactly 1 s with no jitter and never shown.

## Agent's friction log (verbatim, trimmed)

- **Crawl reachability undocumented and bites late**: the panel's state list doesn't count as a link; BFS doesn't queue views reached through a scenario; `P.zoom` states can't carry nav links. Had to read `crawlInPage()`, then add a Contents row and prev/next links.
- **capture.mjs has a hard 10-minute watchdog**, no flag, no per-phase timing. Two full runs died at it on a throttled machine; the same page later passed `--check` in 60 s and captured 48 PNGs in 42 s. Burned ~20 min proving the page wasn't slow.
- `--check` doesn't write `crawl.json`; crawl evidence only exists after a full run. `--no-crawl --only` saved the day but leaves crawl.json stale by construction.
- The crawler walks only 60 scenario steps (hard cap, undocumented); "60 steps walked" for a 120-step scenario looks like a bug.
- simulation.md says the model goes in `model.js` and can be checked in Node, but `Kit.rand` doesn't exist in Node; copied the generator. The gedanken template has no `model.js` slot although handoff.md's `shape.model` expects one.
- `Chart.render`'s `spec` override is a shallow merge (undocumented); named datasets for rule layers undocumented but work.
- "Label directly on the marks when ≤ 4 series" with no helper; coinciding lines pile up labels; wrote a `dodge()`.
- Harvest level defaults inconsistent (decisions D2, questions D?).
- `new.sh` title "Api Ratelimit" from kebab-case; vendor script lines mis-indented.
- `presets: true` on plain states is what makes sweeps / Monte Carlo capturable per regime; kit-api.md mentions it in one clause. Should be a headline feature.
- Modelling trap for simulation.md: "check that your plumbing isn't a policy" (round-robin arrival order = fair queueing).
- Outside the skills: Playwright MCP blocks `file://`; a port was held by another process.
- Worked well: `P.check` + presets + `--check` caught the interleave bug via the hand case; `P.runScenario` for "model = scenario" checks; shape.json and anaxi.md complete without hand edits.

## Reading before first line of code

≈1,180 lines (≈700 docs, ≈480 scripts/template/kit source read because the docs didn't say how presets, checks, `runScenario` and `Chart.render` behave).
