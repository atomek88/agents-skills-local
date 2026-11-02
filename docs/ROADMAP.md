# Prototype skills — roadmap

Where `gedanken`, `prototype` and `prototype-harvest` (one kit) go next. Nothing here is committed to a date; each
phase starts when the one before it has paid off. What exists today is in [DESIGN.md](DESIGN.md).

## The aim

Codify how we **think about and through problems by making them visible**. The kit and the capture pipeline are
plumbing. The real asset is an ontology: what kind of problem this is → which thinking moves open it up → which
metaphors carry over → which representation shows the answer → what evidence we keep. Every exploration should
both use the ontology and feed it.

## Decisions that bound this roadmap

- **Independent of Anaxi.** The skills never require Anaxi, and Anaxi never reads evidence packs. The only bridge is
  a file: `prototype/<topic>/evidence/anaxi.md` (id-tagged checklist plus "Since the last harvest"). Revisit only if
  the manual step (open the item, read the digest, fill it in) proves costly in real use.
- **Throwaway pages, durable evidence.** No living reference site.
- **No build step, no npm dependencies.** Libraries stay vendored and copied per page.

## Other future lists, and how they relate

| List | Holds | Relation to this roadmap |
|---|---|---|
| `~/Professional/anaxi/ROADMAP.md` §2 | Anaxi Claude Code plugin; proposes shipping these three skills **inside** it | Conflicts with "independent". Its open question ("move into this plugin or become their own") should resolve to **their own plugin, no dependency**. That is an edit to the Anaxi repo, to make only with the owner's OK. |
| `carpe-diem/NEXT.md` §2 | Carpe's older product micro-framework (`screens/proto`, themes) | Product work, not this collection. Overlaps only in method. |
| [DESIGN.md](DESIGN.md) "Known limits" | Layout and capture limits | Folded into phase 4. |

## Notes from the 0.3.0 review (2026-10-23)

- **Reading cost.** Before its first line of code an agent loads SKILL.md, `kit-api.md`, a starter guide and a template: about 1,000 lines, ~15k tokens. Accepted for now. Watch it in the friction log; the fix, if needed, is a one-screen cheat-sheet with the full API behind it.
- **Kit breadth is a feature.** The kit exists so that any topic (screens, services, pipelines, abstract mechanisms, code paths, 2D/3D scenes) can be digested and shown; that is the point of the vendored libraries and the many views. Harvest's manifest already says what each page used, so usage per feature is cheap to count: that is for knowing what agents reach for and where guides are missing, not a reason to cut.
- **Anaxi text** moved out of the three SKILL.md files into one reference (`prototype/references/anaxi.md`); descriptions sharpened so gedanken = "how it should work is unknown", prototype = "what it is is known, see it".
- **Thinking quality** is measured with [RUBRIC.md](RUBRIC.md) and `scripts/score.mjs`; see Phase 1.

## Phase 0 — a home with version history (done 2026-10-23)

