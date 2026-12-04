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

## Install (Claude Code, Codex, OpenCode)

Needs Node 22+ and Chrome or Chromium (for capture; set `CHROME_PATH` if it lives somewhere unusual).

```bash
git clone https://github.com/atomek88/agents-skills-local.git
cd agents-skills-local && ./install.sh
./selftest.sh   # optional, about 2 minutes
```

Clone it wherever you like. `install.sh` links each tool to the folder it runs from, so keep the clone where
it is afterwards; if you move it, run `./install.sh` again from the new place.

`install.sh` is safe to re-run. It:

| Tool | Skills | Routing text (`hooks/session-start.md`) |
|---|---|---|
| Claude Code | symlinks into `~/.claude/skills/` | SessionStart hook in `~/.claude/settings.json` (backup: `.bak`) |
| Codex | symlinks into `~/.agents/skills/` (and `~/.codex/skills/` if it exists) | block between `<!-- mindseye:start/end -->` in `~/.codex/AGENTS.md` |
| OpenCode | reads `~/.claude/skills/` and `~/.agents/skills/` | `"instructions"` entry in `~/.config/opencode/opencode.json` (backup: `.bak`) |

The `~/.claude/skills` links are always made, because the skills call their scripts as
`~/.claude/skills/proto-kit/scripts/…`. `./install.sh --skills-only` makes the links and nothing else.
Skills are symlinks, so `git pull` updates every tool; start a new session to pick up changes. Codex gets a
copy of the routing text, so re-run `./install.sh` after the hook text changes.

## Use

In a repo, ask Claude to explore, prototype, or harvest; the skills trigger from their descriptions. By hand:

```bash
~/.claude/skills/proto-kit/scripts/new.sh screens my-topic          # or service · pipeline · logic · gedanken
node ~/.claude/skills/proto-kit/scripts/capture.mjs prototype/my-topic/index.html --check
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
