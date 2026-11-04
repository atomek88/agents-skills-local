# Kit API

The kit is copied into `prototype/<topic>/kit/` by `new.sh`. Load order in a page:
`kit.css` (+ `screens.css`) and vendored libs (`<!--VENDOR-->`, via new.sh/vendor.sh) → `kit.js` → `P.init({...})` → kit modules
(`screens.js`, `graph.js`, `charts.js`, `trace.js`, `space.js`) → `shape.js` (`<!--SHAPE-->`, from `--from`) → your declarations → `P.start()`.

## Contents
- Core (`kit.js`): init, states, scenarios, actions, declarations, parameters
- Layers: zoom levels, nesting, overlays
- Charts (`charts.js`) · Code trace (`trace.js`) · Space (`space.js`)
- Shape, Anaxi, async
- Canvas helpers (`Kit.*`)
- Screens (`screens.js`, `UI.*`)
- Graphs (`graph.js`, `Graph.*`)
- URL modes

## Behaviours you would otherwise find in the source

- **Fixtures** (`P.fixture`) inherit the base state's `render` and `notes`; actions mutate the *real* model; **exits from a fixture land on the real model** (a signed-in fixture's Continue renders as a guest). A path that needs a changed model across screens is a scenario, not fixtures.
- **Click precedence:** `data-act` runs first; if the same element also has `data-go`, the view then navigates (act-then-go). Without `data-go`, the page re-renders in place.
- **The crawler** (capture.mjs) clicks `data-go` and `data-pk-hash` doors only, never `data-act`; it follows stacks up to 10 deep, walks up to 200 scenario steps, and crawls onward from states first reached through a scenario. A state only linked from the review panel counts as unreached; give it a canvas door. `P.edge` targets count as declared entries.
- **Seeds:** a model gets `__seed` from `?p.seed` or `P.init({ seed })` when either is set, else keeps the seed its `init` gave it, else 1. `Kit.rand(m)` is browser-only; a `model.js` that also runs in Node carries its own copy of the generator (`new.sh gedanken` scaffolds one).
- **Presets × keyframes:** `presets: true` on a state or scenario captures it once per preset; a scenario's default keyframes (every step when ≤ 40) multiply by the preset count. Set `keyframes` explicitly on long scenarios.
- **`Kit.table` escapes cell text** and sets cells `white-space: nowrap`. Markup goes through `cells`/`mark`, not into the values. Wide tables in a `stepView` side pane take the whole row automatically; elsewhere `.pk-canvas .pk-table td { white-space: normal }` lets prose wrap.
- **Fixtures inherit `variants`** from their base state and are captured once per variant; set `variants: false` on a fixture whose view doesn't depend on the variant. Capture ids carry the variant suffix (`cart-oos--A`), so `--only '=cart-oos--A'`.
- **Page CSS vs kit CSS:** graph.js and charts.js inject their styles at load, after your `<head>` rules; scope overrides as `.pk-canvas .gx-side { … }` to win.
- **`Chart.render(el, id, { spec })`** shallow-merges `spec` over the registered one; to change one encoding, clone and edit. `Chart.timeline` takes `domain: [min, max]` and `xAxis` for the time scale.
- **ELK** (vendored `elk`) reserves an edge-label lane per layer: wide LR graphs get very wide and the capture widens with them. Use it for `parent:` nesting; otherwise the built-in layout, `direction: "TB"`, or zoom levels.
- **`P.idle()`** waits for `P.async` promises and gives up after 20 s with a render error, so a stuck chart can't hang a capture.
- **Panel modes:** `P.init({ panel })` is `off` (reader: canvas + a thin prev/next bar; explorations default here), `min` (title, now, map; prototypes default here) or `full` (params, log, harvest). Controls on the canvas: `Kit.slider(name)` for a declared `P.param`; `P.param(name, { type: "toggle" })` renders a checkbox.
- **Summary, claims, flows, stimuli:** `P.summary(text, lines)` + `Kit.summary()`; `P.explain({ claims: [{ text, view, status }] })`; `P.flow(id, { steps: [{ state, model, stimulus, dur, note }] })` (a scenario that renders each step in the device frame under a moments strip); `P.stimulus(kind, label, { to, act })` (a `.pk-sim` tray: hidden in screenshots via `html.pk-shot`, visible and crawled during the crawl). capture.mjs writes `SUMMARY.md` and appends to `PROCESS.md` beside the page on every run.
- **Replies travel against edges:** `hop: [api, agent]` on a graph that has `agent → api` runs the token backwards; no reverse edge needed. `Kit.table(rows, { raw: ["col"] })` leaves those cells' HTML unescaped (pills, badges).
- **Decisions can be computed.** `P.decision` runs at script load, so a verdict computed from the model (run it at load; ~100 ms is fine) stays true under every preset. Captions should be computed the same way.

