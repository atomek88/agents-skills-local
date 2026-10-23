# Changelog

Versions before the repo existed are summarised from `docs/DESIGN.md`.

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
