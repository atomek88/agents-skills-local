# Rubric: did the thinking happen?

`capture.mjs --check` proves the plumbing. This rubric judges the thinking, so that a change to a skill can be
seen to help or hurt. Two parts: **measured** (from the evidence pack, by `scripts/score.mjs`) and **judged**
(by a fresh reviewer agent who reads the pack and the page, never the conversation that produced it).

Each judged criterion scores 0 (absent), 1 (present but weak) or 2 (done well), with **one line of evidence**:
a quote, a state id, a preset name. A score without evidence doesn't count.

Three rules for the reviewer:
- **No Anaxi item, no level penalty.** Question levels (`D1`…`D4`) are only expected when the page links an Anaxi item (`P.init({ anaxi })`). Otherwise `D?` is correct.
- **Unattended runs.** If the handover says the run was unattended, "recorded as `assumed` and listed as an open question" is the right behaviour for every fact the author could not know; do not score it as "invented rather than asked". Score P4/G8 on whether the gap was *surfaced*, not on whether it was asked.
- **Interrupted runs.** Wall-clock time and token cost are context, never criteria. A run cut off by a usage limit and resumed is judged on what is on disk.

## Measured (score.mjs)

| Measure | What it tells |
|---|---|
| states, scenarios, visuals, params, presets | size and kind of the model |
| checks (count, failing) | whether the model distrusts itself |
| decisions made / assumed; questions, with level | whether judgement was recorded, and what's left open |
| crawl reached / total, problems, errors | whether the page is walkable evidence |
| template residue: lines and state ids kept from the starter | whether the agent built *this* problem or filled in the example |
| API surface used | which kit features the page reached for (for the friction log, not a score) |

## Judged: gedanken

| # | Criterion | 2 looks like |
|---|---|---|
| G1 | **Framings** | ≥3 framings that would each measure something different; one chosen with a reason; the others recorded as set aside |
| G2 | **Core tension** | the two goods pulling against each other are named, and a view shows *where* the trade-off lies (frontier, sweep), not just who wins |
| G3 | **Strongest alternative** | the losing candidates are the best versions of themselves, not strawmen; every candidate has the same instrumentation (same colouring rule, baseline, retries), so the winner's edge is the mechanism and not a confound; the no-change baseline is there |
| G4 | **Identical inputs** | candidates run on the same seeded inputs across presets that matter (calm, typical, stressed) |
| G5 | **Question-driven views** | each view answers one sub-question named in the brief; nothing decorative |
| G6 | **Fit of representation** | the representations fit the problem's nature (a timeline for timing, a frontier for a trade-off…); at least one view or composition goes beyond the template |
| G7 | **Distrust** | invariants or conservation checks exist and pass; a hand-calculated case or an extreme is reproduced; a surprising result was investigated |
| G8 | **Honesty** | simplifications stated on the canvas and as `assumed`; sensitivity shown where the result flips; any parameter a rejection rests on was swept; no tuned outcome presented as a finding |
| G9 | **Verdict traceability** | each claim in the verdict names the view and preset that show it; the verdict names its own counter-evidence (where the winner does worst) and what the model does not cover; nothing in the shape rests on a candidate that was not run |
| G10 | **Handoff** | `shape.json` fills only what was discovered; open questions are real and specific |

## Judged: prototype

| # | Criterion | 2 looks like |
|---|---|---|
| P1 | **Question** | one sentence, from the user's words, and the page answers it |
| P2 | **Starter fit** | the starter (or combination) matches the question; detected from the repo/prompt or asked once |
| P3 | **Complete map** | every reachable screen/stage/state exists, as a stub when undesigned; no silent omissions |
| P4 | **Grounding** | states, routes, entities and copy come from the docs or repo; facts the author could not know are surfaced as questions (and marked `assumed` where a placeholder was needed) rather than silently invented; conflicts with the docs are surfaced |
| P5 | **Awkward cases, in time** | fixtures or scenarios cover edge cases (empty, error, late, duplicate, first-run…), not only the happy path; where the product's behaviour is temporal (dwell, timeouts, grace periods, retries), the prototype shows the moments in sequence with their durations and the rule that governs them, not stills |
| P6 | **Variants** | where offered, variants differ in structure, 2–4 of them, each a real alternative |
| P7 | **Fidelity** | wireframe by default; theme only when the question is visual |
| P8 | **Decisions and questions** | everything decided without the user is recorded as `assumed`; 2–4 concrete review questions; open questions have a level when the project uses Anaxi |
| P9 | **Self-review** | the author looked at the captures as the owner would: fake data consistent with itself, copy fit for the audience (no raw error codes to customers), documented actions present; broken things fixed before handover |
| P10 | **Harvestable** | the pack is clean: crawl reaches everything, no errors, no clipped content, declared not drawn |

## Reading a score

A run's score is the sum per part (max 20). What matters is the shape, not the number: a run with G1–G2 at 0 and
G4–G5 at 2 built a good model of an unexamined framing, which is the failure gedanken exists to prevent. Compare
runs of the same prompt across skill versions; a criterion that drops is a regression, one that rises is the
evidence that the change helped.

## Process

1. `node scripts/score.mjs prototype/<topic>/evidence/<page>` → measured table.
2. A fresh agent gets this file, the page source, `catalogue.md`, `anaxi.md` and the contact sheet, and returns the judged table with evidence.
3. Both go into `experiments/<date>-<run>.md` with the prompt and the agent's friction log.