## Calls an exploration uses

- `P.init({ lens:"gedanken", question, seed })`
- `P.param(name, { min, max, step, default, label })` · `P.preset(name, values)` (a preset sets every param)
- `P.scenario(id, { init(params), steps:[{ label, apply(m, params, i), note }], keyframes, presets:true, render(ctx), after(ctx) })` — `steps` is an array (`Array.from({ length: n }, …)` for n steps); each step's `apply` returns the next model
- `Model.rand(m)` from model.js (same generator as `Kit.rand`; model.js runs in Node)
- `P.runScenario(id, params, n)` → model after n steps · `P.check(name, (params) => ({ ok, detail }))`, evaluated per preset · `P.runChecks()`
- `P.state(id, { presets:true, render(ctx), after(ctx) })` for sweeps, matrices and Monte Carlo views
- `P.chart(id, { type, data, spec })` + `Chart.render(el, id)` (registered charts are harvested as `charts/*.vl.json`; `Chart.matrix/timeline/sankey` output is picture-only unless also registered) · `Chart.vega(el, spec)` · `Chart.timeline(el, items, { domain, xAxis })`
- `P.graph(id, { nodes, edges, overlays })` + `P.zoom(graphId, { title, parent })` (node graphs and sequences)
- `Space.canvas(el, { width, height, draw(g, w, h) })`, `Space.dot/grid/label`
- `P.decision(text, "made"|"assumed")` · `P.question(text, { level })` · `P.shape({ approach, rejected, graphs, entities, routes, states, model })` · from a prototype: `P.reopen(questionId, text)` sends a point back to the exploration's digest

## Core — `P`

