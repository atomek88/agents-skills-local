# Lens: screens (mobile & web)

## Calls a screens page uses

`P.init({ lens:"screens", frame:"iphone|android|browser|desktop", start, home, clock, host, variants })` · `P.state(id, { title, group, kind:"screen|sheet|action", over, half, cls, variants, notes, stub, render(m) })` · `P.fixture(id, of, { title, model: (m) => m2, variants })` (an edge-case view of a state; inherits its render, notes and variants; its exits land on the real model) · `P.action(name, (m, arg) => …)` with `data-act="name:arg"`, plus `data-go` on the same element to mutate then navigate · `UI.go(id, mode, label)` → `data-go`/`data-mode` (`push|sheet|root|back`; browser frames use `root` for page-to-page) · `UI.nav/sheetHead/row/list/stub/lockscreen/notification` · `P.edge(from, to, label)` for entries from outside the app (counted as declared, not unreached) · `P.decision`, `P.question`, `P.answer`. `P.flow(id, { steps: [{ state, model, stimulus, dur, note }] })` for a walkable path with time (each step in the frame under a moments strip; harvested as a storyboard + timing table) · `P.stimulus(kind, label, { to, act })` for voice/gaze/time/push inputs (review-only tray, crawled, harvested as the input vocabulary) · `P.init({ panel: "min" | "off" | "full" })`. Plain scenarios in this lens render in a bare canvas: wrap a state with `UI.frame(id, m)`.

**Answers:** what screens exist, how each is reached, and what a contested screen should look like. Mobile and web are both rendered as HTML at first; the frame says which device you mean.

## Shape

- `frame`: `iphone` (default) · `android` · `browser` (shows the route in a URL bar) · `desktop`.
- **One `P.state` per screen**, including ones not designed yet (`stub: true`). The map is only useful when it's complete.
- **Kinds:** `screen` (push), `sheet` (slides up; `half: true` for half-height), `action` (iOS action sheet: `<div class="group">` blocks). Set `over: "<screen>"` on a sheet/action so its capture shows the right screen underneath (default `cfg.home`).
- **Links:** use `UI.go(id, mode, label)` on every tappable thing. Exits are extracted from these attributes, so the route catalogue is never hand-maintained. Modes: `push`, `sheet`, `root` (replaces stack: auth → home, sign-out → welcome), `back`.
- **In-place interactions:** `P.action("name", (model, arg) => …)` + `data-act="name:arg"` for toggles, counters, segmented controls, checking things off. Interaction is how people judge a layout; make the important controls actually respond.
- **Model-only views → fixtures.** A tab inside a screen (Yesterday/Today/Tomorrow), a banner that appears after a toggle, an empty or overloaded state: declare each with `P.fixture("home-tomorrow", "home", { title, model: m => ({ ...m, day: "tomorrow" }) })`. Otherwise the view is invisible to harvest and its exits never reach the map.
- **Variants:** `cfg.variants` + `variants: true` on the contested screen. Make each variant *structurally* different (navigation model, hierarchy, primary affordance), and let a variant change *where* a door lives (e.g. profile entry: avatar vs greeting vs tile). Write a comment above each variant saying what bet it makes.

## Build order

1. Sketch the **route map first**: every screen as a stub with its links. Run `--check`, which flags dangling links and orphan screens.
2. Flesh out the screens the question is about. Leave the rest as stubs listing intended contents (`UI.stub(title, [items])`).
3. Add variants only for the screen whose design is contested.
4. Record the choices you made without the user: `P.decision("Profile is a push, not a sheet", "assumed")`.

## Porting an existing hand-built prototype

Map it, don't rewrite it: global state object → `model` + `P.action`; per-screen render functions → `P.state(...).render`; `?home=`-style switches → `cfg.variants` + `?variant=`; custom stub markup → `UI.stub`; link attributes → `UI.go`. Carry the old CSS over into a page `<style>`, keeping only the primitives the kit lacks. Leave the old files untouched; the new page replaces them only after review.

## Conventions worth keeping

- Follow platform idiom unless the question is about breaking it: iOS large titles, grouped lists, sheets with grabbers, action sheets for destructive confirms; web: URL-addressable pages, modals for transactions.
- Use realistic sample content (names, counts, dates) so density reads true. Keep it deterministic.
- When the product has its own docs (screen contracts, flows), mirror their names for states and groups so the harvested catalogue lines up with them.
- Auth flows: include the account-less path if the product could plausibly ship without accounts, and flag the conflict if the docs say so.

## Hand-over questions that work

- "Which home variant, or which parts of each?"
- "Is X reachable enough from here, or too hidden?"
- "Which stub do we design next?"
- "Anything here that should live somewhere else?"
