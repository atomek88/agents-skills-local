# Lens: logic (state models)

## Calls a logic page uses

`P.init({ lens:"logic" })` · `P.model(pureModule)` and `P.modelFor(state)` · `P.state(id, { render(m) })` for free play with `data-act` buttons · `P.scenario(id, { steps:[{ label, act, expect }] })` for guided walkthroughs · `P.graph("states", …)` for the state graph with `focus` per step · `P.code(id, { file, lang, source })` + `Trace.view(codeId, { graph })` · `P.check` · `P.decision`, `P.question`.

**Answers:** does this state machine / reducer / rule set handle the cases that look fine on paper but feel wrong in use? Built for non-developers to drive: labels in domain language, not code.

## Shape

- **The logic is a pure module** in its own `<script>` block (`const Logic = (() => { … })()`): no DOM, no `document`, no `P`. Pick the shape that fits: a reducer `(state, action) => state`, an explicit state machine (when "which actions are legal now" is part of the question), or pure functions over a data type. **This module is the part worth keeping.** It lifts into the real codebase once validated.
- Set `P.model = Logic.initial()` *after* the module is defined.
- **`play` state:** free play. One button per action (`data-act="do:<action>"`), always visible. Illegal actions stay clickable and are *refused visibly*, not hidden. The current state is rendered as labelled fields, with what changed highlighted. Draw the machine with `P.graph` + `Graph.render(..., { focus: [current] })`.
- **Scenarios:** guided walkthroughs, one per awkward case: happy path, the tricky edge case, an attempt at something illegal. `steps: walk([...actions])` where each step applies `Logic.reduce`. Starting a scenario always replays from a known initial state.

## Rules

- Domain language everywhere the user looks ("Finish", not `FINISH_TASK`).
- The page is a thin shell over the module. If the module references the DOM, it's no longer liftable.
- Don't wire it to storage, don't generalise, don't add tests.

## Hand-over questions that work

- "Should this be possible?"
- "What did you expect to happen at step N?"
- "Which case is missing?"
