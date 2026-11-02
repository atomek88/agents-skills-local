---
name: proto-kit
description: The browser kit and scripts that the gedanken, prototype and prototype-harvest skills build on — a no-build HTML page framework (states, scenarios, graphs, charts, device frames, seeded simulations), the scaffold (new.sh), library vendoring (vendor.sh), the headless capture and click-through crawl (capture.mjs), and the kit API reference. Not a process: it does nothing on its own. Load it when a kit call surprises you or when a page built with the kit needs capturing without going through one of the three process skills.
---

# proto-kit

A library, not a workflow. The three process skills read this folder; nothing here tells you what to think.

| What | Where |
|---|---|
| Scaffold a page | `~/.claude/skills/proto-kit/scripts/new.sh <screens|service|pipeline|logic|gedanken> <topic> [--with libs] [--from shape.json] [--dest dir] [--root repo]` — gedanken pages go to `explore/<topic>/`, the others to `prototype/<topic>/` |
| Add a library | `~/.claude/skills/proto-kit/scripts/vendor.sh <page> elk,vega,d3,three,hljs,mermaid` |
| Validate / capture | `node ~/.claude/skills/proto-kit/scripts/capture.mjs <page> [--check] [--only ids] [--out dir] [--timeout min] [--view-timeout s]` — evidence lands in `<page's folder>/evidence/<page>/` |
| Turn a shape into page declarations | `node ~/.claude/skills/proto-kit/scripts/shape2js.mjs <shape.json> --page <starter> [--first]` (new.sh does this for `--from`) |
| The API | [references/kit-api.md](references/kit-api.md): the **Behaviours** section first (what you would otherwise find in the source), then the call lists per page type |
| Routing between the three skills | [references/ROUTER.md](references/ROUTER.md) |
| The stop-and-show gates and the unattended rule | [references/GATES.md](references/GATES.md) |

Files: `assets/kit/` (kit.js, graph.js, charts.js, screens.js, space.js, trace.js, kit.css, screens.css), `assets/templates/` (one worked example per starter plus `model.js`), `assets/vendor/` (the libraries, copied into each page's `kit/vendor/`).

The contract every page keeps, because capture and harvest depend on it: every view is a URL; declare through `P.*` (a diagram drawn by hand is invisible to harvest); essential information lives on the canvas; deterministic (`Kit.rand`, no wall clock, no network).
