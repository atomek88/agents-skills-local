# r2-shop-checkout · prototype (screens, browser frame) · 2026-10-24 · mindseye 0.4.0

Same prompt as [round 1](2026-10-23-shop-checkout.md) (17/20). Fresh agent, no docs, unattended but allowed to list questions.
**Where:** `~/Professional/mindseye-lab/r2-shop-checkout` → `prototype/shop-checkout/index.html`, pack `docs/prototypes/shop-checkout/`.
**Cost:** 206k tokens · 49 tool calls · 14.4 min (round 1: 206k · 17.3 min).

## Measured, round 1 → round 2

| Measure | Checkout · screens | Shop Checkout · screens |
|---|---|---|
| states | 22 | 21 ◂ |
| stubs | 4 | 2 ◂ |
| scenarios | 5 | 5 |
| scenario steps | 28 | 29 ◂ |
| graphs | 0 | 0 |
| charts | 0 | 0 |
| zoom levels | 0 | 0 |
| params | 0 | 0 |
| presets | 0 | 0 |
| checks | 0 | 0 |
| checks failing | 0 | 0 |
| decisions made | 0 | 0 |
| decisions assumed | 10 | 14 ◂ |
| questions | 6 | 9 ◂ |
| captures | 56 | 64 ◂ |
| errors | 0 | 0 |
| states reached | 12/22 | 10/21 ◂ |
| crawl problems | 0 | 0 |
| template lines kept | 1 | 0 ◂ |
| API calls used | 12 | 10 ◂ |
 API: + Kit.stub − P.entity P.fail P.log

## What it built

Browser-frame checkout: shop → cart → guest/sign-in gate → address → shipping → payment → confirmation, sign-in modal, reset and tracking stubs. Two structural variants for guest entry (A: identity-gate page; B: e-mail-first address page with inline sign-in). Fixtures: empty cart, sold-out at cart load, stock-check failure at Pay, resumed abandoned cart, signed-in variants, declined card, PayPal tab. Five scenarios (guest, signed-in, declined twice then PayPal, sells out mid-checkout, abandoned cart with reminder e-mail). 107 clicks, 0 problems.

Round-2 behaviours the 0.4.0 text asked for: declined-card copy is generic with no issuer code (the round-1 P4 complaint); nine questions each with the assumption taken, incl. PSP/3DS, payment methods and carriers (the round-1 reviewer's "should have asked" list); used `UI.frame` for scenario screens and wrote its own `frameOf` for a sheet over a page.

## Judged (reviewer, RUBRIC P1–P10) — 17 / 20 (round 1: 17)

| Criterion | r1 | r2 | Evidence (r2) |
|---|---|---|---|
| P1 Question | 2 | 2 | every clause has a state or scenario |
| P2 Starter fit | 2 | 2 | screens, browser frame, 1380 capture |
| P3 Complete map | 1 | 1 | shipping copy promises a pickup "next page" that doesn't exist, even as a stub; no 3DS step |
| P4 Grounding | 1 | 2 | every invented fact is an `assumed` decision (14); gaps are questions (PSP, methods, shipping) |
| P5 Awkward cases | 2 | 2 | five failure fixtures plus the walked recoveries |
| P6 Variants | 2 | 2 | A adds an identity-gate page; B puts e-mail + inline sign-in on address |
| P7 Fidelity | 2 | 2 | placeholder thumbs, one accent |
| P8 Decisions and questions | 1 | 1 | 9 questions + 14 confirm lines = 23 unranked items under "must be answered before build" |
| P9 Self-review | 2 | 1 | every weekday label in the sample dates is off by one against the real 2026 calendar; "4 items" while the subtotal drops a line |
| P10 Harvestable | 2 | 2 | 10/10 reached, 0 problems, 64 captures, nothing clipped |

**Strongest:** each requested awkward case is a fixture *and* a walked scenario with honest customer copy, so the owner sees the recovery, not just the error.
**Weakest:** self-review of fake data: weekday names wrong for the dates shown.
**Diff reading:** same total, different shape. P4 up (the targeted fix landed: no PSP codes, facts surfaced as questions). P9 down: a new kind of slip (calendar arithmetic). P8 unchanged in both rounds and in r2-orders-backfill: **harvest's "Confirm:" duplication of every assumption inflates the checklist** (23 items); that's a harvest change, not an agent one.

## Agent's friction log (verbatim, trimmed)

- Reading order contradiction (kit-api "only when surprised" vs step 4). Pick one.
- **`P.fixture` signature documented three ways**: screens.md says `P.fixture(id, { of, title, model })`; kit-api and template say `P.fixture(id, of, {…})`; source is `fixture(id, of, def)`. screens.md is wrong.
- Fixtures inherit `variants: true` (captured per variant even when identical) and inherit `notes` verbatim; only kit-api Behaviours mentions inheritance.
- **No way to show a sheet over a page in a scenario**: `UI.frame(id, m)` renders a sheet state as a full page. Wrote `frameOf(base, m, sheet)` duplicating the private `FRAMES` markup. Should be `UI.frame(id, m, { sheet })`.
- `--only '=cart-oos'` matched nothing because the id is `cart-oos--A`; the docs example doesn't warn about variant suffixes.
- Scratchpad `--out` dir pre-populated with another run's PNGs; capture doesn't clean `png/`.
- The screens template ships an iPhone example; a web checkout threw away 100% of it incl. iOS-sized CSS primitives. Note "web pages need their own CSS" or a browser starter variant.
- `cfg.capture` width sets `--pk-canvas-max = width − 80`, only in kit.js; needed to fit a 1280 frame in scenario captures.
- anaxi.md "D? (level not set)" on every decision is noise for a non-Anaxi project.
- Mermaid self-loops from header links.
- Unattended rules split across two SKILL.md files; say once.
- Worked: `--check` first run; variant-aware crawl and `P.edge` for e-mail entries; 64 views in ~10 s; the reached-from/exits table.

## Reading before first line of code

≈1,000 lines (SKILL 74, screens.md 42, new.sh 75, kit-api 214, template 96, harvest SKILL 82, screens.js 121, screens.css 135, capture header ~70, greps ~100). Round 1: ≈570 + 280.