- The collection is **mindseye**: `~/Professional/mindseye/`, a git repo shaped like a Claude Code plugin
  (`skills/<name>/` with each skill's `references/`, `scripts/` and `assets/`; `docs/`; `selftest.sh`). The kit stays
  inside `skills/proto-kit/assets/` so each skill folder is self-contained, as the plugin format expects.
- `~/.claude/skills/{gedanken,prototype,prototype-harvest}` are symlinks into the repo, so edits apply in the next
  session and the skills' `~/.claude/skills/proto-kit/scripts/...` paths keep working.
- `selftest.sh` scaffolds every starter, captures with `--check`, harvests, and compares counts with
  `selftest/baseline.json` (`--update` rewrites it). Run it before changing the kit.
- Names: `gedanken` (renamed from `explore`, which clashed with the built-in `Explore` agent type); `mindseye` for
  the collection and the future plugin.

## Phase 1 — a feedback loop that runs itself (round 1 done 2026-10-24)

Round 1: seven fresh-agent runs (two Carpe replays, five foreign domains, two of them user-provided prompts), each scored by `scripts/score.mjs` and a fresh reviewer against RUBRIC.md; records and the cross-run summary are in `experiments/`. Scores 16–19/20. Every gedanken run lost the same points (G3 strongest alternative, G9 traceability), every prototype run on grounding and self-review; 0.4.0 changes the skill text for exactly those. Round 2 re-runs the same seven prompts to measure the change.


Improvement so far came from fresh-agent test rounds that I set up by hand. Make that the routine:

- **Friction log.** The last step of each skill appends one entry to `docs/log/<date>-<topic>.md` in the
  collection repo: the question, the framing chosen, views invented, what fought the kit, what the user changed.
  It is short and factual, and it becomes the raw material for phases 2 and 4.
- **Benchmark set.** About eight fixed prompts across problem natures: Carpe nudge timing (calibrated), "checkout
  feels slow", queue fairness, a data backfill, a mobile onboarding flow, "explain eventual consistency", a
  metaphor-led one ("our release process feels like a traffic jam"), and one with no right answer.
- **Rubric** ([RUBRIC.md](RUBRIC.md)): mechanical measures from the manifest (`scripts/score.mjs`) plus judged criteria
  scored by a fresh reviewer agent with one line of evidence each. Runs without the plugin today; once the skills are a
  plugin, the same rubric becomes a `claude plugin eval` suite, so a skill edit that lowers the score shows up as a regression.

## Phase 2 — the ontology, codified

Make the implicit map explicit, as reference files the skill reads plus pattern cards taken from real work.

| Layer | Question it answers | Today | Next |
|---|---|---|---|
| **Natures** | What kind of problem is this? | implicit in `representations.md` | named list: flow/queue, allocation, lifecycle/state, timing/scheduling, structure/hierarchy, spread, trade-off frontier, uncertainty/risk, perception/feel, agreement, transformation |
| **Moves** | How do I see it differently? | `thinking.md` (unit, actor, time scale, resource, analogy, invert, remove, extremes) | each move linked to the natures it unlocks most often |
| **Metaphors** | What else behaves like this? | one "Analogy" row | `metaphors.md`: source domains (hydraulics, traffic, ecology, markets, kitchens, gardens, springs/friction, terrain/maps, theatre). Each entry lists what the metaphor *predicts* (testable in a model) and *where it breaks* (stated on the page). |
| **Representations** | What view shows the answer? | vocabulary table | same, plus "shows well / hides" per view |
| **Evidence** | What do we keep? | harvest | unchanged |

- **Pattern cards.** One card per exploration that worked: nature → move → metaphor → views → checks → verdict.
  Harvest drafts the card from the manifest (the framings, views and checks are already declared); a person
  accepts or edits it. The first card is carpe-nudges: timing, "name the resource" (the user's attention), a
  traffic-light/gap metaphor, a week timeline plus a budget sweep, invariants.
- **Keep it a vocabulary, not a menu.** The skill reads the cards for inspiration *after* framing, never before,
  so the cards don't become templates. The rubric's "invented views" score watches for this.
- **Metaphor as a first-class view.** A page may carry a `metaphor` state that renders the source domain with
  the same model underneath (queue as water level, budget as a fuel gauge). Its check: the metaphor's prediction
  matches the model's numbers.

## Phase 3 — plugin, commands and hooks

There are no hooks or commands today; skills trigger only from their descriptions.

- **Plugin** with its own version, installed from a local marketplace, independent of the Anaxi plugin.
- **Commands:** `/gedanken`, `/prototype`, `/harvest <topic>`, `/pattern` (draft a card from a harvest).
- **Hook, after edits:** when Claude writes `prototype/**/*.html` or a model `.js`, run the static half of
  `capture.mjs --check` (render errors, dangling links, failed `P.check`s) and report in about 1 s. It never
  blocks. This catches most of what the test rounds found, while it's cheap to fix.
- **Hook, session start (optional):** if the repo has `prototype/` folders that were never harvested, print one
  line.

## Phase 4 — kit growth, driven by the log

Build only what the friction log and the benchmark ask for. Current candidates:

- Clipped tables in scroll boxes (three Carpe pages warn): auto-widen, or capture the box's full scroll size.
- Metaphor scenes: particles and flows, springs and pressure, a terrain/height-map primitive on `Space`.
- A storyboard view: a narrative strip of keyframes with captions computed from the model, for explaining
  rather than deciding.
- Make `compare.mjs` (parity with the real build) a routine step once a Carpe feature ships.
- Evidence size: about 58 MB of PNGs for four topics. Consider WebP, or storing only changed captures.

## Recommendations from the Anaxi evaluation — who owns them

| Recommendation | Owner | Status |
|---|---|---|
| Stable ids + "Since the last harvest" in the digest | these skills | done (DESIGN v2.2) |
| Anaxi skill reads evidence packs when deepening | Anaxi | dropped (keep independent) |
| `evidence:` field + staleness check | Anaxi | dropped (covered by the digest diff) |
| State that `profile: spike` fits explorations | Anaxi | already in Anaxi PROFILES.md, so no change |
| Anaxi ROADMAP §2: ship these skills inside the Anaxi plugin | Anaxi | proposed change: "own plugin, no dependency". Needs the owner's OK. |
