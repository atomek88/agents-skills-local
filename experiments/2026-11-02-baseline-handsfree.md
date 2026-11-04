# baseline · macos-eyes-voice-app · prototype (0.5.0, owner-attended) vs naked prompt · 2026-11-02

Protocol: docs/BASELINE.md. Prompt reconstructed from PROCESS.md, declared level **working**. Skill side: `prototype/handsfree/index.html` (screens starter, desktop frame, three HUD variants, 12 fixtures). Baseline: a fresh agent, no skills, one file in 15 min, 117k tokens: a fake macOS desktop with 22 scenarios × 67 "moments" and a mic/camera x-ray strip. Blind review in neutral `A/` `B/`; questions written before opening. Key (revealed after): **A = skill, B = baseline**.

## Scores

| | Judged P1–P10 | G11+G12 | Predicted five-minute (/6) |
|---|---|---|---|
| **Skill (A)** | **19** | 2 | 4 |
| **Baseline (B)** | 16 | **3** | **6** |

| # | Skill | Baseline | What decided it |
|---|---|---|---|
| P1 Question | 2 | 1 | the skill states the question on every screen; the baseline has none |
| P6 Variants | 2 | 0 | three structural HUD bets (pill, edge strip, gaze bubble) vs one capsule |
| P9 Self-review | 1 | 2 | skill: "look at paragraph 3" highlights paragraph 2; a HUD card never clears; the lost-face recovery is a **Resume button** in a hands-free app. Baseline: fake data consistent across 67 moments; one clipped Settings pane |
| P10 Harvestable | 2 | 1 | manifest and a URL per view vs position in localStorage only |
| G11 Depth | 1 | 2 | the baseline's boundaries are numbers: confidence ≥0.8 act / 0.5–0.8 ask / <0.5 ignore; dwell 0.8 s (1.2 s in low light) after 250 ms stillness; 1 s grace, 10 s to status-only. The skill has dwell 600 ms and no bands, no grace, no degradation rule |
| G12 Takeaway first | 1 | 1 | both open on a desktop or a welcome window |
| P2, P3, P4, P5, P7, P8 | 2 | 2 | tied: both complete, grounded with assumptions, with awkward cases |

Five-minute: the baseline answers "what happens when it mishears / loses your face" with timings and a drop rule read straight off scenarios 13 and 15 (2 vs 1); the skill answers "which surface decides unobtrusiveness" with its three variants (2 vs 2); the baseline's assumptions say why each is risky (2 vs 1).

## Reviewer's verdict

Hand the builder the **baseline**: "it is already a behavioural spec with numbers (confidence bands, dwell and grace timings, what the capsule says at each moment and why) and it covers the failures a real build hits first (AX revoked, a native dialog in the way, background speech)". The skill "scores higher on the rubric because it is cleaner as a prototype artefact (one question, three real variants, a manifest and URL per view), but what it leaves open is the thing the builder needs decided, and its interaction model has unfixed inconsistencies". The baseline's gaps (no surface alternatives, no per-view URLs) are cheap to add; the skill's gap "is the time axis, which is the substance of 'moment-to-moment'".

What each does that the other doesn't: the skill makes the surface decision testable (three HUDs rendered for every phase, switchable); the baseline puts **time** in the prototype (every scenario a sequence of moments with a mic/camera x-ray and a quantified rule).

## Reading

The owner's IMPROVEMENT.md predicted this: "the only input is a click" and "time does not exist" were the first two items, and the naked prompt beat the skill exactly there. The rubric also under-weights it: time and quantified rules live only in G11. Changes confirmed as material (WHAT_TO_CHANGE §C1–C3): stimulus API with a review-only tray (the x-ray strip is the baseline's version), flows in the frame with durations and a timing table, and `ttl`/`dwell` on states. Also: the skill's self-review slips were the kind "look at it as the owner would" should catch; a hands-free prototype with a Resume button is the test case to add to the prototype text.

## The owner's five-minute questions (reviewer's, set before the review)

1. When the app hears "copy" as something else, or your face leaves the camera mid-dwell: what appears, within what time, and what single action gets you back? (2 pts: surface and state change for both, a timing, the recovery, what happens to in-progress state.)
2. Which single surface decides whether this is unobtrusive, and what options does the author show for it? (2 pts: the surface, its default, two alternatives actually shown, the trade-off.)
3. What value did the author bake in that you would verify first? (2 pts: the value as shown, why it is risky, how to check it.)

## Owner's feedback (2026-11-04, qualitative)

- "the native free skill has a more useful and easy to digest ui to show the pages, interactions and views for the prototype, why is this better? How can we improve our skill?"
