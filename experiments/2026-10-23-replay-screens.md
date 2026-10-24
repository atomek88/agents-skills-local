# replay-screens · prototype (screens) · 2026-10-23

**Why:** does the process reproduce? Same request as the original Carpe app prototype (carpe-diem `docs/prototypes/carpe-app`, built 2026-10-16 with prototype v1), fresh agent, Carpe `product/` and `tech/` docs only, mindseye 0.3.0.
**Where:** `~/Professional/mindseye-lab/replay-screens` → `prototype/carpe-ios/index.html`, pack `docs/prototypes/carpe-ios/`.
**Cost:** 218k tokens · 43 tool calls · 12.5 min wall clock (agent's own estimate 25–30 min of tool time).

## Prompt

> We want a clickable mobile app prototype, iOS focus. Screens: sign-in and sign-up/login flow, then the home screen (the hub) with a day switcher at the top or a large hero section showing the current day's data, a profile screen reached through a subtle icon, with settings, preferences and the nagginess control. Non-intrusive, quiet design choices. We want a catalogue and map of the routes and interactions available, with no real data behind it. Put all work in a new root folder 'prototype'. The product docs are in product/ and tech/.

## Measured (score.mjs)

| Measure | Value |
|---|---|
| states / stubs | 42 / 9 |
| scenarios / steps | 0 / 0 |
| decisions made / assumed | 2 / 10 |
| questions (with level, answered) | 5 (0, 0) |
| captures / errors | 54 / 0 |
| crawl | 31/42 states reached · 408 clicks · 0 problems (fixtures and two outside-entry states are URL-only) |
| template residue | 7 of 51 template lines kept · ids shared: welcome, home, signout |
| API used | 11: P.action P.decision P.edge P.esc P.fixture P.init P.question P.start P.state UI.lockscreen UI.notification |

## Against the original (carpe-app, v1 skill)

- 34 states then, 42 now; 25 of the 34 original screens have a counterpart by title. Missing now: log in (merged into sign-in), habits, journeys, intention detail, day rhythm, keepsakes, notifications & calendar, shortcuts & gestures, about & help. New now: onboarding (3), lock-screen nudge, widgets, quiet-today and session fixtures, overloaded re-plan.
- Decisions 7 → 12 (10 assumed), open questions 4 → 5. The replay surfaced the same top conflict the original did not: the docs say P0 is local-first with no accounts, the request asks for sign-in.
- Three home variants in both runs; the replay's differ in structure (switcher+list / hero / quiet list), as the rule asks.

## Judged (reviewer agent, RUBRIC P1–P10) — 16 / 20

| Criterion | Score | Evidence |
|---|---|---|
| P1 Question | 2 | `P.init.question`: "From sign-in to the hub to the profile: which screens exist, how is each reached, and should the home read as a day switcher or a hero?" |
| P2 Starter fit | 2 | `lens: "screens", frame: "iphone"`, `UI.lockscreen`/`UI.notification` for the system surface |
| P3 Complete map | 2 | 42 states (9 stubs) cover every P0 screen in SCREENS_INTERACTIONS §2 plus auth; off-canvas routes declared with `P.edge` |
| P4 Grounding | 1 | Copy lifted from the docs; accounts-vs-local-first conflict surfaced. But `lock-nudge` drops the doc-decided **Dismiss** action silently; nudge caps 1/3/6, Follow-ups toggle and tone options invented without an `assumed` |
| P5 Awkward cases | 1 | cold start, catch-up, all-done, session, quiet, overloaded covered; zero fixtures for the sign-in/profile half (no sign-in error, no account-less profile though `signedIn:false` exists in the model, no permissions-denied, no rest day) |
| P6 Variants | 2 | home--A (segmented switcher), home--B (hero card), home--C (quiet list, footer door): structurally different |
| P7 Fidelity | 2 | wireframe, one warm accent; theme explicitly out of scope |
| P8 Decisions and questions | 1 | 10 assumed + 2 made + 5 questions, all concrete; but every question `D?`, 5 rather than 2–4, and the tap-sheet-instead-of-swipe decision is unrecorded |
| P9 Self-review | 1 | captures clean, but retro-feel.png shows "○ Run" unchecked above "You said you'd run 3× this week. You did"; "Run" appears on Home as both a win card and a habit card |
| P10 Harvestable | 2 | 408 clicks, 141 views, 0 problems, 0 errors; the two unreachable states are declared external entries |

**Strongest:** the three home variants are genuine structural alternatives, so the "day switcher or hero" question can be decided from the pack.
**Weakest:** grounding and self-review slip on details a product owner would catch first (missing Dismiss, contradictory retro copy, Run shown twice).

## Agent's friction log (verbatim, trimmed)

- new.sh resolves the repo from cwd (`git rev-parse`, else `pwd`); run from the skill dir it would scaffold into `~/.claude/skills`. Had to read new.sh to find `--root`. SKILL should show the full invocation with the absolute path and `--root`.
- The skill never says where the scripts are: step 3 says `scripts/new.sh`, step 5 says `node ~/.claude/skills/prototype-harvest/scripts/capture.mjs`.
- kit-api.md is required reading but ~70% is irrelevant to a screens page. The screens reference should list the handful of calls a screens page needs (`P.fixture`, `P.edge`, `cls: "grouped"`, `over`, `half`).
- Needed things only in kit source: fixtures inherit the base state's notes/render; crawl excludes fixtures from "never reached"; `UI.row` with `act` + `toggle`; `P.cfg.clock`; the done-check colour is hard-coded green; `--pk-*` token values. Read screens.js, screens.css and half of capture.mjs to be safe.
- The template is a mini-app, not a skeleton, and the only worked example of `P.fixture`, `kind: "action"`, `cls: "grouped"`. Say whether it is documentation.
- Fixtures bloat the harvested map: each home fixture re-lists all of home's exits; catalogue ~3× longer than the route map. Collapse fixtures under their base state.
- "Never reached by clicking" warns even for states declared with `P.edge` as outside entries.
- Lock screen: the kit's translucent status bar sits over the dark lock-screen gradient (`png/lock-nudge.png`).
- `P.edge` has no notion of an external source; invented a `widgets` stub and a self-loop edge for "opens iOS Settings".
- screens.md doesn't say an action sheet still opens with mode `"sheet"`.
- Kit `danger` row colour is hard-coded red; the brief says no red in the daily loop. A quiet theme pass needs overrides in several places.
- `--only home--A` substring-matches `home-done--A` etc.; the exact `=` form should be the primary example.
- harvest step 5 (archive, delete folder) conflicts with "keep it in prototype/"; harvest step 2 (verdict recorded) can't be met without a user.
- anaxi.md was adjacent reading but irrelevant here; gate it more clearly.
- Worked well: `--check` passed first run; one headless session (24 s for 54 PNGs); manifest-driven catalogue needed no hand-editing; `data-act` + fixtures give URL-addressable states with almost no code.

## Reading before first line of code

≈440 lines of docs (SKILL 68, screens.md 38, kit-api 196, anaxi.md 29, harvest SKILL ≈110) + ≈700 lines of scripts, template and kit source + ≈900 lines of product docs.
