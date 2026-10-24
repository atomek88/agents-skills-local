# Changelog

Versions before the repo existed are summarised from `docs/DESIGN.md`.

## 0.4.0 — 2026-10-24 (after experiment round 1: 7 fresh-agent runs, see `experiments/`)

Capture (break glass): `--timeout <min>` for the whole-run watchdog, `--view-timeout <s>` per view (a view whose async work never settles is marked failed and the run continues), phase timings on the ✓ line, `--check` writes crawl.json, reach ratio printed. Crawler: states first reached through a scenario are crawled onward; stack depth 10; 200 scenario steps; `P.edge` targets count as declared entries; clearer "never reached" message.
Kit: `P.idle` gives up after 20 s with a render error; act-then-go (`data-act` + `data-go` on one element); a declared seed (`?p.seed`, `P.init({ seed })`) wins over the model's own; `Chart.timeline` `domain`/`xAxis`; `stepView` side panes with wide tables take the whole row; `UI.frame(id, m)` renders a screen inside the device frame for scenarios.
Scaffold: `new.sh gedanken` creates `model.js` (pure model with its own seeded generator, Node-runnable) and loads it; pipeline starter without ELK by default; vendor tags indented.
Harvest: unlevelled decisions are `D?` like questions; fixtures fold into their base state on the map; check detail strings in the digests; reach ratio in the catalogue.
Docs: reading order and absolute script paths in every SKILL.md; per-starter call lists; kit-api **Behaviours** section (what was only in the source); gedanken rules for strongest-form candidates, identical instrumentation, swept rejections and per-claim citations; prototype "look at it as the owner would" and "facts you don't have are questions"; unattended mode in all three skills. RUBRIC: no-Anaxi, unattended and interrupted rules; G3/G8/G9/P4/P9 sharpened. `scripts/lab-index.mjs` builds one review page for a lab folder.

## 0.3.0 — 2026-10-23

- Repo created (`~/Professional/mindseye`); skills symlinked into `~/.claude/skills`. `selftest.sh` added.
- `explore` renamed **gedanken** (clash with Claude Code's built-in `Explore` agent type). Starter, page, lens and evidence folder follow.
- Fathom → Anax → **Anaxi** everywhere (`P.init({ anaxi })`, `anaxi.md`, `anaxi-check`). No compatibility shims.
- Topic digest: stable ids on every checklist line; **Since the last harvest** diff on re-harvest.

## 0.2.0 — 2026-10-21/22 (DESIGN v2–v2.1)

- Problem space vs solution space: new `explore` skill (framings → seeded simulations → `P.shape`).
- Kit: vendored ELK, Vega-Lite, d3, three.js, highlight.js, Mermaid; params/presets, seeded `Kit.rand`, keyframes, `P.zoom` with overlays, `P.chart`, `P.code` + `Trace.view`, `Space`, `P.check` invariants.
- Capture: one CDP session, hit-tested crawl, SVG drill clicks. `new.sh --from shape.json`, per-page `shape.<page>.js`, `P.answer`/`refines`, topic-level digest.

## 0.1.0 — 2026-10-16/19 (DESIGN v1–v1.1)

- `prototype` (screens/service/pipeline/logic starters, one kit) and `prototype-harvest` (evidence pack; spec writing removed).
