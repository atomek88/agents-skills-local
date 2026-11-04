---
name: prototype
description: Builds a throwaway, clickable HTML prototype of a solution before real code is written — mobile/web screen maps and flows, backend request and data-flow simulations, data-pipeline DAGs with schemas and sample rows, and state machines — verified by an automatic click-through. Use when WHAT to build is already known (its screens, endpoints, tables or states are named somewhere) and the user wants to see it: prototype, mock up, wireframe, map screens or routes, walk a request or rows through an architecture, pipeline or DAG, or check a state machine on awkward cases. If how it should work is still unknown or contested, the gedanken skill comes first and hands over a shape.json. Built so prototype-harvest can distill it into an evidence pack.
---

# Prototype

A prototype is **throwaway code that answers a question about the solution**: which screens, which boundaries, which data, which states. The code dies; the evidence (screenshots, maps, data shapes, decisions) is harvested into an evidence pack that feeds delivery. Build every prototype so that harvest is mechanical.

## Read in this order

SKILL.md (this) → the starter guide (its first section lists the calls that starter uses) → the template `new.sh` scaffolds (documentation: a worked example to replace) → [kit-api.md](../proto-kit/references/kit-api.md) only for a call that surprises you; its **Behaviours** section lists what you would otherwise discover in the kit's source. Scripts live under `~/.claude/skills/proto-kit/scripts/` and `~/.claude/skills/prototype-harvest/scripts/`; run them from the repo root or pass `--root <repo>`.

## Workflow

```
- [ ] 0. Triaged: shape known → here; not understood → gedanken first
- [ ] 1. Question stated in one sentence
- [ ] 2. Starter(s) chosen (detected, or asked)
- [ ] 3. Scaffolded with scripts/new.sh (--from shape.json when there is one)
- [ ] 4. Built per references/<starter>.md, to the contract
- [ ] 5. capture.mjs --check passes (render + click-through)
- [ ] 6. Looked at it myself (screenshots of key states)
- [ ] 7. Handed over with review questions
- [ ] 8. Iterated; verdict reached → prototype-harvest
```

