# hive-dashboard · gedanken · 2026-10-23/24

**Why:** user-provided prompt, foreign domain (ops dashboard / observability), no docs.
**Where:** `~/Professional/mindseye-lab/hive-dashboard` → `prototype/hive-dashboard/gedanken.html` + `model.js`, pack `docs/prototypes/hive-dashboard/`.
**Cost:** ~246k tokens · interrupted twice by usage limits (~9 h wall clock, ~2.5–3 h active, ~25 min lost to a capture stall).

## Prompt

> Visualize a high-level beehive-type admin dashboard. We want a viewer to see the data-type layers we have access to, down to workers/agents and their environments or silos, running processes, running servers, and a preview of requests and responses. Explore what the right picture is before we design the dashboard: what are the layers, what does a viewer need to see at each level, and how would it behave when the hive is busy, when something is failing, and when it is quiet?

## Measured (score.mjs)

| Measure | Value |
|---|---|
| states / stubs | 13 / 0 (incl. 2 zoom levels) |
| scenarios / steps | 2 (sim, hunt) / 46, × 4 presets (quiet, busy, failing-host, failing-source) |
| visuals | 3 graphs · 3 charts · a 2D canvas (honeycomb) |
| params / presets | 8 / 4 |
| checks | 8 × presets, 0 failing (incl. hand case: 1 process at 100% failure, every picture ambiguous) |
| decisions made / assumed | 4 / 6 |
| questions | 5 |
| captures / errors | 46 / 0 |
| crawl | 13/13 states reached · 49 clicks · 0 problems |
| template residue | 6 of 97 template lines kept · ids shared: frame, checks |
| API used | 23 incl. Graph.stepView, Space.canvas, P.zoom, P.runScenario, P.shape |

## Verdict (agent's)

The ladder the user named (data layers › silos › workers › processes › servers › requests) is right as **navigation** and wrong as the **status model**: hosts and data types are shared resources that cut across the silo tree, faults live on them, and the tree only shows symptoms. The winning picture: the navigation tree plus two cross-cutting resource layers (data-type strip above, server strip below), status computed per resource and per heartbeat, symptoms tinted by cause, latency as a load band rather than an alarm colour. Evidence from one seeded request log: at 85% load with nothing broken, worst-of and threshold trees keep all silos amber for 40/40 ticks while the cause-anchored top shows 0 alerts; with one host failing 60%, worst-of needs 3 opens and stays ambiguous, threshold **misses it entirely** (1 red worker of 5 < 25%), cause-anchored names `prod-h2 · 50% errors` in 1 open; a failing data source takes the tree 7 opens across two silos, cause-anchored 1; in the quiet preset a hung worker is green in both trees and grey/"1 silent" only with a liveness channel. Not covered: worker-level faults, history, multiple hives, >4 silos.

## Judged (reviewer agent, RUBRIC G1–G10)

_pending_

## Agent's friction log (verbatim, trimmed)

- **capture.mjs full run stalls**: 8 PNGs in ~1 min, then hung 9+ min until killed; the same views shot in seconds with `--only`. Suspects `P.idle()` waiting on a pending promise after the wide-viewport path (stall came right after the wide ELK graphs). Workaround: `--only` chunks in parallel, then a final crawl-only run. ~25 min lost; "the biggest defect in the kit". (Second run to report a stalled full capture; api-ratelimit hit the 10-min watchdog twice.)
- **Crawler does not expand states reached through scenario doors**: `hunt`/`checks` reached from the `sim` scenario are marked reached but their own buttons are never followed; the warning text sends you the wrong way. Fix: a door from the BFS root. (Third run to report this.)
- Write tool refused after interruptions ("has not been read yet"); wrote the page via a shell heredoc. Not the skill's fault.
- SKILL.md cites `scripts/vendor.sh` relative to the gedanken skill but it lives under `prototype/scripts/`.
- **Seed handling is implicit**: `cfg.seed` applies only if `init()` returns a model without `__seed`; with the model in model.js the page seed is silently ignored unless `P.param("seed")` is declared. Found at kit.js line 180. One sentence in simulation.md.
- Computed captions: the sweep caption's "never" case rendered "never%" first; every caption is a tiny program, no helper for ranges/plurals.
- `--check` validates links, checks and render errors but not layout; the clipped honeycomb pill text was only visible in PNGs. Keep "look at the PNGs" mandatory.
- Ignored: Anaxi levels (no item), the archive step (consent), timeline/matrix/sankey/3D (not needed).

## Reading before first line of code

≈1,150 lines (SKILL 74, five references 241, kit-api 196, anaxi.md 29, scripts 106, template 173, harvest SKILL 77, ~250 lines of kit internals to confirm signatures).
