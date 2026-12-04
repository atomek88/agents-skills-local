# Changelog

Versions before the repo existed are summarised from `docs/DESIGN.md`.

## 0.8.1 — 2026-12-04 (portable install)

- `install.sh`: links the four skills into `~/.claude/skills` and `~/.agents/skills` (plus `~/.codex/skills` when present) and adds the routing text for Claude Code (SessionStart hook), Codex (`~/.codex/AGENTS.md` block) and OpenCode (`instructions`). Re-runnable; backs up the JSON configs it edits.
- The hook text points at the routing table through `~/.claude/skills/proto-kit/…`, so the repo can live at any path.

## 0.8.0 — 2026-11-04 (owner feedback on the baselines: informal first)

- **Explain mode is informal first, deeper on request.** One scrolling page, no kit UI: three plain sentences, one simple picture or animation, then collapsed layers (`<details class="pk-layer">`: the mechanism in plain words · the real numbers · where it stops being true · what would change my mind · sources). The user prods to go deeper; the page grows only when depth demands it or the question turns into something to build. New `templates/explain.html` (an animated two-floor example, every number computed).
- The explain gate is three plain questions: what do you want to be able to say or do afterwards; how far (the idea / enough to use it / the frontier); is there a puzzle you're stuck on. Unattended: assume "the idea" plus the puzzles in the request, and say so on the page.
- Kit: screenshots open every `<details>` layer and freeze CSS animations (`html.pk-shot`); the reader bar appears only when a page has more than one view.
- Round 3 recorded: handsfree flipped to the skill with flows and stimuli; genes improved on form, not substance (explains the model, not the biology). The 0.8.0 explain arc puts the mechanism in the domain's words before any model number.

## 0.7.0 — 2026-11-04 (phase 1 of WHAT_TO_CHANGE, after the baselines)

- **Gedanken has two modes.** `explain` (default): summary first, the one picture, ≤ 2 more views, where the simple story breaks, sources; reader mode (no side panel, at most one control on the canvas); ends with `P.summary` + `P.explain({ claims })`. `compare` (`--mode compare`): the previous arc. New `templates/explain.html` + `model-explain.js` (a worked example whose every number is computed). The brief gate lists the request's clauses with the view that answers each.
- **Kit:** `P.init({ panel: "off" | "min" | "full" })` with a reader bar (prev · view · next); `Kit.summary()`, `Kit.slider(name)`, `P.param({ type: "toggle" })`; `P.summary`, `P.explain`; **`P.flow`** (screens with time: moments strip, per-step stimulus and duration, captured as a storyboard); **`P.stimulus`** (voice / gaze / time / push inputs in a review-only tray, crawled, harvested as the input vocabulary); `Kit.table` raw cells; replies run against edges (`hop` reversed); `P.runScenario` keeps the memo when params are unchanged; `shape2js` stubs follow the frame's idiom.
- **Capture:** writes `SUMMARY.md` and appends to `PROCESS.md` beside the page on every run (also on failure); `--crawl-timeout`; scope notes (> 6 views in gedanken, > 40 captures); Chrome relaunched once if it fails to start.
- **Harvest:** summary, claims, flow storyboards with a timing table, input vocabulary in the catalogue.
- **Rubric:** P5 "awkward cases, in time"; G11 depth in real-world units; G12 scored on the first screen only.
- Baseline results recorded (`experiments/2026-11-02-baseline-*.md`): the skills won every rigour criterion and lost the hand-off in two of three; this release is the response.

## 0.6.0 — 2026-11-02 (decoupling; after the three owner-run experiments, see docs/WHAT_TO_CHANGE.md)

- **proto-kit** is a fourth, library skill: the kit (`assets/kit`, `assets/templates`, `assets/vendor`), `new.sh`, `vendor.sh`, `shape2js.mjs`, `capture.mjs` and `kit-api.md` moved there; gedanken, prototype and prototype-harvest are process only and point at it. Symlink `~/.claude/skills/proto-kit`.
- **Explorations live in `explore/<topic>/`**, prototypes in `prototype/<topic>/`; evidence beside each page. `new.sh --dest` overrides. `--from` copies the exploration's model files into the prototype folder so every page reads one model; the gedanken template now declares `model: ["model.js"]`.
- One **ROUTER.md** (which skill), one **GATES.md** (stop-and-show and the unattended rule), one **DEPTH.md** (what a page must contain at layman / working / expert level) in `proto-kit/references`; the hook and the skills link to them.
- The gedanken brief declares `MODE` (explain · compare), `LEVEL` and `TAKEAWAY` instead of `AUDIENCE`.
- **shape.json both ways:** `P.reopen(questionId, text)` from a prototype; the topic digest shows the original question as reopened by that page.
- `docs/BASELINE.md`: the protocol and grading for comparing a skill run with a naked prompt (blind judged review + the owner's five-minute test; G11 depth at the declared level, G12 takeaway first).

## 0.5.0 — 2026-10-24 (after round 2)

**Evidence moved beside the page:** `prototype/<topic>/evidence/<page>/` (was `docs/prototypes/<topic>/<page>/`); capture's default `--out`, harvest, `new.sh --from`, selftest, lab-index and every skill text follow. Archive now removes only the page files and keeps `evidence/`. Gedanken: "simulate as little as the question needs" (walk-through → one seeded run → sweep → many seeds; Monte Carlo is not a step). `hooks/session-start.md` + a SessionStart hook in `~/.claude/settings.json` inject the routing rule and the gates into every session.
Gedanken: a second gate at **first look** (one comparison view confirmed before sweeps, Monte Carlo or verdict). kit-api: exploration calls as a list; `P.scenario` takes `steps` only; `Kit.table` wrap override; fixtures inherit `variants`. screens.md: correct `P.fixture(id, of, …)` signature. Kit: the seed reaches `init` as `params.seed`; the hop token sits early on the edge, clear of labels. Capture removes stale PNGs on a full run. Harvest: assumptions listed once (no "Confirm:" duplicates), correct line count, no self-loops on the map. `HANDOFF.md` added.
Gedanken text: the brief is **confirmed with the user before building** (framings, 2–4 candidates in strongest form, ≤ 6 views with sub-questions, presets, 1–3 questions); a **scope** rule (fewer, better; sweeps only for what the verdict rests on); rigour rules from both rounds: a disclosed assumption the verdict rests on is a sweep, the margin-setting and candidate-defining parameters first; if the verdict is a hybrid, run the hybrid; test the surprise, don't explain it; every bounded metric has a range check; a selection rule that is wrong or selects nobody is revised once and recorded; citations point at a view that displays the number; shape.json lists only what a view shows.
Prototype text: state the **form** (iPhone app, web app, sequence, DAG, state graph) with the question; abstract requests go to gedanken; **confirm the plan** (screens, variants, fixtures, questions) before scaffolding; scope: real screens over a map of stubs, 2–3 variants.
Kit: `P.zoom` on a sequence graph renders `Graph.sequence`; drill links and ⊕ on compound (parent) nodes; `Chart.render` leaves top-level width off facet/concat/repeat specs; `stepData` resolves function-valued step fields (rows etc.) with the step's context so harvest gets the data. Capture prints the page's exceptions and console errors when no manifest is produced. simulation.md: range / resolution / conservation checks; editing debris removed.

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