```js
P.init({
  title, question,            // question is shown in the panel and harvested
  lens: "screens|service|pipeline|logic|gedanken",
  frame: "iphone|android|browser|desktop",  // screens only
  home: "home",               // screens: base screen for sheets + back-from-empty
  start: "overview",          // first state for the map, the crawl and an empty URL (default: first declared)
  variants: { A: "name", B: "name" }, variantLabel: "HOME",
  model: () => ({...}),       // shared in-memory model for actions
  capture: { width: 1180, height: 560 },   // canvas capture size (height grows to fit)
  playMs: 1700,               // scenario autoplay speed
});

P.state(id, { title, group, kind: "screen|sheet|action", stub, notes, variants: true,
              over, half, cls: "grouped" | (ctx) => string,
              render: (ctx) => html, after: (ctx) => void });
// ctx: { P, model, state, variant, esc, Kit, UI?, route, el (in after) }
// variants:true → captured once per variant (ids: <state>--<variant>, e.g. home--B)
// over: screen shown under a sheet/action in its capture (default cfg.home) · half: half-height sheet
// after(): runs after mount — for the base screen and, when open, for the sheet (both).

P.fixture(id, of, { title, model: (m) => ({ ...m, quietToday: true }), ...overrides })
// Same screen as `of`, rendered with a tweaked copy of the model. Use it for every view that only
// exists in some model state (a tab inside a screen, a banner, an empty/full/error state) so it is
// URL-addressable, captured, and its exits reach the map. Actions still mutate the real model.

P.scenario(id, { title, desc, group, init: () => model,
                 steps: [{ label, note, apply: (m) => m2, ...anything your render reads }],
                 render: (ctx) => html, after: (ctx) => void, capture: {width,height} });
// ctx: { model (after step n), prev (before it), step (steps[n-1] or null at start), n, total, el }
// Step 0 = start. Every step is a URL (#/s/<id>/<n>) and a capture.
// Models are deep-copied (structuredClone) before each apply: keep them plain data (no functions, class instances).
// Step label + note become the lede ("Step 3/6 · label. note").

P.action(name, (model, arg) => void)   // <button data-act="name:arg"> → mutates model, re-renders, logged
P.graph(id, def)        // see Graphs — harvested as mermaid
P.entity(name, { desc, fields: [[name, type, note?, key?]], example? })   // key: "pk" | "fk" | "idx"
P.route({ method, path, summary, req, res, errors: [] })   // method may be GET/POST/…/EVENT/CMD
P.edge(from, to, label, mode = "link")  // extra map edge the UI can't express (deep link, notification, first-run routing)
P.decision(text, "made" | "assumed", { level: "D2" })   // shown ✓/? in panel; harvested (level = Anaxi level, optional)
P.question(text, { level: "D3", id, refines })         // refines: id of an earlier question this one sharpens · open question → "must answer before build" + anaxi.md checklist (id: stable, defaults to a text hash)
P.answer(id, text, { level })                          // closes a question (this page's or inherited via shape.<page>.js); recorded as a decision
P.inspect(html, title)        // panel-only extra detail (NOT captured)
P.log(msg)
P.start()                     // last line
```

In-page links between canvas states: `<button data-pk-hash="#/schemas">`. These are auto-extracted as exits.

Capture ids: state `<id>` · variant screen `<id>--<variant>` · scenario step `<scenario>--<NN>` (00 = start).
`capture.mjs --only a,b,c` takes exact ids or substrings, comma-separated.

**Page-specific CSS** goes in a `<style>` in the page `<head>`, after the kit stylesheets. Use the `--pk-*` tokens
(`--pk-ink`, `--pk-ink-2/3`, `--pk-fill`, `--pk-line`, `--pk-accent`, `--pk-accent-soft`, `--pk-ok`, `--pk-bad`) so captures stay coherent.

## Canvas helpers — `Kit`

| Helper | Renders |
|---|---|
| `Kit.json(obj, { hl: ["key"] })` | Dark JSON block; `hl` highlights keys (what changed on this hop) |
| `Kit.table(rows, { cols, mark: (r, i) => "new"\|"gone"\|"changed"\|"bad"\|"warn"\|"hl", cells: (r, i) => [cols] })` | Row table. `gone` = deleted (struck through); `bad` = failed/held, not deleted; `cells` highlights changed cells |
| `Kit.diff(beforeRows, afterRows, { key, cols })` | Before/after table by key: inserts `new`, deletes `gone`, updates `changed` with changed cells highlighted. Use for upserts/corrections |
| `Kit.schema("Entity")` / `Kit.schemas([names])` | Schema card(s) for registered entities |
| `Kit.routes([list], { full })` | Route table with `req → res` and errors (`full: false` for the compact form). Unknown methods render blue |
| `Kit.stub(title, [items])` | Purple "Stub · next round" badge + intended contents |
| `Kit.esc(s)` | HTML-escape. **Escape every user-ish string you interpolate.** |

## Screens — `UI` (after `screens.js`)

