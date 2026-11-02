# WHAT_TO_CHANGE — synthesis of the three owner-run experiments (2026-10-30/31)

Sources: `~/Professional/mindseye-lab/{how-genes-inherit, macos-eyes-voice-app, personal-data-control-hub}`, their
`PROCESS.md` / `IMPROVEMENT(S).md`, the pages and captures, the owner's feedback, and the 14 earlier benchmark runs.
Decisions the owner has to make are marked **DECIDE**.

## 1. What the three runs showed

| Run | Skill(s) | What worked | What failed |
|---|---|---|---|
| how-genes-inherit | gedanken | Real thinking: four framings, a premise correction (Bb×bb is 50% not "minimal"), a model that recovers Mendel as a special case, the hybrid run as a candidate, surprises tested in Node first. | The *output* is an expert's comparison page: 13 sliders, a side panel, 6 views, 3 presets, 8 checks, 23 captures, decisions written in GWAS language ("HERC2 share 0.7, map centre 0.38"). The question was "help me understand"; nothing on the page says, in plain words, what to take away. The brief asked "who is the audience" instead of "how deep". |
| personal-data-control-hub | gedanken → prototype | The handoff: `shape.json` → two pages that reuse `model.js`, so screens and service agree by construction; a selection rule revised once and recorded; the first look caught two model bugs in Node. | Same shape as genes: a comparison-and-simulation arc applied because that is the only arc. Four `--check` iterations lost to kit faults (`runScenario` clears the memo; `Kit.table` can't hold a pill; the crawl deadline is hidden). Two-page prototype needs `new.sh` twice; stubs use a mobile nav on a desktop page. |
| macos-eyes-voice-app | prototype | The plan gate: three multiple-choice questions changed the build. Fixtures, made/assumed, structural variants, the owner's-eye pass (five real defects found). | A third of the page is a hand-built fake macOS (no frame for it). The product's inputs are voice, gaze and time; the kit only knows clicks and stills, so "say" chips pollute the captures and the copy→paste flow is two fixtures instead of a walkable path. Hand-over is a file path. |

Common to all three: a `PROCESS.md` had to be hand-written; the evidence folder reads as a prototype even when it is an explanation; the reading load before the first line stayed at ~900 lines.

## 2. Diagnosis (why, not what)

1. **Gedanken has one arc, and it is the prototyping kit's arc.** Frame → zoomable graph → seeded comparison → sweep → Monte Carlo → verdict → shape. It was built for "which approach" and transplanted onto "help me understand". The arc, the template, the review panel with sliders and the output folder (`prototype/<topic>/`) all come from the kit. That is the coupling the owner sees.
2. **The brief asks the wrong question about the reader.** "AUDIENCE: who must be convinced, and what they already believe" is a persuasion question. For explain-anything the useful questions are *how deep* and *in whose words* (layman, working knowledge, expert) and *what should you be able to say afterwards*.
3. **No summary layer.** The pages open on "Framing" and end on "Verdict"; the one-paragraph plain answer that a reader wants first exists nowhere, so the owner has to prompt again to understand what was generated.
4. **The kit has one input (click), one time (now) and one frame family (phone/browser).** Anything driven by speech, eyes, time, or an OS surface is built by hand and leaks scaffolding into the evidence.
5. **No baseline.** We score runs against a rubric but never against the obvious alternative: the same prompt to Claude with no skill. So "does the system work better than a naked prompt" is unanswered.
6. **Process records are hand-written** although everything in them (decisions, checks, crawl iterations, captures, questions) already exists in `manifest.json` and `crawl.json`.

## 3. Changes

### A. Gedanken becomes explain-anything / imagine-anything (three modes)

The brief declares a **mode**; the checklist, template and output follow it. Candidates, selection rule, verdict and `P.shape` belong to one mode only.

| Mode | Question shape | Arc | Ends with |
|---|---|---|---|
| **explain** | "help me understand X", "why does Y happen" | summary → the one picture that carries the idea → at most 3 views that each change one thing → where the simple story breaks | `P.explain({ claims })`: each claim one sentence citing the view that shows it |
| **imagine** | "what would it look like if…", "visualize…", a metaphor | summary → the scene → the walk-through (a hand-stepped flow, no randomness) → what the picture hides | `P.explain` as above |
| **compare** | "which approach", "what happens if we…", "which is faster/fairer" | today's arc, including simulation, sweeps and the verdict | `P.shape` (feeds prototype) |

Rules that apply to every mode:
- **Summary first.** The first view is `summary`: the answer in one paragraph in the reader's words, then three to five "what you will see" lines, one per view. It is also written to `SUMMARY.md` beside the page. The verdict/explain text is computed from the model where there is one, so it stays true under every preset.
- **Depth, not audience.** The brief line becomes `LEVEL: layman | working | expert` plus `TAKEAWAY: what the reader should be able to say afterwards`. Every caption is written at that level; expert vocabulary appears only behind a "the technical name is…" aside. The gate shows the level and the takeaway; the owner corrects them there.
- **No controls unless the mode needs them.** `P.param` sliders and the side panel are off by default (`P.init({ panel: false })`); explain mode allows at most two named controls, each justified in the brief ("the steepness slider is the idea"). Compare mode keeps them.
- **Scope by mode.** explain ≤ 4 views, 0–1 preset, no checks beyond range; imagine ≤ 4 views; compare as today (2–4 candidates, ≤ 6 views, 3 presets).
- **Every view has a "what you are looking at" caption** before its chart, not after.

**DECIDE:** does `imagine` deserve its own mode, or is it `explain` with a scene instead of a chart? (My recommendation: one mode, `explain`, with the scene as a representation; two modes total, `explain` and `compare`.)

### B. Decouple the three skills; one library underneath

```
proto-kit/            library skill (no process): kit/*.js, kit.css, vendor/, new.sh, vendor.sh, capture.mjs, kit-api.md, templates/
gedanken/             process: thinking, representations, simulation; templates/{explain,compare}.html → explore/<topic>/
prototype/            process: starters screens/service/pipeline/logic/canvas → prototype/<topic>/
prototype-harvest/    process: evidence pack from any proto-kit manifest; parity check
mindseye/ROUTER.md    the one triage table (hook, both skills link to it)
mindseye/GATES.md     the one "stop and show" and "unattended" text; each skill says only which gates it has
```

- **Output folder follows the mode:** `explore/<topic>/` for explain and imagine (with `evidence/` beside), `prototype/<topic>/` only when a shape is expected. An explanation is a first-class deliverable, not a prototype that never happened.
- `P.shape` optional; `P.explain` (claims) always; harvest makes a pack from claims alone.
- `shape.json` both ways: `P.reopen(questionId, text)` from a prototype writes a new question into the exploration's digest, so a wrong shape is a recorded loop.

### C. Prototype becomes prototype-anything

From `macos-eyes-voice-app/IMPROVEMENT.md` and the data-hub second pass, in order of leverage:
1. **Stimulus API.** `P.stimulus("voice"|"gaze"|"time"|"push"|"network", label, { to, act })`: inputs that are not taps, shown in a review-only tray (hidden under `?capture=1`), fired by the crawler like doors, harvested as an *input vocabulary* table. Removes the "say" chips from the evidence.
2. **Flows in the frame.** `P.flow(id, { steps: [{ state, model, stimulus, dur }] })` renders each step inside the device frame with live links, captures as `<flow>--NN`, harvests as a numbered storyboard with a timing table (dwell, ttl, ack). Replaces the fixture-pair workaround for copy→paste and checkout.
3. **Frames with their own overlay kinds.** `macos` (menu bar, Dock, window, popover, HUD, notification), `chat` (turns, tool cards), later `watch`, `kiosk`, `terminal`. Overlay kinds (`window`, `popover`, `hud`) in the manifest so harvest can tell them from pages. Desktop-web primitives (`.sx-sidebar`, `.sx-table`, `.sx-bar`) for browser-frame tools.
4. **`canvas` starter** for forms none of the four cover (a device panel, a document, a CLI session): the kit, one blank state, the contract.
5. **Starters compose on one page** (`new.sh screens+service <topic>`), and `--from` offers both pages when the shape has graphs and states.
6. **Per-state fidelity** (`fidelity: "wire" | "material" | "pixel"`) with the rule "raise it on the one surface whose question is perceptual"; harvest records it.
7. **Questions attached to screens** (`P.question(text, { about: "hud" })`), rendered on that state in review, grouped by screen in the digest.
8. **Hand-over as a link**: offer to publish the page (variant switcher and review panel working) as an artifact; comments come back as `P.answer` material.
9. Kit faults to fix regardless: `P.runScenario` must not clear the memo; `Kit.table` cells may hold markup (`raw` columns); `hop` accepts the reverse of an edge (replies); service starter defaults to `TB` under ELK; `shape2js` stubs use the frame's idiom, not `UI.nav`; `P.param({ type: "toggle" })`; `--crawl-timeout` flag and a hint in the deadline error; warn in `--check` when captures > 40 or views > 6.

### D. Process and reading load

- **`PROCESS.md` generated**, not written: `capture.mjs` appends a dated entry per run (question, mode or starter, states/views, checks, crawl result, captures, decisions made/assumed, questions). The author adds only the framing table (which exists in the `frame` view anyway, so harvest can lift it).
- **`SUMMARY.md` generated** from the `summary` view (A).
- **One-screen quickref per starter and per mode**: the six calls, the three behaviours that bite, one complete minimal page; `kit-api.md` only on demand. Target: < 300 lines read before the first line of code (today ~900).
- `--only` captures don't re-crawl; the crawl is cached on the file hash. (Four iterations cost five minutes of waiting for a page that renders in a second.)

### E. Does it beat a naked prompt? (measurement)

Today we don't know. Protocol, cheap enough to run on every owner experiment:
1. **Baseline run.** The same prompt, verbatim, to a fresh Claude session with no mindseye skills loaded (hook off via an env flag), asked for the same deliverable ("an HTML page that explains…" / "a clickable HTML prototype of…"). Same folder, `baseline/`.
2. **Blind review.** A fresh reviewer scores both with RUBRIC.md without knowing which is which; the measured half comes only from the kit page (the baseline has no manifest), so the comparison is on the judged criteria.
3. **The owner's five-minute test**, which the rubric can't replace: the owner reads each for five minutes, then answers three questions set by the reviewer (for explain: "say the takeaway in your words"; for prototype: "what happens when X fails?"). Score 0–2 each. This is the criterion that matters for explain-anything, and it is the one the genes run would have failed.
4. Record both in `experiments/<date>-<run>.md` with a `baseline:` block; the lab index shows the pair.

**DECIDE:** run the baseline on the three existing folders now (genes, data hub, handsfree) before changing the skills, so the before/after has a control.

## 4. What not to change

The gates (plan; brief + first look), made/assumed decisions, fixtures, structural variants, `P.check` with hand cases, the contract (every view a URL, declare don't draw, deterministic), the crawl as proof of reachability, model-first-in-Node. Every run named these as the parts that worked.

## 4b. Baseline results (2026-11-02) — see `experiments/2026-11-02-baseline-summary.md`

Three naked-prompt controls were run and blind-reviewed. The skills won every rigour criterion (judged 18/12, 20/11, 19/16) and lost the hand-off recommendation in two of three: a self-studier gets the naked explanation (answer first, real biology, sources), a builder gets the naked hands-free prototype (time, numbers, consistent moments). The skills won the hand-off only for the design decision (data hub). The gap sits on G12 takeaway-first, G11 depth as real-world quantities, and time in prototypes; a fourth finding is framing drift (the data-hub exploration answered the clause it could simulate, not the one the user led with). This confirms §A and moves C1–C2 (stimulus, flows with time) into phase 1.

## 5. Order of work

**Done (0.6.0):** B (proto-kit, explore/, ROUTER/GATES/DEPTH, P.reopen), LEVEL/TAKEAWAY in the brief, BASELINE.md written and run on the three folders.
**Phase 1 (next):** A (explain mode template: summary first, the one picture, real-world quantities and sources, panel off, scope by mode; summary-first for compare too), the brief-gate clause check, C1 stimulus API with a review-only tray, C2 flows in the frame with durations and a timing table, `PROCESS.md` + `SUMMARY.md` generation, the kit faults in C9, rubric: time and quantified rules into P5/G11, G12 on the first screen.
**Phase 2:** `macos`/`chat` frames (C3), quickrefs (D).
**Phase 3:** canvas starter, composition, fidelity, questions-about, artifact hand-over (C4–C8); round 3 with baselines.

**DECIDE** before phase 1: explain vs explain+imagine (A); baseline-first (E).
