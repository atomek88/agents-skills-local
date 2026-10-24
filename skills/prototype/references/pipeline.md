# Lens: pipeline (data engineering)

## Calls a pipeline page uses

`P.init({ lens:"pipeline" })` · `P.graph("dag", { direction:"LR", nodes:[{ id, label, kind:"source|store|queue|sink|external" }], edges })` (built-in layout by default; add `elk` only for `parent:` nesting, it widens an LR DAG ~1.5×) · `P.entity(name, { fields, key })` + `Kit.schemas(names)` · `P.scenario(id, { steps:[{ label, hop, rows, mark, diff, panel(ctx) }] })` with `Graph.stepView("dag", { side(ctx) })`; a per-step side panel is `panel(ctx)` on the step, read by `side` · `Kit.table(rows, { cols, mark, cells })` (cells are HTML-escaped; `cells` returns marks, not markup) · `Kit.diff(before, after, key)` for upserts · `P.param/P.preset` + `P.check(name, fn)` with `P.runScenario(id, params, n)` to assert on outcomes · `P.decision`, `P.question`.

**Answers:** what each stage takes in and emits, where the keys and grains change, and what happens to bad, late, duplicate or replayed data.

## Shape

- **`P.graph("dag", …)`**: the DAG. Kinds: `source` (landing, upstream feeds), `transform`, `store` (tables, materialized views), `sink` (quarantine, exports), `external` (dashboards, consumers). Edge `kind: "data"` marks the edge that carries the merge key or grain change; label it with the key ("MERGE on order_id").
- **`P.entity(...)`** per dataset: grain in `desc` ("1 row / order / day"), keys (`pk`, `fk`, `idx` — use `idx` for partition columns), and field notes on types that get cast.
- **Overview states:** `dag` and `schemas` (`Kit.schemas()`). Optionally a `lineage` state: a second graph at column level for the fields that matter.
- **Scenarios = data moving.** `...Graph.stepView("dag")` per step: `hop`, `rows` (sample rows on that edge; `mark: (r) => "new" | "gone"` tints inserted/dropped rows), `rowsTitle` ("clean output (2 rows)"), `entity`. Accumulate in `apply` so `badges` show counts per node ("2 rows", "1 rejected").

## What to simulate

1. **One normal run**: 3–6 hand-written raw rows that include one duplicate and one invalid row, followed stage by stage.
2. **Late or replayed data**: a row arriving after its partition closed. Does the aggregate fix itself? What lookback does that need?
3. **Rerun / backfill**: run the same input twice. Is the output identical (idempotent)? Highlight the key that makes it so.
4. **Schema change**, if relevant: a new or renamed upstream field. Where does it break?

**Event-sourced read models** (event log → projections) are pipelines too. There, "late data" means correction events, out-of-order sync and day boundaries; "rerun" means rebuild-by-replay. Show it with: upserts as `Kit.diff(prev, next, { key })`, a step that folds the full log from scratch and compares per-table hashes with the incremental result, and a projection version bump that rebuilds only that projection. If a reducer reads the clock, show the counter-example: replay later, get different hashes.

Keep sample rows small and hand-written. The point is that a human can check every value.

## Hand-over questions that work

- "Is the grain right at each stage?"
- "Where should invalid rows go, and who looks at them?"
- "How far back must the aggregate recompute?"
