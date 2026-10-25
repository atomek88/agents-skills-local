# Prototype → Harvest → Delivery: skill family design

Status: v1, 2026-10-16. Owner: Tomek. Lives outside `skills/` so the loader never reads it.

## Goal

Throwaway HTML prototypes that answer planning/design questions for **any** engineering domain, built so their evidence (screenshots, graphs, routes, schemas, decisions) can be **harvested** into specs that drive delivery. The prototype dies; the evidence lives.

## Units

| Unit | Kind | Job |
|---|---|---|
| `skills/prototype/` | skill (router) | Pick a lens, scaffold from the kit, build to the contract, review with the user. Throwaway. |
| `skills/prototype/references/<lens>.md` | lens guides | screens · pipeline · service · concept · logic. Loaded on demand. |
| `skills/prototype/assets/kit/` | copied into every prototype | `kit.css` `kit.js` (core) `screens.js` (frames + stack nav) `graph.js` (DAG/flow/sequence SVG + pulses) |
| `skills/prototype/assets/templates/<lens>.html` | starter pages | Working example per lens, replaced with real content. |
| `skills/prototype/scripts/new.sh` | scaffold | `new.sh <lens> <topic> [repo]` → `prototype/<topic>/` |
| `skills/prototype-harvest/` | skill | Capture → catalogue → spec draft → acceptance checklist → archive → hand off to planning → parity check later. |
| `skills/prototype-harvest/scripts/capture.mjs` | zero-dep node | headless Chrome: dumps manifest, validates, screenshots every capture target, writes contact sheet. |
| `skills/prototype-harvest/scripts/harvest.mjs` | zero-dep node | manifest → `catalogue.md` (tables, mermaid map, schemas, routes, scenarios, decisions). |
| `skills/prototype-harvest/scripts/compare.mjs` | zero-dep node | prototype PNGs vs build PNGs → side-by-side parity HTML. |

## The contract (what makes harvest possible)

1. **Every view state is URL-addressable.** Screens: `#/<stack>/<of>/<ids>`. Scenarios: `#/s/<scenario>/<step>`. Variants: `?variant=`.
2. **The page declares a manifest** through the kit API (`P.state`, `P.scenario`, `P.entity`, `P.route`, `P.edge`, `P.decision`, `P.question`). Screen exits are auto-extracted from `data-go` links.
3. `?capture=1` → review chrome hidden, animations off, deterministic. `?dump=manifest` → body becomes the manifest JSON (incl. render `errors`).
4. Decisions + open questions are first-class manifest data, shown in the review panel, carried into the spec.

## Lifecycle

`prototype/<topic>/` (throwaway, in repo root) → review rounds → verdict → harvest to `prototype/<topic>/evidence/` (`png/`, `manifest.json`, `contact.html`, `catalogue.md`, `spec.md`, `acceptance.md`) → prototype archived on branch `prototype/<topic>` and removed from main (user confirms git ops) → spec feeds planning (`superpowers:writing-plans` or project planner) → `compare.mjs` parity check against the real build.

## Non-goals (YAGNI)

No npm deps, no build step, no living reference site, no Playwright requirement (MCP browser optional for interactive checks), no framework.

## Test plan

1. Scaffold every lens template, capture it, zero render errors, PNGs non-empty.
2. Fresh subagents with no conversation context build Carpe prototypes using only the skill: screens (port round-1), service (spine request flow simulation), pipeline (event log → projections).
3. Harvest one end to end; review catalogue + spec + contact sheet.

## v1.1 — what testing changed (2026-10-19)

Tested by scaffolding + capturing all 5 lens templates, then 3 fresh subagents (no conversation context) building real Carpe prototypes from the skill alone: `carpe-app` (screens, 34 states), `carpe-spine` (service, 4 scenarios), `carpe-projections` (pipeline, 16-node DAG, 4 scenarios). Their friction logs drove:

- **capture.mjs**: Chrome run in its own process group with a SIGKILL watchdog (helpers held stdout → hangs); retries; capture mode exempt from phone-width media queries; frame margin for box-shadow bezels; measure pass reports height *and* width so wide graphs widen the shot; `--only a,b,c` exact ids; fails loudly when `--only` matches nothing; contact sheet merges partial runs.
- **kit**: `P.fixture` (model-only views become URL-addressable + harvested); variant screens' exits unioned across variants; sheet + base `after` both run; `Kit.diff` (before/after by key, changed cells), marks `changed|bad|warn|hl`, `mark(row, i)`; `Kit.routes` shows req→res + errors; canvas width follows `capture.width`; more screens primitives (`.stepper .radiocard .fab .tile .divider .codebox`, card-with-check).
- **graph.js**: DFS cycle breaking (loops route under the graph), per-column gaps sized to edge labels, fan-in/fan-out ports, fan-out labels near target, store labels clear of the cylinder lip, badges above nodes, unique marker ids, labels drawn above edges, node text clipped to box, **hop/token/focus on a non-edge throws → `--check` catches it**; `stepView` side is additive + `above`/`below` hooks, step fields may be functions of ctx, badges merge.
- **docs**: capture-id format, `P.state` full options, escaping rules, page-local CSS + tokens, porting a hand-built prototype, event-sourced projections in pipeline, "showing what is NOT written" + loops in service.

