# Baselines · the three owner-run experiments vs naked prompts · 2026-11-02

Protocol: docs/BASELINE.md. Each owner-attended skill run (mindseye 0.5.0) against a fresh Claude with no skills and the same prompt (reconstructed from PROCESS.md). Blind reviews, questions set before opening. Per-run records: `2026-11-02-baseline-{genes,datahub,handsfree}.md`.

| Run | Mode | Judged (skill / baseline) | Depth+takeaway | Five-minute (predicted) | Reviewer would hand over | Baseline cost |
|---|---|---|---|---|---|---|
| how-genes-inherit | gedanken (explain question, compare arc) | **18** / 12 | 3 / **4** | 5 / 5 | **baseline** | 10 min, 1 file |
| personal-data-control-hub | gedanken → prototype (design decision + surfaces) | **20** / 11 design · **17** / 12 screens | **3** / 2 | 5 / 5 | **skill** (with the baseline's access pipeline added) | 12 min, 2 files |
| macos-eyes-voice-app | prototype (screens) | **19** / 16 | 2 / **3** | 4 / **6** | **baseline** | 15 min, 1 file |

## What it says

1. **The skills win on rigour every time** (+6, +9/+5, +3 on the judged tables): framings, strongest-form alternatives, identical inputs, invariants, marked assumptions, a harvestable artefact with a URL per view. Nobody disputes the evidence is better.
2. **They lose on being an answer in two of three.** The reviewer would hand a self-studier the naked explanation (it opens with the answer, uses real biology and sources, no sliders) and would hand the builder the naked prototype (it has time, numbers and consistent moments). The skills only win the hand-off where the question *is* a design decision the owner will build on (data hub), which is compare mode's home.
3. **The gap is specific, not diffuse.** Three criteria carry it: G12 takeaway-first (the skill pages open with framings, the answer sits in a sidebar or at the end), G11 depth as *real-world* quantities (the baselines cite GWAS numbers and confidence bands; the skill pages quantify in model units), and, for prototypes, **time** (moments, durations, grace periods, which the kit has no primitive for). The owner's IMPROVEMENT.md named all three before the baselines ran.
4. **Framing drift is a risk the gate didn't catch.** The data-hub exploration answered the question it could simulate (custody) rather than the one the user led with (who/what may access). The brief listed the chosen framing but not the request's clauses against it.
5. **Cost.** Naked prompts took 10–15 minutes and one or two files; the skill runs took about an hour of the owner's attention each. The skills have to earn that with the hand-off decision, not with the rubric total.

## What changes in the plan (WHAT_TO_CHANGE)

Phase 1 moves to: **A** (explain mode: summary first, the one picture, real-world quantities and sources, sliders off; summary-first for compare too) **plus C2 and C1** (flows in the frame with durations and a timing table; stimulus API with a review-only tray), **plus** a brief-gate rule: the request's clauses are listed next to the framing, each view names the clause it answers, a clause with no view is a flag. Frames (`macos`, `chat`) and the canvas starter stay in phase 2. The rubric gets time/quantified-rules into P5/G11 explicitly, and G12 is scored on the first screen only.

Keep from the baselines as idioms: the "short version" box as the first screen; the mic/camera x-ray strip (a review-only tray showing what the system hears/sees); "same screen, two audiences" as a variant idiom for multi-principal surfaces; a sources list with what each supports.

## Still to do by the owner

The five-minute tests: open each pair for five minutes and answer the three questions in each record. The reviewer's predictions are the hypothesis; your scores are the data. If they match, the rubric's G11/G12 can stand in for you on future rounds; if not, the rubric is wrong where they differ.

## Round 3 (0.7.0, unattended re-runs of two prompts, 2026-11-04)

| Run | Skill before → after (judged · G11+12 · five-min) | Naked (re-scored) | Hand-off before → after |
|---|---|---|---|
| genes, explain mode | 18 · 3 · 5 → **20 · 4 · 4** | 15 · 3 · 5 | naked → **naked** |
| handsfree, flows + stimuli | 19 · 2 · 4 → **18 · 3 · 6** | 14 · 3 · 5 | naked → **skill** |

Handsfree flipped: time and inputs in the prototype were the missing substance, and the reviewer now hands the builder the skill page. Genes did not: explain mode fixed the *form* (summary first, no controls, claims tagged; a perfect judged 20) but the page still explains the model instead of the biology, and the rigour lives off the reader's path (comments, manifest). Records: `2026-11-04-r3-genes.md`, `2026-11-04-r3-handsfree.md`; next changes listed in each.
