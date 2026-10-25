# Anaxi (optional)

Anaxi is the spec method these skills can feed (`~/Professional/anaxi`): an item per feature, written to a depth D0–D4 that its risk sets, with core questions per level (D0.why, D0.non-goals, D1.behavior, D1.acceptance, D1.touches, D2.shape, D2.decisions, D3.contracts, D3.failure, D4.plan). None of it is required. Without Anaxi, leave `anaxi`, `level` and the core-question tags out; harvest still writes the digest, with `D?` where a level would go.

## Linking a page to an item

```js
P.init({ anaxi: "@item" });                          // the page's evidence goes to this item
P.state(id, { anaxi: "D3.failure", ... });           // a view or scenario informs this core question
P.decision(text, "made" | "assumed", { level: "D2" });
P.question(text, { level: "D2" });                   // the level this question blocks
```

## Let the item's gaps pick the work

Run `anaxi-check nudges @item` (`node ~/Professional/anaxi/tools/anaxi-check.mjs nudges @item`). If it isn't installed, read the item's unchecked boxes. Build only what answers an open question:

| Anaxi says | Build |
|---|---|
| D1.behavior / D1.acceptance missing | `screens` prototype (flows, fixtures for edge cases); its `acceptance.md` feeds D1.acceptance |
| D2.shape / D2.decisions missing and Certainty scored 2 (guessed) | **gedanken**: compare candidates; a simulation can move Certainty to 1 (inferred) and lower the target depth by a level |
| D3.contracts / D3.failure missing | `service` or `pipeline` prototype: routes, entities, failure scenarios |
| item at its target (🎯) | nothing: don't prototype what's already designed enough |

An exploration that is its own item fits `profile: spike` (target at most D2). An exploration done for a feature item keeps that item's profile.

## What harvest writes for it

`prototype/<topic>/evidence/anaxi.md` (topic) and `<page>/anaxi.md` (per page): decisions by level, model checks, and a checklist of open questions and assumptions in Anaxi's format (`- [ ] D2 · …`). Each line carries a stable id; a re-harvest adds **Since the last harvest** (new, answered, reopened, dropped). Paste the checklist into the item's `## Open questions`; link the pack from the item's `## Visuals` canvas (canvas never counts toward depth). Harvest never edits Anaxi files: the person opens the item and fills it in.
