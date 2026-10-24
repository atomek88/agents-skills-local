---
name: gedanken
description: Makes a problem visible before anything is designed or built — frames it several ways, finds the core tension, then builds a throwaway interactive model in the browser (simulations with parameters and seeded randomness, side-by-side comparison of candidate approaches on identical inputs, zoomable diagrams with overlays, timelines, matrices, flows, code traces, 2D/3D scenes) and ends with the approach that won and its shape. Use when HOW something should work is still unknown or contested: the user wants to understand a problem, compare approaches, simulate behaviour, reason about an abstract or unfamiliar mechanism, or asks "how would this work", "which approach", "what happens if", "why is this slow/unfair/fragile". Not for drawing a solution whose screens, endpoints or tables are already named (that is the prototype skill). Feeds prototype (shape.json) and prototype-harvest (evidence pack).
---

# Gedanken

Gedanken, after *Gedankenexperiment* (the thought experiment: imagine a world, run it, see what must happen), is for the **problem space**: what is really going on, and what could work. The output is understanding, plus a chosen approach with its shape. The code is throwaway. Prototype comes after and shapes the *solution* (screens, services, pipelines).

**The work is thinking; the page is how you show it.** Choose representations because they make one specific thing obvious that wasn't before, never because a template exists.

## Read in this order

SKILL.md (this) → [references/thinking.md](references/thinking.md) → the kit's [one-page call list for explorations](../prototype/references/kit-api.md#calls-an-exploration-uses) → only then the template that `new.sh` scaffolds (it is documentation: a worked example to replace, not a skeleton to fill). Read [simulation.md](references/simulation.md) before writing the model and [representations.md](references/representations.md) before the visual brief. Everything else in kit-api.md is reference for when a call surprises you.

## Triage (shared with the prototype skill)

| Situation | Route |
|---|---|
| The solution's shape is known (screens, endpoints, tables are named) | not gedanken → **prototype** |
| How it should work is unknown or contested; several viable designs; unfamiliar mechanics; "what happens if…" | **gedanken**, then prototype from its `shape.json` |
| The user only wants to understand something | **gedanken** alone; harvest it as evidence |

State the route in one line and proceed; the user can override. If the project uses Anaxi and the topic has an item, let its gaps decide: [references/anaxi.md](../prototype/references/anaxi.md).

## Workflow

```
- [ ] 1. Framed: ≥3 framings, one chosen, with the reason
- [ ] 2. Core tension + invariants + extremes written down
- [ ] 3. Visual brief: which views, each answering one sub-question
- [ ] 4. Model built (scaffolded, kit API), deterministic, parameterised
- [ ] 5. Candidates compared on identical inputs; sanity checks pass
- [ ] 6. capture.mjs --check clean; key frames looked at
- [ ] 7. Verdict + P.shape declared; handed over
```

**1–2. Frame before you model.** Read [references/thinking.md](references/thinking.md). Write the framings, the core tension, the invariants (what must always hold), and the extremes (what happens at 0, 1, ∞) into a `frame` state. Most of the insight comes here. A model of the wrong framing is precise and useless.

**3. Visual brief.** Write it as the first comment in the page:

```
QUESTION  the one decision this exploration informs
AUDIENCE  who must be convinced, and what they already believe
LAYERS    the zoom levels that matter (context → … → code), and which overlays
VIEWS     each view → the one sub-question it answers → its representation (and why that one)
SIMULATE  what varies (parameters), what's random (seeded), what's compared (candidates), what's measured (metrics)
```

Pick representations with [references/representations.md](references/representations.md). It's a vocabulary, not a menu: combine views, and invent a new one when nothing fits. Use several representations of the *same* model rather than many models.

**4. Build.** `~/.claude/skills/prototype/scripts/new.sh gedanken <topic>` (run from the repo root; `--root <repo>` otherwise) scaffolds `prototype/<topic>/gedanken.html` plus `model.js`, where the model lives (pure functions, runnable in Node for a quick check; it carries its own copy of the seeded generator). The page is a worked example (frame → zoomable model → seeded comparison → shape). The arc is a suggestion: keep the views your visual brief asks for and drop the rest. A structure graph only belongs if the question is about structure. Libraries: ELK, Vega-Lite and d3 by default. Add `three` (3D), `hljs` (code trace) or `mermaid` with `~/.claude/skills/prototype/scripts/vendor.sh <page> <libs>`. The API is in [the kit reference](../prototype/references/kit-api.md). Simulation rules are in [references/simulation.md](references/simulation.md), and layers and overlays in [references/layers.md](references/layers.md).

**5. Compare, then distrust your model.** Run every candidate on the *same* seeded inputs, side by side, across presets that matter: calm, typical, stressed. Then check the model against what must be true: invariants, conservation, the extremes from step 2, a hand-calculated case. A surprising result is either the insight or a bug. Find out which before you show it.

Two rules that every exploration so far broke:
- **Model each losing candidate in its strongest form**, the version its advocate would build, and give every candidate the same instrumentation (same colouring rule, same baseline, same retries). If the winner alone gets a feature, the comparison is a confound, not a result. Name the strongest-form version in the frame.
- **Sweep any parameter a rejection rests on.** "B loses behind a 25% threshold" is a finding only if the threshold was swept. A slider that exists but was never swept is a claim, not evidence.

**6. Validate and look.** Run `node ~/.claude/skills/prototype-harvest/scripts/capture.mjs <page> --check` until it's clean, then capture key frames and view the PNGs yourself.

**7. Decide and hand over.**
- Record the verdict with `P.decision(...)` and anything assumed with `P.decision(text, "assumed")`.
- Record open points with `P.question(text, { level: "D2" })`; the level is optional (Anaxi projects, see the reference above).
- Declare `P.shape({ approach, rejected, graphs, entities, routes, states })`. Fill only the slots the exploration actually discovered; empty is honest. This becomes `shape.json`; see [references/handoff.md](references/handoff.md).
- **Each claim in the verdict cites its view and preset** ("sweep · coverage panel · flips at 40%", "compare · step 60 · stressed"), and the verdict names its own counter-evidence (the preset or seed where the winner does worst) and what the model does not cover. The shape maps presets and states only to candidates that were run; anything asserted but not simulated is marked `assumed`.
- Hand over: the page path, the verdict in one sentence, the evidence for it, what the model does **not** cover, and the next step (prototype from the shape, or harvest as evidence).

## Unattended

When no user can answer (a batch run, a test, an overnight job): never stop to ask. Infer, record every inference as `assumed`, put the question in `P.question` so it reaches the digest, pick a winner only by a selection rule you wrote down before looking at results, and skip harvest's archive step (commit on the current branch instead). Say in the handover that the run was unattended.

## Asking vs inferring

Infer what the repo, docs or prompt answer, and record each inference as `assumed`. Ask, one question at a time with a recommended option, only when the answer changes what you'd build:
- what's actually contested, when the prompt is vague
- which candidates are in play, when there are more than three
- which outcome matters most, when metrics conflict (latency vs cost vs fairness)
- which approach goes forward, after the comparison, when the evidence doesn't settle it

## Rules

- **Deterministic.** Seeded randomness (`Kit.rand(m)`), parameters in the URL, no wall clock. Every view is a URL, so every view is capturable evidence.
- **Honest.** A simulation shows only what it models. Write the simplifications on the canvas and as `assumed` decisions. Never present a tuned outcome as a finding.
- **One model, many views.** Overlays and zoom levels before new pages.
- **2D before 3D.** Use 3D only when depth carries information the user needs.
- **Stop when the decision is clear.** Gedanken answers a question; it isn't a product.
