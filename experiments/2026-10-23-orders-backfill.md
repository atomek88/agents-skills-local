# orders-backfill · prototype (pipeline) · 2026-10-23

**Why:** foreign domain, no docs. Does the pipeline starter work outside Carpe?
**Where:** `~/Professional/mindseye-lab/orders-backfill` → `prototype/orders-backfill/index.html`, pack `docs/prototypes/orders-backfill/`.
**Cost:** 186k tokens · 53 tool calls · 14.6 min wall clock.

## Prompt

> We run a nightly pipeline: raw order events land in a bucket, get cleaned and deduplicated, roll up into daily aggregates per store, and a dashboard table is rebuilt from those. Prototype the pipeline so we can see what each stage takes in and emits, and specifically what happens with late-arriving rows (an order from two days ago showing up tonight), duplicate events, and a three-day backfill after an outage.

## Measured (score.mjs)

| Measure | Value |
|---|---|
| states / stubs | 4 / 0 |
| scenarios / steps | 4 / 28 |
| visuals | 1 graph (9-node DAG) |
| params / presets | 1 (`cutoff`) / 2 (accept, strict) |
| checks | 6 (0 failing): counted-once, ledger drop, late row never in run partition, exact partitions touched, idempotent replay, order-independence |
| decisions made / assumed | 0 / 10 |
| questions (with level, answered) | 5 (0, 0) |
| captures / errors | 44 / 0 |
| crawl | 4/4 states reached · 28 steps walked · 0 problems |
| template residue | 4 of 41 template lines kept · ids shared: dag, schemas, run, late |
| API used | 19 incl. Graph.stepView Kit.diff Kit.schemas P.check P.runScenario P.param P.preset |

## What it built

Nine-node DAG (raw bucket → clean → quarantine / seen_events ledger / clean_orders → rollup → agg_store_daily → dashboard), six schema cards, a per-stage contract table (takes in / emits / grain key / why a rerun is safe). Four scenarios over hand-written rows: normal night, a two-day-late order (shows the 10-20 aggregate restated 61.00 → 77.00 and what a run_dt-only rollup would have got wrong), three kinds of duplicate caught by three different stages, and a three-day backfill replayed to identical hashes. The first `P.check` failure was an insight (REPLACE rewrites `run_dt` on every row of a touched partition, so changed rows ≠ changed numbers).

Notable: the agent added a `seen_events` ledger the request never mentioned and recorded it as assumed; treated a second event for a known order as an amendment and asked whether that's a producer bug.

## Judged (reviewer agent, RUBRIC P1–P10) — 19 / 20

| Criterion | Score | Evidence |
|---|---|---|
| P1 Question | 2 | the user's three cases are each a scenario (`late`, `dupes`, `backfill`) plus `stages` for the contract |
| P2 Starter fit | 2 | `lens: "pipeline"`, `P.graph("dag")`, 6 entities, `Graph.stepView` hops; no ask needed |
| P3 Complete map | 2 | stages table lists takes-in/emits/grain/rerun-safe; the two side stores the request didn't name are drawn, not hidden |
| P4 Grounding | 2 | every structure beyond the request tagged `assumed` (10); gaps became questions ("lateness cut-off?", "amendment or producer bug?", "re-drive path?") |
| P5 Awkward cases | 2 | three distinct duplicates; `"9,50"` and empty amount; backfill replays a partition to identical hashes |
| P6 Variants | 1 | no structural variants; only an inline counterfactual ("IF ROLLUP RECOMPUTED RUN_DT ONLY … would stay at 61.00") |
| P7 Fidelity | 2 | kit wireframe only; behavioural question |
| P8 Decisions and questions | 2 | 10 assumptions; 5 concrete questions |
| P9 Self-review | 2 | `.pk-canvas .gx-side` fix and check 4's comment are fixes after looking; no clipping in captures |
| P10 Harvestable | 2 | crawl problems 0, errors 0, 44 captures; DAG and 6 shapes declared |

**Strongest:** the late-row scenario proves the point three ways at once (row lands in the right partition, aggregate restated 61 → 77, what a naive rollup would have missed), with the `strict` preset and check 3 covering the quarantine branch.
**Weakest:** variants: one pipeline design and a one-cell counterfactual, not a side-by-side of the designs a data team would argue about (lookback window, windowed dedupe, full recompute).
**Also noted:** `order_date` computed in UTC while aggregates are per store (store-local day boundaries should have been a question); the hop dot sits on edge labels in scenario captures; `schemas`/`checks` have no exit back to the DAG.

## Agent's friction log (verbatim, trimmed)

- SKILL.md step 3 says `scripts/new.sh` without a path; step 5 spells the full path for capture.mjs.
- kit-api.md does not document `P.runScenario(id, params, n)`, which is exactly what `P.check` needs; found by grepping kit.js.
- kit-api.md says `stepView` reads `mark` with rows, but `mark` isn't in the resolved-field list, so it can't be a function of ctx like `rows`.
- `Graph.stepView` offers one `side` for the whole scenario, not per step. A per-step panel (diff tables, dropped rows, hashes) is the obvious pipeline need; had to put `panel(ctx)` on each step and dispatch from `side`. Should be built in or shown in pipeline.md.
- pipeline.md says use `Kit.diff` for upserts, but stepView's `rows` only renders `Kit.table`; no `diff:` step field.
- **ELK by default for pipeline is wrong**: every layer reserved an edge-label lane, a 7-column LR DAG rendered ~2500 px wide, captures 5900 px with tiny nodes. Removing ELK gave ~1800 px and legible. ELK is only needed for `parent:` nesting; warn, and default pipeline to the built-in layout.
- Built-in layout: fan-out label "near the target" went straight through the node; `labelAt` fixed it but is documented only in the schema line.
- `.gx-side` is `minmax(340px,1fr)`; 5+ column tables clip and capture warns. A page override lost because graph.js injects its own `<style>` after the page head, contrary to kit-api.md; needed `.pk-canvas .gx-side`. Stack panes when a table is wide, or document the specificity trap.
- The catalogue/anaxi show only passing checks, not the detail string; the detail is the evidence.
- Harvest labels decisions `D2` when no level was passed, but questions get `D?`. anaxi.md says harvest writes `D?` without Anaxi. One is wrong.
- harvest step 1 ("never infer a winner, ask") and step 5 ("ask before git") assume a present user; add an unattended fallback: leave assumptions assumed, skip archive.
- new.sh copies the whole kit incl. screens.js/css, trace.js, space.js that a pipeline page never loads.
- The clip warning truncates view titles mid-word.
- Worked well: `--check` catching the failing invariant with its detail; crawl; `Kit.diff`; structuredClone step memoization made per-step `apply` trivial; presets captured the late scenario twice automatically.

## Reading before first line of code

≈400 lines of docs + ≈100 lines template/scripts + ≈150 lines grepped kit source.
