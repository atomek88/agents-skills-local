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

`new.sh gedanken` scaffolds `model.js` next to the page and loads it first. Put `init`, `step`, the candidates and the metrics there as pure functions; it runs in Node (`node -e 'const M=require("./model.js"); …'`) so you can check a hand case before any browser work. It carries its own seeded generator because `Kit.rand` doesn't exist in Node; use `Model.rand(m)` in both. The seed reaches `init` as `params.seed` (from `?p.seed`, then `P.init({ seed })`, then `Model.defaults.seed`), so a world pre-drawn inside `init` uses the page's seed too; after `init` the kit also sets `m.__seed` to the same value. Draw from `Model.rand(m)` only, never in module scope.

### Smell: plumbing that is a policy

Check that the mechanics of the model are not themselves one of the candidates. A round-robin interleave of arrivals *is* fair queueing; a worst-of rollup given a latency alarm that the other candidate lacks *is* a confound. Every candidate gets the same instrumentation, and the extremes check (one key, one process, 100% failure) is where this shows.


## Presets, keyframes, sweeps

`presets: true` on a plain **state** captures sweeps, criteria tables and Monte Carlo views once per preset; that is what makes a comparison capturable per regime. On a scenario, keyframes multiply by presets: set `keyframes: [0, 20, 40]` on long runs. Captions and the verdict are computed from the data at render (a caption that says "never" for one preset and "always" for another is a bug when hand-written); watch the edge cases of your own formatting ("never%").


- **Presets** are the regimes that matter: calm, typical, stressed, pathological. `presets: true` captures each one, and harvest lists them.
- **Keyframes** are the moments that tell the story: start, the divergence, steady state, the end.
- **Presets should set every parameter.** A preset is applied over the defaults, but writing all values makes each regime explicit and keeps the panel's active-preset highlight honest. Declare `P.param("seed", …)` if seed should be a slider.
- **Sweeps** answer "where does the winner flip?" Write a state whose render runs the model to the end for each value of a parameter, and plot one point per run (Vega-Lite point + rule at the flip). A sweep is often the single most convincing view.
- **Monte Carlo:** in a state's render, run the model for seeds 1…N (`run(params, { __seed: k })`) and plot the distribution or a scatter cloud. Report ranges, not one run.

## Sanity checks

Three checks every simulation gets before the ones specific to its question: **range** (every share, ratio or probability stays within its bounds, every tick, every candidate), **resolution** (no result is finer than the tick or the sample; a 0.0 on a 1-s tick means "below 1 s", say so), and **conservation** (nothing is created or lost between stages). A check that fails on a preset meant to show a failure asserts the policy, not the data ("late rows outside the window are logged, never silently dropped").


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
