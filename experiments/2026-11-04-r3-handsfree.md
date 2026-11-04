# r3 · macos-eyes-voice-app · prototype 0.7.0 with flows and stimuli (unattended) vs the naked baseline · 2026-11-04

Same prompt and the same three five-minute questions as [the first baseline](2026-11-02-baseline-handsfree.md). Fresh agent at 0.7.0, unattended; the agent's run was cut by a spurious API safeguard flag at the very end (page, capture and harvest were done; I recaptured and committed). Blind pair; key revealed after: **A = skill (r3), B = baseline**.

## Before and after, skill side

| | 0.5.0 (owner-attended) | 0.7.0 flows + stimuli (unattended) | Baseline (naked) |
|---|---|---|---|
| Judged P1–P10 | 19 | 18 | 16 → 14 (re-scored by a different reviewer) |
| G11 + G12 | 2 | **3** | 3 |
| Predicted five-minute | 4 | **6** | 6 → 5 |
| Reviewer would hand the builder | baseline | **skill** | |
| Flows / stimuli / variants | 0 / 0 (chips) / 3 | 8 flows with per-step durations / 16 stimuli in a tray / 3 | 22 scenarios × 67 moments |

## What moved

The time axis and the inputs are now in the prototype: eight flows with a duration strip ("0 ms → 300 ms → 1.5 s → 600 ms") and the governing rule in each note, every threshold in one Preferences table marked `assumed`, a stimulus tray the builder can compose inputs with ("no-selection noop, dwell-select, face-lost freezing the ring under a pending toast, ask → nod → act"). The reviewer's five-minute prediction went 4 → 6 and the hand-off flipped to the skill: "a running model of the rules rather than a storyboard".

What the baseline still does better, and should become skill text: it **finds the failures the prompt did not name** (Accessibility revoked after an OS update, two windows under the gaze, low light, a native save sheet, a bystander talking) and quantifies in physical units (2–4 cm gaze accuracy, 400 ms blink, 50–70 cm seat). The skill page covers the named failures well and the unnamed ones not at all.

Self-review slipped again (P9 = 1): a clipped Finder window in every view, a toast naming the wrong file, fixtures that mutate the live model so later views show stale state; and the capture frame (1180×560) cuts the dock. The 101 captures also tripped the scope note. G12 stayed 1: the first screen shows the question, not the answer (bands, timings).

## What to change next (0.8)

- **Awkward cases the prompt didn't name.** The plan gate asks "what else breaks?" explicitly: permissions revoked, a foreign dialog, ambiguous targets, environmental degradation, other people. Pipeline and service pages already do this (late rows, duplicates); screens pages should too.
- **Physical units in prototypes.** G11 for prototypes means the thresholds are in the units the engineer will measure (cm, ms, lux), not only in the model's bands.
- **Fixtures must not mutate the live model** (kit: fixture views render on a copy; tray actions reset on navigation), and the desktop frame's capture height should follow the frame.
- **Summary first for prototypes too**: the first screen carries the one-paragraph answer (surface, default, bands) with the question, as explain mode does.
- Flow keyframes: `P.flow` should default to every step but cap captures per flow; 8 flows × presets produced 101 PNGs.

## Reviewer's five-minute predictions

(a) mishear / lost face: skill 2, baseline 2. (b) the unobtrusive surface: skill 2 (three placements rendered on the same failure moment), baseline 1. (c) value to verify first: skill 2 (bands and grace in Preferences with the risk stated), baseline 2.
