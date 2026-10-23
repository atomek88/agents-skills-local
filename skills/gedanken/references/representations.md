# Representations: a vocabulary, not a menu

Match the representation to the **nature** of the sub-question. A real problem usually has several natures; give each its own view of the *same* model. When nothing below fits, invent a view: any canvas, SVG or library render is allowed, provided it renders from the model, is deterministic, and is registered (`P.state` / `P.scenario`, plus `P.chart` / `P.graph` for the data behind it).

| If the sub-question is about… | Show it as | Kit | Simulate as |
|---|---|---|---|
| **structure**: what connects to what | layered graph; zoom levels; overlays | `P.graph` + `P.zoom`, ELK | — |
| **containment / hierarchy** | nested graph; tree; treemap (by size) | `parent:` nodes · `Chart.tree` · `Chart.treemap` | — |
| **flow / volume** | sankey; stock-and-flow graph | `Chart.sankey` · graph with badges | discrete-time steps moving quantities |
| **queues / throughput / waiting** | queue lanes (2D canvas) + wait-time chart | `Space.canvas` + `Chart.render` | seeded arrivals + service times; candidates on the same draws |
| **time / scheduling / ordering** | timeline; swimlanes by owner; sequence diagram | `Chart.timeline` · `P.graph({type:"sequence"})` | replay events against a clock |
| **many-to-many relations** | matrix / heatmap | `Chart.matrix` | — |
| **state / lifecycle** | state graph (nested states via `parent:`); legal-move table | `P.graph` + logic module | event sequences incl. illegal ones |
| **uncertainty / risk** | distribution (histogram, quantile bands) across seeds | Vega-Lite histogram / area | Monte Carlo: same model, N seeds |
| **feedback / control / drift** | loop diagram + time series of the stocks | graph + Vega-Lite line | step forward; perturb; watch it settle or oscillate |
| **space / movement / coverage** | 2D scene; 3D only if height or depth matters | `Space.canvas` · `Space.three` | agents stepping on a grid or in continuous space |
| **algorithm / code behaviour** | source + current line + variables + call graph | `P.code` + `Trace.view` | scripted trace steps (one per meaningful line) |
| **cost / capacity trade-off** | candidates plotted on the trade-off curve (scatter) | Vega-Lite point + rule | sweep a parameter, one point per run |
| **a decision with criteria** | criteria × options matrix, with evidence links | `Chart.matrix` + table | — |

## Composition patterns

- **Overview + detail:** a graph (where) beside a chart (how much), sharing focus. Focusing a node filters the chart.
- **Small multiples:** the same chart per candidate or per preset, side by side, same scales. This is the default for comparison.
- **Before / after:** `Kit.diff` for tables, or two graph renders with the same layout and different overlays.
- **Scrubber:** a long simulation is one scenario; the panel scrubber walks time, and keyframes are captured.

## Choosing well

- Prefer positions and lengths over colour and area when comparing quantities.
- One accent colour means "look here". Everything else stays quiet.
- Label directly on the marks, not in legends, when there are four or fewer series.
- Same scales across small multiples, always. Otherwise the comparison lies.
- If a view needs a paragraph to explain, it's the wrong view, or two views fused.
