---
name: gedanken
description: Makes a problem visible before anything is designed or built — frames it several ways, finds the core tension, then builds a throwaway interactive model in the browser (simulations with parameters and seeded randomness, side-by-side comparison of candidate approaches on identical inputs, zoomable diagrams with overlays, timelines, matrices, flows, code traces, 2D/3D scenes) and ends with the approach that won and its shape. Use when HOW something should work is still unknown or contested: the user wants to understand a problem, compare approaches, simulate behaviour, reason about an abstract or unfamiliar mechanism, or asks "how would this work", "which approach", "what happens if", "why is this slow/unfair/fragile". Not for drawing a solution whose screens, endpoints or tables are already named (that is the prototype skill). Feeds prototype (shape.json) and prototype-harvest (evidence pack).
---

# Gedanken

Gedanken, after *Gedankenexperiment* (the thought experiment: imagine a world, run it, see what must happen), is for the **problem space**: what is really going on, and what could work. The output is understanding, plus a chosen approach with its shape. The code is throwaway. Prototype comes after and shapes the *solution* (screens, services, pipelines).

**The work is thinking; the page is how you show it.** Choose representations because they make one specific thing obvious that wasn't before, never because a template exists.

## Two modes

| Mode | For | Arc | Page | Ends with |
|---|---|---|---|---|
| **explain** (default) | "help me understand X", "why does Y happen", "what would it look like if…" | **informal first, deeper on request**: the short answer in three plain sentences → one simple picture or animation → the layers below it, collapsed: the mechanism in the domain's words · the real numbers · where it breaks · what would change my mind · sources | `new.sh gedanken <topic>` → `explore/<topic>/gedanken.html` from `templates/explain.html`: **one scrolling page, no kit UI** (no panel, no nav, no sliders; one control only if it *is* the idea). The kit is there only so capture and harvest work | `P.summary` + `P.explain({ claims })` → `SUMMARY.md` |
| **compare** | "which approach", "what happens if we…", "which is faster/fairer" | today's arc: frame → candidates on identical inputs → sweep what the verdict rests on → verdict | `--mode compare` from `templates/gedanken.html`; panel `min` | `P.shape` → `shape.json` (feeds prototype) |

**Explain mode is a conversation, not a document.** The first delivery is the informal answer: the three sentences and the picture, at the lightest level that answers the question; the deeper layers sit collapsed under "go further". When the user prods ("go deeper on the mechanism", "what are the real numbers", "show me the frontier"), open or add that layer; don't pre-build the expert page. Page complexity grows only when depth demands it, or when the question turns into something to build (then it is compare mode or the prototype skill, with the kit's UI).

Both open with the answer: the first view is `summary` (`Kit.summary()` renders `P.summary(text, lines)`), the paragraph a reader would say back, then one line per view saying what it adds. Captions go **before** charts and say what you are looking at. Every number a caption quotes is computed from the model at render, never typed. Real-world quantities and sources appear at working level and above ([DEPTH.md](../proto-kit/references/DEPTH.md)); the model's own units never replace them.

## Read in this order

SKILL.md (this) → [ROUTER](../proto-kit/references/ROUTER.md), [GATES](../proto-kit/references/GATES.md) and [DEPTH](../proto-kit/references/DEPTH.md) (short; the brief needs them) → [references/thinking.md](references/thinking.md) → the kit's [one-page call list for explorations](../proto-kit/references/kit-api.md#calls-an-exploration-uses) → only then the template that `new.sh` scaffolds (it is documentation: a worked example to replace, not a skeleton to fill). Read [simulation.md](references/simulation.md) before writing the model and [representations.md](references/representations.md) before the visual brief. Everything else in kit-api.md is reference for when a call surprises you.

## Triage

