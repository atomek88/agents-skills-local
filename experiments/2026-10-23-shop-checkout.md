# shop-checkout · prototype (screens, browser frame) · 2026-10-23

**Why:** foreign domain, no docs, desktop browser instead of a phone. Does the screens starter work outside Carpe and outside iOS?
**Where:** `~/Professional/mindseye-lab/shop-checkout` → `prototype/checkout/index.html`, pack `docs/prototypes/checkout/`.
**Cost:** 206k tokens · 54 tool calls · 17.3 min wall clock.

## Prompt

> Prototype the checkout flow for our small web shop (desktop browser first): cart, address, shipping choice, payment, confirmation. Guest checkout and signed-in checkout both need to work, and I want to see what happens when a card is declined, when the cart has an item that went out of stock, and when someone comes back to an abandoned cart. Clickable wireframe is fine.

## Measured (score.mjs)

| Measure | Value |
|---|---|
| states / stubs | 22 / 4 (10 real screens, 12 fixtures) |
| scenarios / steps | 5 / 28 |
| decisions made / assumed | 0 / 10 |
| questions (with level, answered) | 6 (0, 0) |
| captures / errors | 56 / 0 |
| crawl | 12/22 states reached · 157 clicks · 0 problems (fixtures and the reminder e-mail are URL-only) |
| template residue | 1 of 51 template lines kept · ids shared: none |
| API used | 12: P.action P.decision P.edge P.entity P.fail P.fixture P.init P.log P.question P.scenario P.start P.state |

## What it built

Browser-frame wizard: shop → cart → account gate (two structural variants: e-mail-first with sign-in modal, or explicit sign-in / guest fork) → address → shipping → payment with review rail → confirmation, plus tracking, pickup-point, wallet and account-creation stubs. Twelve fixtures for the asked-for cases (sold-out line in cart, returning abandoned cart, declined card, sold out at place-order, signed-in variants, empty cart). Five scenarios with a "server side" strip under the frame: guest happy path, signed-in, card declined three times → wallet nudge, sold out twice, return via reminder e-mail.

## Judged (reviewer agent, RUBRIC P1–P10) — 17 / 20

| Criterion | Score | Evidence |
|---|---|---|
| P1 Question | 2 | one sentence naming the five screens and three failure cases; each has a state or scenario |
| P2 Starter fit | 2 | `lens: "screens", frame: "browser"`, 1340×980 capture |
| P3 Complete map | 1 | "+ Add a new address" silently substitutes the sample address; no sign-in-failed state; no 3DS/SCA step for an EUR card shop; pickup lets "Continue" through with no point chosen |
| P4 Grounding | 1 | `payment-declined.png` shows the raw PSP code "do_not_honor" to the customer; Apple Pay/PayPal/BLIK, pickup points, return policy invented and parked as stubs rather than asked |
| P5 Awkward cases | 2 | 5 failure fixtures; decline escalates after 3 attempts; sold-out step notes "shipping is no longer free under €60" (second-order consequence caught) |
| P6 Variants | 2 | gate A (e-mail first, sign-in modal) vs gate B (two-column fork), each with a stated bet in source |
| P7 Fidelity | 2 | placeholder thumbs, one accent, no theme |
| P8 Decisions and questions | 1 | 10 assumed recorded; 6 questions (rubric 2–4), all `D?`, one is scope creep (promo codes) |
| P9 Self-review | 2 | capture-driven fixes in source; 14 PNGs opened, no broken layout; one dropped recipient name |
| P10 Harvestable | 2 | 157 clicks, 0 problems, 0 errors, 4 stubs on the map |

**Strongest:** the three failure cases are walked step by step with a "server side" strip showing when the stock re-check and the charge happen, not just the error banner.
**Weakest:** what the shop actually has (PSP, methods, carriers, decline copy) was invented rather than asked; the question list is long and unlevelled.

## Agent's friction log (verbatim, trimmed)

**Kit behaviour found only in source, each one a real limitation:**
- **The crawler never clicks `data-act`**, only `data-go`/`data-pk-hash`. A door that appears after an in-place action is reported "never reached". SKILL.md promises "clicks everything a user could tap". Worked around with always-visible doors.
- **Undocumented crawl depth cap:** capture.mjs only queues views whose stack is ≤ 5 deep. A linear 6-step flow silently stopped being crawled at step 5, with `--check` still printing ✓. Switched steps to `root` navigation. screens.md should say: browser frame → use `root`, the stack is a mobile idea.
- **One element can't both mutate and navigate**: `data-act` resolves first and never falls through to `data-go`. Sign in → address and Place order → confirmation are unexpressible with the documented API. Added a 6-line `data-then="act"` listener. The kit should support act-then-go natively.
- **Fixtures don't carry their model forward**: every exit from a fixture lands on the real model, so `address-signed` → Continue renders as a guest. A signed-in path across four screens can't be expressed with fixtures.
- **Scenarios in the screens lens render in a bare canvas, no device frame.** Wrote a `screenIn()` that re-renders a state inside hand-built frame markup and neutralises `data-go/act` (clicking one inside a scenario throws). A `UI.frame(stateId, model)` helper would make it one line.
- States opened by URL render with the base model ("Shipping to: not entered yet"); captures are not "after the previous step". Only seen by looking at PNGs.
- `P.init` options missing from kit-api.md: `host`, `clock`. `P.edge` semantics unclear (must `from` be a state; doesn't affect the warning; how it renders).
- screens.md is mobile-first; `.btn`/`.field` 52 px, sheet grabber. Overrode ~8 rules for desktop. A `.browser` reset, or "expect to restyle".
- `--check` prints ✓ with 7/22 states reached; the warning is easy to miss.
- Shared scratchpad `--out` dir mixed PNGs from an unrelated prototype; warn or clean when `png/` already exists.
- Catalogue puts fixtures as separate nodes; `cart --> cart` self-edge from the header button.
- Same unattended-user conflicts as the other runs (handover questions, verdict, archive step).
- Worked well: `tappable()` hit test and `[disabled]` skip; harvest output clean, mermaid shows `root` edges as thick; stable ids in the digest.

## Reading before first line of code

≈570 lines of prose + ≈280 lines of kit/script source; "the source reading was what actually answered the hard questions".