```js
UI.go(id, mode = "push", label)   // attrs for a link: push | sheet | root | back
UI.nav(title, { back: "Home", right: html })
UI.sheetHead(title, rightHtml)
UI.row(icon, label, { to, mode, val, sub, toggle: bool, act: "name:arg", danger })
UI.list([rows], "Section head")
UI.stub(title, [items])
```
Escaping: `title`, `label`, `val`, `sub`, `head` are escaped; `right` (nav) and `ic` (row icon) are raw HTML.
System surfaces: `UI.lockscreen(body, { time, date })` and `UI.notification({ app, title, body, time, icon, expanded, actions: [{ label, go, mode, act }] })`.
Render them as ordinary states (a lock-screen state per notification moment); `P.init({ clock: "14:10" })` sets the status-bar time.
CSS primitives (screens.css): `.pad .largetitle .sub .tiny .caps .btn(.primary|.accent|.outline|.ghost|.apple) .link .field .fieldlabel .divider .list .row .toggle(.on) .segmented .avatar(.lg) .tabbar .fab .grid2 .tile .stepper .radiocard(.on) .codebox`.
Card with a check: `<div class="card [done|next]"><button class="check" data-act="toggle:1">✓</button><button class="body"><div class="t">Title</div><div class="cue">cue</div></button><div class="pips"><i class="on"></i><i></i></div></div>`.
Kinds: `sheet` slides up (set `half: true` for a half sheet); `action` is an iOS action sheet whose body is `<div class="group">…</div>` blocks.

## Graphs — `Graph` (after `graph.js`)

```js
P.graph("arch", { title, direction: "LR" | "TB",
  nodes: [{ id, label, sub, kind, rank }],          // kind: source transform store sink service queue external actor
  edges: [{ from, to, label, kind: "async" | "data", labelAt: 0..1 }],
  gap: 84 });   // min gap between columns; columns auto-widen to fit their longest edge label
P.graph("seq", { type: "sequence", title, actors: [{ id, label, kind }],
  messages: [{ from, to, label, kind: "sync" | "async" | "return" }] });

Graph.render(el, "arch", { focus: [ids], hop: [from, to], hopLabel, badges: { id: "3 rows" }, tokens: [{ from, to, label }] })
Graph.sequence(el, "seq", { upTo: n })      // message n highlighted, later ones dimmed
Graph.stepView("arch" | "seq", { side, above, below, badges })   // each: (ctx) => html | ({})
// → { render, after } to spread into a P.scenario. Reads per step (each may also be a function of ctx):
//   hop:[from,to] (animated token; must be an edge — --check fails otherwise), focus:[ids], badges, tokens,
//   payload (+ payloadTitle, hl: keys to highlight), rows (+ rowsTitle, mark), entity (schema card), msg (sequence: message n)
// side() is ADDED after the default panes, full width. above()/below() wrap the whole view (e.g. a "world after this step" table).
// badges: option badges merged with step badges (step wins).
```
Layout is automatic: cycles are broken (loop edges route underneath everything), columns are crossing-reduced, edge endpoints spread on fan-in/fan-out, fan-out labels sit near the target.
Edges that skip columns route through their own lane. Use `rank` to pin a node's column (works with and without ELK; with ELK it becomes a layer partition). Keep edge labels ≤ ~18 chars and put detail in the node `sub`.
In captures, wide graphs widen the screenshot instead of shrinking; interactively they scale to the canvas (`capture.width` sets the canvas max width).

## URL modes (used by harvest, handy for you)

