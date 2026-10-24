# mindseye — handoff

> Written 2026-10-24 at version 0.5.0. Audience: the next engineer (or the next Claude session) picking this up. Read order: this → `README.md` → `docs/DESIGN.md` → `experiments/2026-10-24-round2-summary.md` → `docs/ROADMAP.md`.

## What this is

Three Claude Code skills and one browser kit for thinking through a problem by making it visible before real code: **gedanken** (problem space: framings, seeded simulations, candidates compared on identical inputs, a chosen shape), **prototype** (solution space: clickable screens, request flows, pipelines, state machines) and **prototype-harvest** (evidence pack: screenshots, click-through crawl, catalogue, digest). The prototypes are throwaway; the evidence pack stays and feeds the owner's spec process (Anaxi, through `anaxi.md`; never required).

The skills live here under `skills/` and are symlinked into `~/.claude/skills/`, so edits apply in the next session. Nothing here is Carpe-specific; Carpe (`~/Professional/carpe-diem`) is one user.

## Where we are

- **0.5.0** (2026-10-24): two experiment rounds done, 14 fresh-agent runs scored with `docs/RUBRIC.md` (records in `experiments/`, one page for all runs at `~/Professional/mindseye-lab/index.html`). Round 2 showed the prototype text changes worked (grounding, questions up) and the gedanken ones made agents candid but not rigorous; 0.5.0 adds the rigour rules (sweep what the verdict rests on, run the hybrid, test the surprise, range checks) and, on the owner's direction, **two confirmation gates**: gedanken stops after the brief and again at first look; prototype stops after the plan. Both build only after a nod.
- **Owner's direction (2026-10-24):** fewer, better prototypes the owner can click through in minutes; gedanken for abstract "help me understand / which approach" prompts, prototype for a stated form (iPhone app, web app, sequence, DAG, state graph); no unattended batches on real projects. The next experiments are owner-driven in `~/Professional/mindseye-lab/<new-folder>/`.
- **Verified:** `./selftest.sh` passes (5 starters scaffolded, captured, harvested, counts against `selftest/baseline.json`).

## Open items (from `experiments/2026-10-24-round2-summary.md`)

- Harvest: scenarios don't appear on the mermaid map; fixtures fold into base nodes now.
- Kit: `Chart.matrix` colours empty cells for nominal values; `Chart.timeline` legends truncate; `P.runScenario` clears the memo (use `P.scenarioCtx` for sweeps); zoom states can't carry custom doors; content under the phone's home indicator isn't flagged as clipped.
- Rubric: P6 (variants) is asked of pipeline pages by reviewers but not by the skill; decide which moves.
- Round 3: same seven prompts at 0.5.0, or the owner's own prompts attended.
- Anaxi's own `ROADMAP.md` §2 still plans to bundle these skills into its plugin; the decision here is "own plugin, no dependency" (`docs/ROADMAP.md`).

## How to work on it

- Change a skill → `./selftest.sh` → commit. Bump `CHANGELOG.md`.
- Score a pack: `node scripts/score.mjs <pack dir>`; compare two: `node scripts/score-diff.mjs <a> <b>`; judged half: a fresh reviewer agent with `docs/RUBRIC.md` and the pack.
- Review page for a lab folder: `node scripts/lab-index.mjs [lab dir]`.
- Capture flags that matter: `--check` (no PNGs, writes crawl.json), `--timeout <min>`, `--view-timeout <s>`, `--only '=id'`, `--out <dir>`.

## Learnings worth keeping

1. Agents copy the template; the template is documentation, say so, and keep it small.
2. Behaviour that lives only in kit source gets rediscovered by every agent; kit-api.md's **Behaviours** section exists for that.
3. Measuring thinking quality needs a reviewer who never saw the conversation, with one line of evidence per score. Totals hide the shape; read the criterion diffs.
4. Unattended runs produce breadth (four dashboards × four regimes). Attended runs with a confirmed brief are what the owner wants.
5. Capture "stalls" were a loaded machine, not the kit; the break-glass flags exist anyway.
