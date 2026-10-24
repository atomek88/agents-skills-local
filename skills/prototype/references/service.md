# Lens: service (backend)

## Calls a service page uses

`P.init({ lens:"service" })` · `P.graph(id, { title, direction:"LR|TB", nodes:[{ id, label, kind, rank, parent, drill }], edges:[{ from, to, label, labelAt }] })` · `P.entity(name, { fields })` · `P.route({ method, path, req, res, errors })` · `P.scenario(id, { title, desc, steps:[{ label, hop|focus|tokens, payload, rows, badges, panel }], anaxi })` with `Graph.stepView(graphId, { side, above, below, badges })` · `Kit.routes/schema/json/table/diff` · `P.zoom(graphId, { title, parent })` for drill-down · `P.check(name, fn)` · `P.decision`, `P.question`. ELK (default) is for nesting; for a wide LR graph prefer `direction:"TB"` or split into zoom levels.

**Answers:** how a request or command moves through the system, which component owns each decision, and exactly what data crosses each boundary, including on the failure paths.

## Shape

- **`P.graph("arch", …)`**: components. Kinds: `actor` (users/clients), `service`, `store`, `queue`, `external` (third parties, dashed). Edge `kind: "async"` for queues/events.
- **`P.graph("<flow>-seq", { type: "sequence", … })`**: one sequence diagram per important flow.
- **`P.route(...)`**: every endpoint, command and event (`method: "EVENT" | "CMD"` for non-HTTP), with `req`, `res`, `errors`.
- **`P.entity(...)`**: every payload and table that crosses a boundary. Field notes say what's non-obvious (idempotency keys, nullability, units).
- **Overview states:** `overview` (architecture graph), `contract` (`Kit.routes()` + `Kit.schemas()`), and one state per sequence. Link them with `data-pk-hash` so the panel map shows how they relate.
- **Scenarios = simulations.** `...Graph.stepView("arch")` gives you, per step: `hop: [from, to]` (animated token), `payload` (JSON beside the graph, `hl` highlights changed keys), `entity` (schema card), `rows`, `badges` (e.g. `{ db: "1 row" }` derived from the model). Use `apply` to accumulate state (rows written, events published) so badges and later steps reflect it.

## What to simulate

1. **Happy path**: one step per hop. Each payload is the real shape on that wire.
2. **The failure that matters most**: declined, timeout, duplicate request, partial failure. Show what is *not* written or published.
3. **The concurrency or ordering case** if one exists: retries, at-least-once delivery, out-of-order events.

**Showing what is NOT written** (the point of a failure path): keep the hop on the component that refuses, put the reason in `payload` (e.g. `{ held: "calendar_busy" }`), mark refused rows with `mark: () => "bad"` (`gone` means *deleted*, not failed), and keep store badges unchanged ("0 events appended"). Add `P.decision` for whether a refusal leaves a trace in the log.

**Loops** (a notification delivered, then its action comes back in): draw them. Back edges route underneath the graph. Pin `rank` on nodes if the left-to-right order comes out wrong.

Prefer naming the exact field that makes a guarantee hold (`Idempotency-Key`, `event_id`, `version`) and highlighting it with `hl`.

## Seams and future phases

If the design has a seam that will change later (local → server, sync → async, deterministic → model-backed), draw both sides: a second graph or a scenario labelled "Phase 2", plus a `P.decision` stating what must *not* change across the seam. That's the part delivery needs to protect.

## Hand-over questions that work

- "Is ownership right — should X decide this, or Y?"
- "Which failure path is missing?"
- "Is this payload the contract, or leaking internals?"
