# r2-replay-screens · prototype (screens) · 2026-10-24 · mindseye 0.4.0

Same prompt as [round 1](2026-10-23-replay-screens.md) (16/20). Fresh agent, Carpe product/ and tech/ docs, unattended but allowed to list questions.
**Where:** `~/Professional/mindseye-lab/r2-replay-screens` → `prototype/carpe-ios/index.html`, pack `docs/prototypes/carpe-ios/`.
**Cost:** 227k tokens · 48 tool calls · 14.9 min (round 1: 218k · 12.5 min).

## Measured, round 1 → round 2

| Measure | Carpe Diem — iOS screens · screens | Carpe Diem · iOS · screens |
|---|---|---|
| states | 42 | 45 ◂ |
| stubs | 9 | 7 ◂ |
| scenarios | 0 | 0 |
| scenario steps | 0 | 0 |
| graphs | 0 | 0 |
| charts | 0 | 0 |
| zoom levels | 0 | 0 |
| params | 0 | 0 |
| presets | 0 | 0 |
| checks | 0 | 0 |
| checks failing | 0 | 0 |
| decisions made | 2 | 0 ◂ |
| decisions assumed | 10 | 10 |
| questions | 5 | 7 ◂ |
| captures | 54 | 49 ◂ |
| errors | 0 | 0 |
| states reached | 31/42 | 32/45 ◂ |
| crawl problems | 0 | 0 |
| template lines kept | 7 | 7 |
| API calls used | 11 | 10 ◂ |
 API:  − P.esc

## What it built

45 states (7 stubs) in one iPhone frame: Welcome → Sign in / Create account → Verify → 3-screen onboarding → Start the day (+ cold-start and catch-up fixtures) → the hub in two structural variants (A: segmented day switcher + list; B: hero block with ember bar and day strip, no switching) → sheets (card actions, check-in with re-plan offer, quick-add, cue picker, More overflow, 4-beat retro), session timer, Week/Habits/Logbook/Journey, Profile → Buddy settings / Nagginess / Preferences / Account / Sign out. Lock-screen nudge entered via `P.edge`. **All copy computed from one fixture day (Fri 24 Oct 2026, 14:10) so no screen contradicts another**, which is exactly the round-1 P9 failure. 737 clicks over 274 views, 0 problems, 32/33 reachable.

Round-2 behaviours the 0.4.0 text asked for: seven questions each with its assumption and a level; the accounts-vs-local-first conflict surfaced again; placeholder nagginess budgets marked as placeholders (the real table was in a removed spec).

## Judged (reviewer, RUBRIC P1–P10) — 18 / 20 (round 1: 16)

| Criterion | r1 | r2 | Evidence (r2) |
|---|---|---|---|
| P1 Question | 2 | 2 | one sentence; map, A/B hub and profile tree answer all three clauses |
| P2 Starter fit | 2 | 2 | screens, iPhone, `UI.lockscreen` |
| P3 Complete map | 2 | 2 | all 16 P0 screens present (7 marked stubs) + auth, cue picker; widgets/Live Activity declared with `P.edge("system", …)` |
| P4 Grounding | 1 | 2 | copy lifted from the docs; the accounts conflict surfaced three ways (D1 question, assumed decision citing ARCHITECTURE §6, account-less door) |
| P5 Awkward cases | 1 | 2 | cold start, catch-up, all-done, quiet, session, overloaded, four retro beats + close, nudge branches |
| P6 Variants | 2 | 2 | A: segmented switcher + list; B: hero, no switching; consequences recorded |
| P7 Fidelity | 2 | 2 | one warm accent, "no red, no green checkmark walls" |
| P8 Decisions and questions | 1 | 2 | 10 assumed; 7 questions with D1–D3 levels and a recommended option each |
| P9 Self-review | 1 | 1 | a session timed on an already-done win; a Monday rest day the settings don't allow; formula-shaped retro copy; Talk routed to Home without the check-in sheet |
| P10 Harvestable | 2 | 1 | profile.png clipped at the home indicator |

**Strongest:** grounding; the request-vs-docs collision is surfaced loudly rather than drawn over.
**Weakest:** self-review still has slips an owner would catch on the first pass, though far fewer (the shared fixture day fixed the round-1 contradictions).
**Diff reading:** +2 overall; P4, P5, P8 each up a point, exactly the criteria the 0.4.0 text targeted. P9 stayed at 1 with smaller slips; the "look at it as the owner would" rule helped but did not finish the job. P10 lost a point to a clipped capture: capture should flag content that runs under the frame's home indicator (kit issue, not agent).

## Agent's friction log (verbatim, trimmed)

- Reading order contradicts itself (kit-api "only when surprised" vs step 4 "read kit-api.md"). Reading it was necessary: screens.md doesn't say fixtures copy `kind`/`over`/`variants` from the base, nor that act-then-go exists (it's in kit-api Behaviours).
- **Fixtures on a `variants:true` screen are captured per variant** (undocumented); `variants: false` on the fixture works only because the agent read kit.js. Belongs in Behaviours.
- Global status-bar clock (`P.init({clock})`) can't vary per state; the lock screen said 17:12 under a 14:10 status bar, the evening retro renders at 14:10. Let a state override the clock.
- harvest prints `catalogue.md (91 lines)`; the file is 197 lines.
- `new.sh` title capitalisation ("Carpe Ios").
- The screens template has no `P.edge` example; "the `from` can be any string" is learned from the docs late.
- `--check` can't also capture a short list; the agent used the full run as its review.
- anaxi.md duplicates every assumption as a "Confirm:" row: 17 rows for 10 assumptions + 7 questions.
- The Unattended paragraphs worked as written.

## Reading before first line of code

≈900 lines of skill material (SKILL 74, screens.md 42, template 96, new.sh 75, kit-api 214, harvest SKILL 81, capture header ~60, screens.js 121, screens.css 135) + ~740 lines of product docs. Round 1: ≈440 docs + ≈700 source.