| URL | Effect |
|---|---|
| `?variant=B` | select variant |
| `?capture=1` | hide panel and switcher, kill animations (what screenshots use) |
| `?dump=manifest` | render every view off-screen, then print the manifest JSON (with `errors`) |
| `?measure=1` | report rendered height (capture uses it so tall canvases aren't cropped) |

## Parameters, presets, randomness (simulations)

```js
P.param("rate", { label: "Tickets / hour", min: 6, max: 40, step: 2, value: 20, unit: "" })  // read P.params.rate; URL ?p.rate=24; panel slider
P.preset("busy", { rate: 22 }, "Busy hour")       // states/scenarios with presets:true are captured once per preset (id suffix @busy)
P.init({ seed: 7 })                               // default seed; ?p.seed= overrides
Kit.rand(m)                                       // seeded [0,1) — state lives in the model (m.__seed), so replays are exact
```
Scenario extras: `init(params)`, `apply(model, params, i)`, `presets: true`, `keyframes: [0, 30, 120]` (captured steps; default every step up to 40, else 6 evenly spaced). Long scenarios get a scrubber in the panel; steps are memoized.

## Layers: zoom levels, nesting, overlays (ELK)

```js
P.graph("system", { nodes: [{ id: "router", label: "Router", kind: "service", drill: "router" }, { id: "q", label: "Queue", parent: "zone" }, { id: "zone", label: "Support" }],
  edges: [...], overlays: { load: { label, legend, dimOthers, nodes: { q: { badge, badgeColor, tint, sub } }, edges: { "a>b": { label, color, width } },
                                    boundaries: [{ label: "TRUST ZONE", nodes: ["a", "b"], color }] } } })
P.zoom("system", { title, lede, group })                  // state #/zoom-system (+ #/zoom-system~load per overlay) with breadcrumbs
P.zoom("router", { title, parent: "system" })              // deeper level; ⊕ on the parent's node opens it
Graph.render(el, "system", { overlay: "load", drillLinks: true, focus, hop, badges, tokens })
```
`parent:` nests nodes inside a container (needs `elk`). `drill:` links to another graph's zoom level. With ELK loaded, layout is async; the kit waits for it before capture.

## Charts — `Chart` (needs `vega`; sankey/tree/treemap need `d3`)

```js
P.chart("waits", { title, spec: { mark: "line", encoding: {...} } })   // Vega-Lite spec without data (title merged in) → harvested as charts/waits.vl.json
Chart.render(el, "waits", { data: rows })                              // async
Chart.view("waits", (ctx) => ctx.model.history, { above, below })      // { render, after } for a scenario
Chart.timeline(el, [{ lane, start, end, label, kind }], { lanes, events: [{ lane, at, label, kind }], bands: [{ start, end, label }], now, title })  // swimlanes: bars, point events, full-height shading
Chart.matrix(el, [{ x, y, value }], { title, scheme })                  // many-to-many heatmap
Chart.sankey(el, { nodes: [{ id, label }], links: [{ source, target, value }] })
Chart.tree(el, { name, children }) · Chart.treemap(el, { name, children: [{ name, value }] })
Chart.vega(el, fullSpec, where)                                         // any Vega-Lite spec, kit-styled
```
Register what a d3 view shows with `P.chart(id, { type: "sankey" | "tree" | "treemap", data })` so harvest keeps the data.

## Code trace — `Trace` (optional `hljs` for colour)

```js
P.code("policy", { title, lang: "swift", file: "NudgePolicy.swift", source: `...` })
P.scenario("trace", { title, steps: [{ label, line: 12, lines: [12, 14], vars: { sent: 3 }, stack: ["decide", "policy"], out: "hold", note }],
  ...Trace.view("policy", { graph: "calls", side, above, below }) })   // changed variables highlighted; stack top focused in the call graph
```

## Space — `Space` (3D needs `three`)

```js
Space.view({ kind: "canvas", width, height, draw: (g, ctx, { W, H }) => { Space.grid(g, W, H); Space.dot(g, x, y, r, color); Space.label(g, text, x, y); } })
Space.view({ kind: "three", width, height, camera: { pos: [8, 8, 12], look: [0, 0, 0] }, build: (THREE, scene, ctx) => { scene.add(...) } })
```
One deterministic frame per render, with no free-running animation loop. Use 3D only when depth carries information.

## Shape, Anaxi, async

```js
P.init({ anaxi: "@item" })                 // links this page to an Anaxi item (harvest → anaxi.md)
P.state(id, { anaxi: "D3.failure", ... })   // tag a view/scenario with the Anaxi core question it informs
P.shape({ approach, rejected: [{ approach, why }], graphs: [ids], entities: [names], routes: true, states: [{ id, title, group, kind, notes }] })  // → shape.json
P.async(promise, where)                       // custom async renders: the kit waits for them before capture/crawl
P.check(name, (params) => ok | { ok, detail })   // model sanity check: run per preset, harvested, fails --check when false
Kit.checks(title)                              // renders the checks as ✓/✗ for the current parameters
```
