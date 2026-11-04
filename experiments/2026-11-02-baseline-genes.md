# baseline · how-genes-inherit · gedanken (0.5.0, owner-attended) vs naked prompt · 2026-11-02

Protocol: docs/BASELINE.md. The owner's prompt (reconstructed from PROCESS.md; the original was given in the lab session), declared level **working**. Baseline: a fresh agent, no skills, same prompt, asked for one self-contained HTML page. Blind review: pages copied to neutral `A/` and `B/` in random order; the reviewer wrote the five-minute questions before opening either. Key (revealed after the review): **A = baseline, B = skill**.

**Cost:** skill run ~1 h owner-attended (two gates) · baseline 10 min, 103k tokens, one 49 KB file.

## Scores

| | Judged G1–G10 | Depth + takeaway G11–G12 | Predicted five-minute (/6) |
|---|---|---|---|
| **Skill (B)** | **18** | 3 | 5 |
| **Baseline (A)** | 12 | **4** | 5 |

| # | Criterion | Skill | Baseline | What decided it |
|---|---|---|---|---|
| G1 Framings | 2 | 1 | the skill page names four framings and their fate; the baseline has none |
| G2 Core tension | 2 | 1 | the skill sweeps where the one-gene law stops working (steepness 12); the baseline says it in prose |
| G3 Strongest alternative | 2 | 1 | four laws on identical gametes vs one-gene baseline run on the same children |
| G4 Identical inputs | 2 | 1 | seeded common random numbers vs unseeded (four clicks gave 59–65% brown) |
| G5 Question-driven views | 2 | 2 | both |
| G6 Fit of representation | 1 | 2 | the baseline's hand-drawn cross-section, chromatin loop and iris timeline fit each claim; the skill's regulation graph renders 26 labels at ~6 px |
| G7 Distrust | 2 | 1 | 8/8 checks incl. hand case and twin calibration vs none |
| G8 Honesty | 2 | 1 | `assumed` marks and swept parameters vs "illustrative" in a footer |
| G9 Verdict traceability | 1 | 1 | the skill cites views but one claim overclaims ("hazel or brown… 51%" where the preset gives 0% brown) and never shows the user's own forbidden case (blue × blue → brown); the baseline has no verdict section |
| G10 Handoff | 2 | 1 | shape.json + specific questions vs loose ends + nine primary sources |
| G11 Depth (working) | 2 | 2 | the skill quantifies the boundary inside its model; the baseline gives the real-world numbers (¾ of variance at HERC2, IrisPlex >90% on two bins, 98% twins, G allele near-absent outside W. Eurasia) |
| G12 Takeaway first | 1 | 2 | the baseline opens with "The short version", five bullets that are the answer; the skill opens with framings and its verdict sits in a sidebar under thirteen sliders |

**Reviewer's verdict:** would hand a self-studier the **baseline**: it opens with the answer, walks the actual biology (which base, which enhancer, what the loop does, what changes an iris) and ends with nine sources. The skill page "is the better experiment… far more defensible… but the reader has to work in 'steepness' and 'dose' and dig the verdict out of a sidebar."

What each does that the other doesn't: the baseline splits "epigenetics" into three concrete senses with real cases and simulates the forbidden case (blue × blue with a hidden carrier → 3.1% brown); the skill runs four laws on identical seeded gametes and sweeps what the verdict rests on, so its rejections are measured, with passing invariants.

## Reading

This is the owner's complaint, measured: the skill wins on rigour (+6 on G1–G10) and loses on being an explanation (−1 on depth+takeaway, the reviewer's recommendation, and the same predicted five-minute score). For "help me understand", the compare arc produced an experiment, not an answer. The fix is in WHAT_TO_CHANGE §A (explain mode: summary first, the one picture, real-world quantities and sources, sliders off) and in DEPTH.md (real numbers and marked claims at the working level), not in more rigour. Two specific misses to keep: show the user's own forbidden case; the regulation graph needs a zoom or fewer labels.

## The owner's five-minute questions (reviewer's, set before the review)

1. Say the takeaway in your own words. (2 pts: one pigment at a continuous dose set by one big regulatory locus plus many small ones; "dominant" is what a saturating curve looks like; Punnett is the one-locus special case.)
2. Where does the simple story break? (2 pts: blue × blue → brown via a hidden carrier with a light background; green/hazel are mid-dose, not a third allele; and brown × brown → blue is *not* a failure.)
3. What would change your mind? (2 pts: a named observation: a GWAS where one SNP explains nearly all variance; identical twins routinely discordant.)

## Owner's feedback (2026-11-04, qualitative; the script's numeric prompt was skipped)

- "the naked prompt answer is more direct, so the main problem is the depth and complexity selected as well as visually needing to understand the ui/ux to get more useful data in more complex scientific explanations for the gedanken. This should be assumed or measured or asked about."
- "the skill's ui/ux is too complicated to best portray or visualize the data, needs to simplify, or hide the complexity, show simulations clearly."
