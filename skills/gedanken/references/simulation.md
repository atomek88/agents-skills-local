# Simulation that can be trusted

## Contents
- Shape of a simulation in the kit
- Determinism
- Candidates on identical inputs
- Presets, keyframes, sweeps
- Sanity checks
- Honesty

## Shape

A simulation is a `P.scenario` whose steps are generated, so every tick is a URL and a capture:

```js
P.param("rate", { label: "Tickets / hour", min: 6, max: 40, step: 2, value: 20 });   // URL: ?p.rate=24
P.preset("busy", { rate: 22 }, "Busy hour");
P.scenario("sim", {
  title, desc, presets: true,                    // captured once per preset
  keyframes: [0, 30, 60, 120],                   // which steps to capture (default: 6 evenly spaced past 40 steps)
  init: (params) => ({ t: 0, A: …, B: …, history: [] }),
  steps: Array.from({ length: 120 }, (_, i) => ({ label: `minute ${i + 1}`, apply: (m, params) => tick(m, params) })),
  render: (ctx) => html, after: (ctx) => { /* charts, canvas */ },
});
```

`apply(model, params, i)` receives a **deep copy** of the model and returns the next one. Keep the model plain data (no functions, no class instances). Steps are memoized, so scrubbing a long run is cheap.

## Determinism

- Randomness comes from `Kit.rand(m)` only. Its state lives in the model (`m.__seed`, seeded from `?p.seed` or `cfg.seed`), so replays are exact.
- No `Date.now()`, no `Math.random()`, no network.
- A parameter change invalidates the cache automatically.

## Candidates on identical inputs

Comparison is the point. Put all candidates in one model and feed them **the same draws**: draw once per tick, then apply to each. Different random streams per candidate turn noise into a fake difference.

```js
apply: (m, p) => { const arrival = Kit.rand(m) < p.rate / 60; const svc = …Kit.rand(m)…;
                   for (const c of [m.A, m.B]) step(c, arrival, svc); return m; }
```

**When candidates act at different moments**, a single per-tick draw isn't enough: the response to a nudge depends on *when* each candidate sends it. Use **common random numbers keyed by entity and attempt**. Pre-draw a table once and have every candidate read the same cell for the same event:

```js
init: (p) => { const g = { __seed: p.seed ?? 1 }; const U = days.map(() => wins.map(() => [0, 1, 2].map(() => Kit.rand(g))));  // U[day][win][attempt]
               return { U, A: …, B: …, C: … }; }
```

Show candidates as **small multiples**: the same view per candidate, same scales, plus one shared chart of the deciding metric over time.

## Where the model lives

Put the model in its own plain file (`prototype/<topic>/model.js`, loaded with a `<script>` tag before the page script): pure functions, no DOM. Then it can be checked in Node, reused by sweeps and Monte Carlo states, and lifted into real code if it survives. `Kit.rand` only needs an object with `__seed`, so pure code can make its own stream: `const g = { __seed: s }; const r = () => Kit.rand(g);`.

## Presets, keyframes, sweeps

- **Presets** are the regimes that matter: calm, typical, stressed, pathological. `presets: true` captures each one, and harvest lists them.
- **Keyframes** are the moments that tell the story: start, the divergence, steady state, the end.
- **Presets should set every parameter.** A preset is applied over the defaults, but writing all values makes each regime explicit and keeps the panel's active-preset highlight honest. Declare `P.param("seed", …)` if seed should be a slider.
- **Sweeps** answer "where does the winner flip?" Write a state whose render runs the model to the end for each value of a parameter, and plot one point per run (Vega-Lite point + rule at the flip). A sweep is often the single most convincing view.
- **Monte Carlo:** in a state's render, run the model for seeds 1…N (`run(params, { __seed: k })`) and plot the distribution or a scatter cloud. Report ranges, not one run.

## Sanity checks

Declare them with `P.check(name, (params) => ok | { ok, detail })`. They run for the default parameters and **every preset**; a failing check fails `capture.mjs --check`, and harvest records the results. Show them with `Kit.checks()`: a `checks` state, plus a one-line status on the main simulation. Typical checks:
- **Invariants** from framing (conservation: arrived = served + waiting).
- **Known results**, where theory exists (Little's law L = λW; utilisation ρ = λ/μ < 1 for a stable queue).
- **Extremes:** at very low load the candidates should converge; at overload both should fail.
- **Hand case:** one tiny input computed by hand.

## Honesty

- **Compute captions from the data.** Any sentence that interprets a result ("A ties C", "budget stops binding at 4") must be generated from the model's numbers. A `presets: true` view is captured once per preset, and a hand-written claim that's true for one preset is false evidence for another.

- Write the simplifications on the canvas ("service times skewed, no breaks, no priority lanes") and as `P.decision(text, "assumed")`.
- Report ranges across presets and seeds, not single numbers.
- If the verdict depends on an assumption, say which one. That is the open question to hand over (`P.question(text, { level })`).
