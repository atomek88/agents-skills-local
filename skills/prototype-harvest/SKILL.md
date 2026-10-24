---
name: prototype-harvest
description: Distills reviewed proto-kit pages (explorations and prototypes) into a durable evidence pack — a screenshot of every view, simulation keyframe and preset, a click-through navigation test, a catalogue with mermaid maps, zoom levels, charts as Vega-Lite specs, data shapes, routes, decisions and open questions, an acceptance checklist, the chosen shape (shape.json) and a digest sorted by Anaxi core questions — then archives the throwaway folder. Later, checks the real build against it for parity. Use when a prototype built with the prototype skill has reached a verdict, or the user asks to extract, capture, distill, document or hand off a prototype, screenshot all its screens, verify its navigation, or compare the built product against it.
---

# Prototype harvest

The prototype is throwaway. The **evidence pack** is what survives, and it is all generated: captures, crawl, manifest, catalogue, acceptance. Harvest does not write specs. Whatever process turns evidence into decisions and specs consumes the pack as input.

```
prototype/<topic>/<page>.html ──capture.mjs──► docs/prototypes/<topic>/<page>/ png/ manifest.json crawl.json contact.html [shape.json]
docs/prototypes/<topic>      ──harvest.mjs──► each <page>/: catalogue.md acceptance.md anaxi.md [charts/ code/]
                                               topic:       anaxi.md (reconciled across pages) · README.md
                         ──archive──────► branch prototype/<topic>
                         later: compare.mjs ◄── screenshots of the real build
```

## Unattended

With no user present: skip step 5 (archive needs consent; commit on the current branch instead), leave every decision as the page recorded it, and treat open questions as the verdict. Never infer a winner in harvest; that is the exploration's job.

## Workflow

```
- [ ] 1. Verdict recorded in the prototype
- [ ] 2. Captured + crawled (0 problems)
- [ ] 3. Catalogue + acceptance generated
- [ ] 4. Captures reviewed by eye
- [ ] 5. Prototype archived (with consent)
- [ ] 6. Evidence pack handed over
```

**1. Record the verdict in the prototype.** Settled answers become `P.decision(...)`, including the winning variant and merged ideas ("hero from B + toolbar from A"). Answered questions are removed. Builder assumptions stay as `P.decision(text, "assumed")` until the user confirms them. If the verdict is unclear, ask **one** question; never infer a winner. Losing variants stay in, as evidence of what was rejected.

**2. Capture and crawl**, once per page (each page lands in `docs/prototypes/<topic>/<page>/`, e.g. `gedanken/`, `index/`, `screens/`):
```bash
node ~/.claude/skills/prototype-harvest/scripts/capture.mjs prototype/<topic>/index.html
```
One headless Chrome session does all of it in seconds:
- reads the manifest
- **crawls**: clicks every link and button a user could actually tap, verifies each lands where the manifest says, and walks every scenario step
- screenshots each view, clipped to its frame or canvas

It fails on render errors, dangling links, misrouted clicks and failed captures, so fix the prototype and re-run. "Never reached by clicking" warnings are findings: either a door is missing, or the entry is outside the app (first-run routing, notifications). Record the latter with `P.edge`. Use `--out` if the repo has its own docs convention, `--only a,b` for a partial re-shoot, and `--check` to crawl without capturing.

**3. Generate the catalogue.**
```bash
node ~/.claude/skills/prototype-harvest/scripts/harvest.mjs docs/prototypes/<topic>      # every page + the topic summary
```
- `catalogue.md`: Mermaid map, every state with how it's reached and its exits (tagged by variant), scenario step tables with captures, diagrams as Mermaid, data shapes, routes, and decisions (✅ decided · ⚠️ assumed · ❓ open).
- `acceptance.md`: one checkbox per captured view, plus "must answer before build" for every open question and unconfirmed assumption.

- Topic `anaxi.md`: decisions from every page grouped by Anaxi level, model checks, and one checklist where a question answered on any page (`P.answer`) is ticked with its answer. Each line ends with a stable id (`<!-- q:… -->` question, `<!-- a:… -->` assumption; Anaxi ignores the comment). On a re-harvest, **Since the last harvest** lists what moved (new, answered, reopened, dropped), so an Anaxi writer updates the item line by line instead of re-pasting. Start here.
- Page `anaxi.md`: the same evidence per page, sorted by Anaxi core question (D0.why … D3.failure), a Certainty note when simulations exist, and open questions and assumptions as a ready-to-paste `- [ ] D3 · …` checklist. How it feeds an Anaxi item, and what to do without Anaxi: [anaxi.md](../prototype/references/anaxi.md). Harvest never edits spec documents.
- `charts/*.vl.json`: Vega-Lite specs as data. `shape.json` (explorations): the chosen approach, for `new.sh --from`.

All of these are regenerated on every run, so never hand-edit them.

**4. Review the captures yourself.** Open `contact.html` or read a sample of PNGs: every group, and the last step of every scenario. Look for cropped frames, empty canvases and overlapping labels. Fix the prototype and recapture; don't explain defects away.

**5. Archive** (ask before any git operation):
```bash
git switch -c prototype/<topic> && git add prototype/<topic> && git commit -m "prototype(<topic>): archive throwaway prototype"
git switch - && git rm -r --cached prototype/<topic> >/dev/null; rm -rf prototype/<topic>
```
Main keeps `docs/prototypes/<topic>/` only. Adapt this if the user wants the folder kept until the build lands.

**6. Hand over the evidence pack.** Give the folder path, the counts (views, verified clicks, open questions, assumptions), and the top 3 open questions. The pack is the input to whatever spec or design process comes next. `manifest.json` is the machine-readable version, and `catalogue.md` is the human-readable one.

## Parity check (after the build exists)

Screenshot the real build's views, **named by capture id** (`home--A.png`, `happy--03.png`). Use headless Chrome on web routes, or `xcrun simctl io booted screenshot <id>.png` on iOS. Then:
```bash
node ~/.claude/skills/prototype-harvest/scripts/compare.mjs docs/prototypes/<topic>/<page>/png <build-shots-dir>
```
`parity.html` shows prototype and build side by side and flags views missing on either side. Parity is **structural** (same views, same doors, same hierarchy), not pixel-identical.

## Rules

- Everything in the pack is generated and regenerable. Nothing is hand-edited.
- Never harvest a prototype with render errors, crawl problems or failed captures.
