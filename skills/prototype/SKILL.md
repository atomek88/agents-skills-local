---
name: prototype
description: Builds a throwaway, clickable HTML prototype of a solution before real code is written — mobile/web screen maps and flows, backend request and data-flow simulations, data-pipeline DAGs with schemas and sample rows, and state machines — verified by an automatic click-through. Use when the user wants to prototype, mock up, wireframe, map screens or routes, visualize an architecture, pipeline, DAG or sequence, simulate how a request or data moves, or sanity-check logic. Starts from an exploration's shape.json when one exists (see the gedanken skill for problems not yet understood). Built so prototype-harvest can distill it into an evidence pack.
---

# Prototype

A prototype is **throwaway code that answers a question about the solution**: which screens, which boundaries, which data, which states. The code dies; the evidence (screenshots, maps, data shapes, decisions) is harvested into an evidence pack that feeds delivery. Build every prototype so that harvest is mechanical.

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

**0. Triage.** If how the solution should work is still unknown or contested ("which approach", "what happens if", unfamiliar mechanics, several viable designs), run the **gedanken** skill first and say so in one line. If `docs/prototypes/<topic>/gedanken/shape.json` exists, start from it. Otherwise proceed: the solution's shape is known when its screens, endpoints or tables are already named somewhere.

**With an Anaxi item, let its gaps pick the work.** Run `anaxi-check nudges @item` (`node <anaxi>/tools/anaxi-check.mjs`). If it isn't installed, read the levels on the shape's open questions and the item's unchecked boxes instead. Build only what answers the open questions:

| Anaxi says | Build |
|---|---|
| D1.behavior / D1.acceptance missing | `screens` prototype (flows, fixtures for edge cases); acceptance.md feeds D1.acceptance |
| D2.shape / D2.decisions missing and Certainty scored 2 (guessed) | **gedanken**: compare candidates; a simulation can drop Certainty to 1 and lower the target |
| D3.contracts / D3.failure missing | `service` or `pipeline` prototype: routes, entities, failure scenarios |
| item at its target (🎯) | nothing: don't prototype what's already designed enough |

**1. State the question.** One sentence, from the user's words. It goes in `P.init({ question })`; add `anaxi: "@item"` if the work belongs to an Anaxi item.

**2. Pick the starter.** One per page; one topic may hold several pages (a mobile app with an event-sourced backend = `screens` + `service`, next to the exploration's `gedanken.html`).

| Starter | Question shape | Repo signals | You get |
|---|---|---|---|
| `screens` | What screens exist, how are they reached, what should one look like? | `*.xcodeproj`, SwiftUI, Android, React/Vue/Svelte, routes/pages dirs | Device or browser frame, stack navigation, sheets, variants, auto-extracted route map |
| `service` | How does a request move; what crosses each boundary? | handlers, OpenAPI, protos, queues, `docker-compose` | Component graph (ELK), sequence diagrams, routes, entities, hop-by-hop payloads |
| `pipeline` | What does each stage take in and emit; bad, late, duplicate data? | dbt, Airflow/Dagster, Spark, SQL models, Kafka | DAG, schema cards, rows flowing stage by stage, failure/backfill scenarios |
| `logic` | Does this state model handle the awkward cases? | reducers, state machines, domain rules | Pure liftable module, free play, guided scenarios, state graph |

These are starting points, not walls. Any page can add the kit's other views: zoom levels and overlays, charts, timelines, matrices, code traces, 2D/3D (see the kit reference). Detect from the repo and prompt. If two starters fit equally or none does, ask **one** multiple-choice question.

**3. Scaffold.** `scripts/new.sh <starter> <topic> [--with libs] [--from shape.json]` creates `prototype/<topic>/index.html` (further pages `<starter>.html`) plus a copy of the kit. With `--from`, each page gets its own `shape.<page>.js`: screen states go to the screens page; graphs (with zoom levels), entities, routes and logic states go to the others; decisions and questions (with levels and ids) go to the topic's first page (`index.html`). The exploration's model file (`shape.model`) is loaded too. Re-declaring a stub's id replaces it in place. Libraries are copied per page: `elk` (graph layout, nesting), `vega` (charts), `d3` (sankey, trees), `three`, `hljs`, `mermaid`. Add more later with `scripts/vendor.sh <page> <libs>`.

**4. Build.** Read [references/kit-api.md](references/kit-api.md) and the starter guide: [screens](references/screens.md) · [service](references/service.md) · [pipeline](references/pipeline.md) · [logic](references/logic.md).

**5. Validate.** Run `node ~/.claude/skills/prototype-harvest/scripts/capture.mjs <page.html> --check`. In one headless session it renders every view, **clicks everything a user could tap** and checks where each tap lands, and walks every scenario. Fix and re-run until it prints `✓ manifest ok · navigation verified`. Treat "never reached by clicking" as a question: is the door missing, or is the entry outside the app (record that with `P.edge`)?

**6. Look at it.** Capture key states in one run (`capture.mjs <page> --only home--A,profile,happy--04 --out <scratch-dir>`; ids are `<state>`, `<state>--<variant>`, `<scenario>--NN`, plus `@<preset>`; prefix `=` for exact match only, quoted in zsh: `--only '=day'`) and *view the PNGs*. Fix what's broken before the user sees it.

**7. Hand over.** Give the path (double-click opens it; works from `file://`), the variant keys, every decision you made without the user (also recorded with `P.decision(text, "assumed")`), and 2–4 concrete review questions.

**8. Iterate, then harvest.** Settled answers go in `P.decision`, open ones in `P.question(text, { level: "D3" })`. Answer a question inherited from the exploration with `P.answer(id, text)`; the ids are listed at the top of `shape.<page>.js`, and the topic digest closes it. When the question is answered, use **prototype-harvest**.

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
