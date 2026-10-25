# mindseye

Skills for thinking through a problem by making it visible, before real code is written. Three Claude Code
skills and one browser kit, no build step, no npm dependencies:

| Skill | Space | Does |
|---|---|---|
| **gedanken** | problem | Frames the problem several ways, then builds a throwaway interactive model (seeded simulations, candidates compared on identical inputs, zoomable diagrams, timelines, code traces, 2D/3D scenes) and ends with the approach that won, as `shape.json`. |
| **prototype** | solution | Builds a throwaway clickable HTML prototype: screen maps, request/data-flow simulations, pipeline DAGs, state machines. Starts from a `shape.json` when one exists. |
| **prototype-harvest** | evidence | Captures every view, click-tests the navigation, and distills the pages into an evidence pack: screenshots, catalogue, acceptance list, data shapes, charts as data, and a digest of decisions and open questions. |

The prototypes are throwaway. The evidence pack is what stays, and it feeds whatever spec process the project
uses (for ours, [Anaxi](../anaxi/README.md), through the pack's `anaxi.md`; the skills never require it).

## Install (one machine)

```bash
for s in gedanken prototype prototype-harvest; do ln -s ../../Professional/mindseye/skills/$s ~/.claude/skills/$s; done
```

Needs Node 22+ and Chrome (for capture). Edits here apply in the next Claude Code session.

## Use

In a repo, ask Claude to explore, prototype, or harvest; the skills trigger from their descriptions. By hand:

```bash
~/.claude/skills/prototype/scripts/new.sh screens my-topic          # or service · pipeline · logic · gedanken
node ~/.claude/skills/prototype-harvest/scripts/capture.mjs prototype/my-topic/index.html --check
node ~/.claude/skills/prototype-harvest/scripts/harvest.mjs prototype/my-topic/evidence
```

Pages land in `<repo>/prototype/<topic>/`, evidence in `<repo>/prototype/<topic>/evidence/`.

## Layout

```
skills/gedanken/            SKILL.md + references/ (thinking, representations, simulation, layers, handoff)
skills/prototype/           SKILL.md + references/ + scripts/ (new.sh, vendor.sh, shape2js.mjs)
                            + assets/kit (the browser kit) + assets/templates + assets/vendor (ELK, Vega-Lite, d3, three, hljs, mermaid)
skills/prototype-harvest/   SKILL.md + scripts/ (capture.mjs, harvest.mjs, compare.mjs)
docs/DESIGN.md              what exists and why, with the change log per version
docs/ROADMAP.md             where it goes next
selftest.sh                 scaffold → capture --check → harvest, every starter, compared with selftest/baseline.json
```

## Before changing the kit

```bash
./selftest.sh            # about 2 minutes; fails on render errors, failed checks, unreached states or changed counts
./selftest.sh --update   # accept the new counts as the baseline
```
