# Baseline: does the skill beat a naked prompt?

A run of gedanken or prototype is only worth its cost if it beats what plain Claude produces from the same prompt. This is the protocol, the grading, and the depth criteria that make "better" mean something at every level, including expert.

## Protocol

1. **Same prompt, no toolkit.** The owner's prompt, verbatim, to a fresh Claude session with no mindseye skills (hook off: `MINDSEYE_OFF=1` makes `hooks/session-start.md` print nothing; or a subagent told not to read `~/.claude/skills`). Ask for the same deliverable: a self-contained HTML page that explains / a clickable HTML prototype. Output in `<run>/baseline/`.
2. **Blind judged review.** A fresh reviewer gets both pages as `A/` and `B/` (order randomised, folder names neutral) and RUBRIC.md, and scores the judged criteria only (the measured half needs a manifest the baseline doesn't have). It does not know which is which.
3. **The owner's five-minute test.** The owner opens each page for five minutes, then answers three questions set by the reviewer *before* the review (so they are the same for both): for explain, "say the takeaway in your own words", "where does the simple story break?", "what would change your mind?"; for prototype, "what happens when X fails?", "which screen decides Y?", "what did the author assume?". 0–2 per answer. This is the criterion the rubric cannot replace, and it is the one the genes run would have failed.
4. **Record** both in `experiments/<date>-<run>.md`: a `baseline:` block with the reviewer's table, the five-minute scores, wall clock and tokens for each. The lab index shows the pair.

A skill change is kept when it moves the judged score *and* the five-minute score in the same direction on the same prompt. One without the other is noise or decoration.

## Depth: what "intelligent" means at each level

The brief declares `LEVEL` and `TAKEAWAY`. The level sets what the page must contain, and what the reviewer scores for depth (criterion G11 below).

| Level | The page must | A takeaway sounds like |
|---|---|---|
| **layman** | one mechanism, one picture, everyday words; the one place the simple story breaks | "brown isn't a switch, it's a dial with many small hands on it" |
| **working** | the mechanism *and* its regime boundaries (when it holds, when it doesn't), the quantities that set them, one worked case the reader can redo | "with one big locus plus many small ones, two light-eyed parents get a brown child whenever the background sum crosses the threshold; here is the sum" |
| **expert** | the competing models the field actually holds, the quantitative regime where each wins, what evidence would distinguish them, what is established / contested / speculative, and the open question the author would work on next | "the liability-threshold model and the major-gene-plus-polygenic-background model make the same prediction for sibling correlation but differ in the twin-concordance tail; the 2–3% discordance is the discriminating number and nobody has the sample to call it" |

Rules that raise depth at the expert level:
- **Find the frontier, not the textbook.** The thinking moves (`thinking.md`) are applied to *what the field disagrees about*, not to the request. The frame names the two or three live models and the result that would separate them.
- **Mark every claim** established / contested / speculative, and say which view supports it. A page at expert level without a "contested" section has not reached the frontier.
- **Quantify the boundary.** Where the simple story fails is a number or a regime, not an adjective. Sweep it if there is a model; cite it if there is literature; say "unknown, and here is why" if neither.
- **Name the discriminating experiment.** What observation would change the author's mind. This is the expert takeaway's spine.
- **Keep the ladder visible.** The expert page still opens with the layman paragraph; depth is added in layers (summary → mechanism → boundary → frontier), never substituted for clarity. A reader at any level stops where the page stops being for them.

## Grading

Judged criteria from RUBRIC.md (G1–G10 or P1–P10) plus two that apply to every mode and to the baseline alike:

| # | Criterion | 2 looks like |
|---|---|---|
| G11 | **Depth at the declared level** | DEPTH.md is met for the declared level; claims are marked established / contested / speculative; the boundary is quantified in **real-world units** (a measured number, a cited figure, a threshold an engineer can set), not only in the model's own units, or its unknownness explained |
| G12 | **Takeaway, first** | scored on the **first screen only**: it says the answer in the reader's words before any framing, control or chart; every later view says what it adds; the five-minute test is passable from the page alone |

Report per run: judged total (/20), G11 + G12 (/4), five-minute (/6), for the skill page and the baseline side by side. The number to watch over versions is the **difference**, per criterion, not the totals.
