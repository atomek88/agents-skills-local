# baseline · personal-data-control-hub · gedanken → prototype (0.5.0, owner-attended) vs naked prompt · 2026-11-02

Protocol: docs/BASELINE.md. Prompt reconstructed from PROCESS.md, declared level **working** (the owner will build it). Skill side: `gedanken.html` (exploration) + `index.html` (service) + `screens.html`, all reading one `model.js`. Baseline: a fresh agent, no skills, asked for an explanation/comparison page and a clickable sketch; produced two pages in 12 min, 107k tokens. Blind review with neutral `A/` `B/` folders; questions written before opening. Key (revealed after): **A = skill, B = baseline**.

## Scores

| | Design G1–G10 | G11+G12 | Screens P1–P10 | Predicted five-minute (/6) |
|---|---|---|---|---|
| **Skill (A)** | **20** | **3** | **17** | 5 |
| **Baseline (B)** | 11 | 2 | 12 | 5 |

Design part, where it was decided: G1 framings (7 cards vs one framing), G2 (a sweep shows where the cap, not the policy, decides), G3 (strongest-form candidates incl. a no-custody baseline vs the author's 1–5 judgement), G4 (common random numbers across three regimes vs nothing), G7 (8/8 invariants and a surprise investigated vs none), G8 (simplifications marked and swept vs sliders whose own presets flip the winner, unmentioned), G9 (computed verdict with counter-evidence vs an uncited recommendation), G10 (shape consumed by the prototype pages vs five build steps), G11 (regime boundaries quantified: "cap ≤ 128 GB → C and D are the same build" vs adjectives). Tied: G5, G6, G12 (both open with the question, not the answer).

Screens part: skill ahead on completeness (declared stubs vs toast stand-ins), grounding (sources and tiers from the shared model, decisions marked), variants (catalog-first vs address-first), fidelity, decisions/questions (4 assumed + 3 levelled questions vs none). Tied on awkward cases and on self-review: the skill's catalog table is clipped at the frame's width and every catalog row opens the hard-coded Photos detail; the baseline's Disconnect leaves purged entries listed and two cross-links 404.

## Reviewer's verdict

Hand the builder the **skill** set: a decided custody design with its evidence, a wire contract (routes, `Resolution`, `ReadResult`, `HubError`, `SyncJob`), scenarios that say what is and isn't written on each path, screens with variants and fixtures, and what is assumed and open. **But the skill reframed the request.** "Layers that decide who and what can access which data" became "which custody tier per source"; its control plane has a policy box with nothing about principals. The baseline modelled exactly that: a seven-layer default-deny pipeline (identity → purpose → policy on labels → consent → shaping → delivery → audit), runnable, and every screen shown twice, as the human and as the agent see it, with one consent object changing on both sides. The builder needs the skill's custody decision *and* the baseline's access pipeline.

## Reading

The compare mode is the right tool for a design decision the owner will build on, and it wins by a wide margin on every rigour criterion. The two misses are both framing: (1) the exploration answered the question it could simulate (custody) instead of the one the user led with (who/what may access), and the brief gate didn't catch it because the brief listed the chosen framing, not the request's clauses against it; (2) neither side opens with the answer (G12 = 1 for both). Fixes: the brief gate shows the request's clauses next to the framing and says which clause each view answers (a clause with no view is a flag); summary-first for compare mode too. Keep from the baseline: the "same screen, two audiences" toggle as a variant idiom for multi-principal surfaces.

## The owner's five-minute questions (reviewer's, set before the review)

1. Say the recommendation and why in your own words. (2 pts: the chosen shape, the decisive tension, the condition under which it flips.)
2. Google Drive is unreachable and an agent asks for a file there; an agent asks for something a layer forbids. (2 pts: what the agent gets, what the human sees; which layer stops it, nothing leaked, logged.)
3. Name one load-bearing assumption and the check you'd run before building. (2 pts: the assumption, why the recommendation depends on it, a concrete check.)

## Owner's feedback (2026-11-04, qualitative)

- "the gedanken is not focused, this should visualize or explain the data planes across which the data moves etc. It focused too much on deep documentation."
- "the native prompt is cleaner ui but obviously less interactions and side panels etc, does this add a lot more value? Is there something we can add to the skill to do better?"