The routing table is [ROUTER.md](../proto-kit/references/ROUTER.md); the gates and the unattended rule are [GATES.md](../proto-kit/references/GATES.md). In short:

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
- [ ] 4. Model built (scaffolded, kit API), deterministic, parameterised; first look confirmed
- [ ] 5. Candidates compared on identical inputs; sanity checks pass
- [ ] 6. capture.mjs --check clean; key frames looked at
- [ ] 7. Verdict + P.shape declared; handed over
```

**1–2. Frame before you model.** Read [references/thinking.md](references/thinking.md). Write the framings, the core tension, the invariants (what must always hold), and the extremes (what happens at 0, 1, ∞) into a `frame` state. Most of the insight comes here. A model of the wrong framing is precise and useless.

**3. Visual brief, confirmed before building.** In explain mode the gate is light and in plain words, three questions at most: *what do you want to be able to say or do afterwards?* · *how far: just the idea, enough to use it, or the research frontier?* · *is there a specific puzzle you're stuck on?* (unattended: assume "the idea" plus the puzzles named in the request, and say so on the page). In compare mode write the brief as the first comment in the page. Then, when the user is present, **stop and show it**: the mode, LEVEL and TAKEAWAY; **the request's clauses, each with the view that answers it** (a clause with no view is a flag: the data-hub run answered the clause it could simulate instead of the one the user led with); the framings and the one chosen; the candidates (compare: 2–4, each in its strongest form) or the one mechanism (explain); the views (≤ 4 explain, ≤ 6 compare, each with its sub-question); the presets if any; and the 1–3 questions whose answers change what you'd build. Build only after a nod. This is where most of the value is decided; a page built on an unconfirmed brief is work the user has to undo. (Unattended: proceed, and put the brief's questions in `P.question`.)

```
QUESTION  the one decision this exploration informs
MODE      explain (one mechanism, no candidates, ends with claims) · compare (candidates on identical inputs, ends with a shape)
LEVEL     layman · working · expert — what the page must contain at each level: [DEPTH.md](../proto-kit/references/DEPTH.md)
TAKEAWAY  the sentence the reader should be able to say afterwards, in their words
LAYERS    the zoom levels that matter (context → … → code), and which overlays
VIEWS     each view → the one sub-question it answers → its representation (and why that one)
SIMULATE  what varies (parameters), what's random (seeded), what's compared (candidates), what's measured (metrics)
```

Pick representations with [references/representations.md](references/representations.md). It's a vocabulary, not a menu: combine views, and invent a new one when nothing fits. Use several representations of the *same* model rather than many models.

**Simulate as little as the question needs.** In order of weight: a hand-walked flow (no randomness), one seeded run (chance in the world: when a meeting lands, whether a nudge is ignored, when a burst hits; every candidate sees the same draws), a sweep (one parameter the verdict rests on), many seeds (only to show a margin is bigger than seed-to-seed noise). The brief names which, and why; a structural question ("what are the layers?") needs none of them.

**Scope.** Fewer, better. One question, 2–4 candidates, at most 6 views, 3 presets (calm, typical, stressed) unless the question needs a fourth. Sweeps only for parameters the verdict rests on. If the brief lists more than that, the question is not framed yet: go back to step 1. A page a reader can click through in five minutes beats one with twenty captures per regime.

**4. Build.** `~/.claude/skills/proto-kit/scripts/new.sh gedanken <topic>` (run from the repo root; `--root <repo>` otherwise) scaffolds `prototype/<topic>/gedanken.html` plus `model.js`, where the model lives (pure functions, runnable in Node for a quick check; it carries its own copy of the seeded generator). The page is a worked example (frame → zoomable model → seeded comparison → shape). The arc is a suggestion: keep the views your visual brief asks for and drop the rest. A structure graph only belongs if the question is about structure. Libraries: ELK, Vega-Lite and d3 by default. Add `three` (3D), `hljs` (code trace) or `mermaid` with `~/.claude/skills/proto-kit/scripts/vendor.sh <page> <libs>`. The API is in [the kit reference](../proto-kit/references/kit-api.md). Simulation rules are in [references/simulation.md](references/simulation.md), and layers and overlays in [references/layers.md](references/layers.md).

**4b. First look, confirmed.** As soon as one comparison view runs (one keyframe, one preset, the numbers in a sentence), show it to the user before any sweep, Monte Carlo or verdict: "this is the shape of the answer so far; does the direction, the kind of picture and the metrics match what you want to see?" A yes means generate the rest; a no is cheap now and expensive after thirty captures. (Unattended: skip, note it in the handover.)

**5. Compare, then distrust your model.** Run every candidate on the *same* seeded inputs, side by side, across presets that matter: calm, typical, stressed. Then check the model against what must be true: invariants, conservation, the extremes from step 2, a hand-calculated case. A surprising result is either the insight or a bug. Find out which before you show it.

Rules learned from fourteen explorations, each broken by at least two of them:
- **Model each losing candidate in its strongest form**, the version its advocate would build, and give every candidate the same instrumentation (same colouring rule, baseline, retries, error multipliers). If the winner alone gets a feature, the comparison is a confound. Name the strongest-form version in the frame. The strongest alternative is usually a different *kind* of candidate (the loser with the winner's extra layer; a digest instead of a timing variant; the product that already ships): build at least one of those.
- **A disclosed assumption the verdict rests on is a sweep, not a sentence.** Naming it is not enough. The first parameters to sweep are the ones that *set the winning margin* (the queue cap that pins the losers, the fatigue slope that breaks them) and the ones that *define* a candidate (its patience, its threshold, its slack). A slider that exists but was never swept is a claim, not evidence.
- **If the verdict is a hybrid, run the hybrid.** "D with B's cells", "C plus back-off": a composition the model never ran as a candidate is not a result. Add it as candidate E on the same inputs, or hand it over as `assumed`.
- **Test the surprise, don't explain it.** "The stressed day is lost to fatigue, not mechanism" is a hypothesis until a `fatigue: 0` rerun shows it. Same for a result below the model's resolution: a 0.0 s wait on a 1 s tick is an artefact until the tick is halved.
- **Every bounded metric has a range check** (a share, a ratio, a probability stays within [0, 1]); a metric at 4.0 wrecked a keyframe chart once and nobody noticed before capture.
- **A selection rule written before results can be wrong or select nobody.** Then revise it once, record the revision as `assumed`, and say so in the verdict. Don't ship a winner the rule didn't pick, and don't quietly swap rules.

**6. Validate and look.** Run `node ~/.claude/skills/proto-kit/scripts/capture.mjs <page> --check` until it's clean, then capture key frames and view the PNGs yourself.

**7. Decide and hand over.**
- Record the verdict with `P.decision(...)` and anything assumed with `P.decision(text, "assumed")`.
- Record open points with `P.question(text, { level: "D2" })`; the level is optional (Anaxi projects, see the reference above).
- **Compare mode:** declare `P.shape({ approach, rejected, graphs, entities, routes, states })`. **Explain mode:** `P.explain({ claims })` instead; no shape. Fill only the slots the exploration actually discovered; empty is honest. This becomes `shape.json`; see [references/handoff.md](references/handoff.md).
- **Each claim in the verdict cites a view that displays the number** ("sweep · coverage panel · flips at 40%", "compare · step 60 · stressed"); a citation to a keyframe that doesn't show the figure is worse than none. The verdict names its own counter-evidence (the preset or seed where the winner does worst) and what the model does not cover. **shape.json lists only what a view shows**: no headers, admin pages, HUDs or fields the exploration never ran; anything asserted from the framing is `assumed`.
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