**0. Triage** ([ROUTER.md](../proto-kit/references/ROUTER.md); gates and the unattended rule in [GATES.md](../proto-kit/references/GATES.md)). If how the solution should work is still unknown or contested ("which approach", "what happens if", unfamiliar mechanics, several viable designs), run the **gedanken** skill first and say so in one line. If `explore/<topic>/evidence/gedanken/shape.json` exists, start from it (`--from`; the exploration's `model.js` is copied in so every page reads one model). Otherwise proceed: the solution's shape is known when its screens, endpoints or tables are already named somewhere.

**With an Anaxi item**, let its gaps pick the work (optional): [references/anaxi.md](references/anaxi.md).

**1. State the question and the form.** One sentence, from the user's words, plus the *form* the answer takes: an iPhone app, a desktop web app, a request sequence, a DAG with rows, a state graph. Say it ("a browser-frame checkout, five pages, two entry variants"), because the form decides the starter, the frame, and what "complete" means. If the request is abstract ("help me understand", "which approach", "visualize how X behaves"), that is gedanken's job; hand it over. It goes in `P.init({ question })`; add `anaxi: "@item"` if the project uses Anaxi (see the reference above).

**2. Pick the starter, then confirm the plan.** When the user is present, before scaffolding, show in a few lines: the form and frame, the list of screens/stages/states you intend (and which are stubs), the 2–3 variants and what differs structurally, the fixtures or scenarios for the awkward cases, and the 1–3 questions whose answers change the build. Build after a nod. A plan the user corrects in one minute saves a prototype they have to reject in ten. (Unattended: proceed, and put the plan's questions in `P.question`.)

**Time and inputs that are not taps.** If the product's behaviour is in time (dwell, timeouts, grace periods, what shows for how long) or its inputs are speech, gaze, gestures, pushes or network events, the prototype must show *moments*, not stills: `P.flow(id, { steps: [{ state, model, stimulus: "voice: say copy", dur: "600 ms", note }] })` renders each step in the device frame under a moments strip and is harvested as a storyboard with a timing table; `P.stimulus(kind, label, { to | act })` puts the non-tap inputs in a review-only tray (hidden in screenshots, crawled like doors) and harvests them as the input vocabulary. The naked-prompt control beat the handsfree prototype exactly here (experiments/2026-11-02-baseline-handsfree.md).

**Scope.** Fewer screens, built properly, beat a complete map of stubs. Every screen the user will click should be real; stubs exist only to keep the map honest. 2–3 variants, not 4; one topic page unless two forms are genuinely needed (an app and its backend).

One starter per page; one topic may hold several pages (a mobile app with an event-sourced backend = `screens` + `service`, next to the exploration's `gedanken.html`).

| Starter | Question shape | Repo signals | You get |
|---|---|---|---|
| `screens` | What screens exist, how are they reached, what should one look like? | `*.xcodeproj`, SwiftUI, Android, React/Vue/Svelte, routes/pages dirs | Device or browser frame, stack navigation, sheets, variants, auto-extracted route map |
| `service` | How does a request move; what crosses each boundary? | handlers, OpenAPI, protos, queues, `docker-compose` | Component graph (ELK), sequence diagrams, routes, entities, hop-by-hop payloads |
| `pipeline` | What does each stage take in and emit; bad, late, duplicate data? | dbt, Airflow/Dagster, Spark, SQL models, Kafka | DAG, schema cards, rows flowing stage by stage, failure/backfill scenarios |
| `logic` | Does this state model handle the awkward cases? | reducers, state machines, domain rules | Pure liftable module, free play, guided scenarios, state graph |

These are starting points, not walls. Any page can add the kit's other views: zoom levels and overlays, charts, timelines, matrices, code traces, 2D/3D (see the kit reference). Detect from the repo and prompt. If two starters fit equally or none does, ask **one** multiple-choice question.

**3. Scaffold.** `~/.claude/skills/proto-kit/scripts/new.sh <starter> <topic> [--with libs] [--from shape.json] [--root <repo>]` creates `prototype/<topic>/index.html` (further pages `<starter>.html`) plus a copy of the kit. With `--from`, each page gets its own `shape.<page>.js`: screen states go to the screens page; graphs (with zoom levels), entities, routes and logic states go to the others; decisions and questions (with levels and ids) go to the topic's first page (`index.html`). The exploration's model file (`shape.model`) is loaded too. Re-declaring a stub's id replaces it in place. Libraries are copied per page: `elk` (graph layout, nesting), `vega` (charts), `d3` (sankey, trees), `three`, `hljs`, `mermaid`. Add more later with `~/.claude/skills/proto-kit/scripts/vendor.sh <page> <libs>`.

**4. Build.** Follow the starter guide (its first section is the call list); open [kit-api.md](../proto-kit/references/kit-api.md) when a call surprises you: [screens](references/screens.md) · [service](references/service.md) · [pipeline](references/pipeline.md) · [logic](references/logic.md).

**5. Validate.** Run `node ~/.claude/skills/proto-kit/scripts/capture.mjs <page.html> --check`. In one headless session it renders every view, **clicks everything a user could tap** and checks where each tap lands, and walks every scenario. Fix and re-run until it prints `✓ manifest ok · navigation verified`. Treat "never reached by clicking" as a question: is the door missing, or is the entry outside the app (record that with `P.edge`)?

**6. Look at it as the owner would.** Every prototype so far lost review points here, not on structure: fake data that contradicts itself (the same item shown as two things; copy saying "done" above an unticked row), a raw error code shown to a customer, a documented action silently dropped. Before handing over, read your own captures asking "would the person who wrote the docs sign this?" Capture key states in one run (`capture.mjs <page> --only home--A,profile,happy--04 --out <scratch-dir>`; ids are `<state>`, `<state>--<variant>`, `<scenario>--NN`, plus `@<preset>`; prefix `=` for exact match only, quoted in zsh: `--only '=day'`) and *view the PNGs*. Fix what's broken before the user sees it.

**7. Hand over.** Give the path (double-click opens it; works from `file://`), the variant keys, every decision you made without the user (also recorded with `P.decision(text, "assumed")`), and 2–4 concrete review questions. **Facts you don't have are questions, not inventions:** which payment methods, which carriers, what the error copy says. Invent a placeholder only when the map needs it, mark it `assumed`, and ask.

**Unattended** (no user can answer): never stop to ask; infer, record each inference as `assumed`, put what you'd have asked in `P.question`, skip harvest's archive step and commit on the current branch. Say so in the handover.

**8. Iterate, then harvest.** Settled answers go in `P.decision`, open ones in `P.question(text, { level: "D3" })` (level optional). Answer a question inherited from the exploration with `P.answer(id, text)`; the ids are listed at the top of `shape.<page>.js`, and the topic digest closes it. When the question is answered, use **prototype-harvest**.

## The contract (harvest depends on it)

1. **Every view is a URL.** `#/<state>`, `#/<a>/<b>` (screens stack), `#/s/<scenario>/<step>`, `?variant=`, `?p.<param>=`. A view that only appears after a tap must be a state, a fixture (`P.fixture`) or a scenario step.
2. **Declare, don't just draw.** Anything worth keeping goes through the API so it lands in the manifest: states, scenarios, graphs, charts, code, zoom levels, entities, routes, edges, decisions, questions. A diagram drawn by hand in HTML is invisible to harvest.
3. **Essential information lives on the canvas.** `?capture=1` hides the review panel.
4. **Deterministic.** No `Date.now()`, `Math.random()` (use `Kit.rand(m)`) or network in what renders.

## Rules

- **Throwaway and marked.** Lives in `prototype/<topic>/` with `PROTOTYPE.md`. Follow the repo's own convention if it has one.
- **Trivial to run.** Plain HTML/CSS/JS plus vendored files; no build, no npm, no server. Never link into the skill directory.
- **In-memory only.** Persistence is something a prototype *checks*, not something it depends on.
- **Wireframe fidelity by default.** Neutral palette plus one accent. Apply a real theme only when the question is visual.
- **Variants differ in structure,** not colour. 2–4 variants.
- **Stub, don't omit.** Undesigned screens or stages appear as stubs so the map stays complete.
- **No tests, no abstractions.** The exception is `logic`, where the pure module is the part worth lifting.