Known limits (accepted): edges that skip columns can pass near intermediate nodes (no dummy-node routing; pin `rank`); ~3–5 s per capture (two Chrome launches per canvas view).

## v2 — problem space vs solution space (2026-10-21)

Three skills, one kit:

```
gedanken (problem space) ──shape.json──► prototype (solution space) ──► prototype-harvest (evidence pack) ──► Anaxi (spec depth)
```

- **gedanken**: frame (≥3 framings, core tension, invariants, extremes) → visual brief → seeded, parameterised simulation comparing candidates on identical inputs → `P.shape`. Representations are a vocabulary (`gedanken/references/representations.md`), not a menu; inventing views is expected.
- **prototype**: starters screens/service/pipeline/logic; step 0 triage (incl. Anaxi nudges → which starter); `new.sh --from shape.json`.
- **harvest**: evidence only (no spec writing). Adds `anaxi.md` (evidence by Anaxi core question + paste-ready checklist), `charts/*.vl.json`, `shape.json`.
- **kit**: vendored libs copied per page (`vendor.sh`): ELK (layout, nesting, routing), Vega-Lite (charts as data), d3 (sankey/tree/treemap), three.js, highlight.js, Mermaid. Kit adds params/presets/seeded `Kit.rand`, memoized scenarios, keyframes, `P.zoom` (drill-down + overlays + boundaries), `P.chart`, `P.code` + `Trace.view`, `Space` (canvas/3D), `P.shape`, `P.async`/`P.idle`.
- **capture**: one CDP session (≈0.2 s/view), crawl = real hit-tested clicks incl. SVG drill nodes, `--disable-ipc-flooding-protection` (Chrome silently throttles history API otherwise), SwiftShader for WebGL.

Anaxi interop verified with `anaxi-check` on a scratch project: evidence pack under docs/ creates no items or errors; `## Visuals` canvas holds the links; nudges ask for exactly D2.shape/D2.decisions which anaxi.md supplies; Certainty 2→1 (simulation) dropped target D3→D2 for the same item.

## v2.1 — handoff and Anaxi loop hardened (2026-10-22)

Second round of fresh-agent tests (gedanken on Carpe nudge timing → prototype from its shape.json) drove: per-page `shape.<page>.js` (routing by page type; questions keep level + stable id), `P.state` replaces in place, auto zoom levels from drill links, `shape.model` files loaded, `P.answer(id)` / `refines:` reconciled in a topic-level `anaxi.md`, step data (hop/payload/rows/out) kept in the manifest, traced code exported, `P.check` invariants (fail `--check`), timeline events/bands/lanes, ELK `rank` → partitions, per-page evidence folders, `cfg.start` respected, `--only =exact`, clipped-content warnings, `UI.lockscreen`/`UI.notification`, SwiftShader only for three.js pages (else 5× slower).
Verified: carpe-nudges topic (gedanken + service + screens) → digest with 10 open / 3 answered → pasted into an Anaxi item → `anaxi-check` parses all 17 items, 0 errors.

## v2.2 — refine loop without coupling (2026-10-21)

- Topic digest checklist lines carry stable ids (`<!-- q:<P.question id> -->`, `<!-- a:<FNV of assumption text> -->`). Verified: anaxi-check parses them unchanged (comment ignored).
- Re-harvest diffs against the previous digest by id → `## Since the last harvest` (🆕 new · ✅ answered · ↩️ reopened · ➖ dropped). This is the whole bridge: a file contract, no Anaxi changes.
- Decided with user: skills and Anaxi stay independent. No Anaxi-side `evidence:` field, no Anaxi skill knowledge of evidence packs. `profile: spike` already documented in Anaxi PROFILES.md ("prototypes, investigations", max D2).

## v2.3 — names (2026-10-22)

- `explore` → **`gedanken`** (skill, starter `new.sh gedanken`, page `gedanken.html`, lens `gedanken`, evidence folder `<topic>/gedanken/`). Reason: clash with Claude Code's built-in `Explore` agent type; the name is the thought experiment, imagined then made visible.
- Fathom → Anax → **Anaxi**: `P.init({ anaxi })`, digest `anaxi.md`, `anaxi-check`. No compatibility shims kept.
