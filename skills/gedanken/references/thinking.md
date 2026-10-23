# Thinking before modelling

Gedanken earns its keep in the first ten minutes, before any code. The aim: find the framing in which the decision becomes obvious, then build only what shows it.

## Contents
- Diverge: generate framings
- Find the core tension
- Invariants, extremes, inversions
- Converge: choose the framing
- Smells

## Diverge: generate at least three framings

A framing is a claim about *what kind of problem this is*. Different framings call for different models. Generate them on purpose:

| Move | Prompt | Example: "checkout feels slow" |
|---|---|---|
| **Change the unit** | What if the unit is the day, the person, the minute, the event, the dollar? | per-request latency → per-session *abandonment* → per-step *perceived wait* |
| **Change the actor** | Who else experiences this? What does the system "see"? | the shopper, the payment provider, the mobile network |
| **Change the time scale** | Seconds, days, months? Steady state or transient? | one slow page vs a month of lower repeat purchases |
| **Name the resource** | What is scarce and being allocated? | shopper patience, not server capacity |
| **Analogy** | Which other domain solved this shape? | airport security lanes; restaurant table turnover; progressive JPEG |
| **Invert** | How would we make it *worse* on purpose? | block on every third-party call; the inverse lists what to make async |
| **Remove a piece** | What breaks if X didn't exist? | no address validation step → shows which step is actually slow |

Write each framing in one sentence plus what it would make you measure.

## Find the core tension

Most interesting problems are two goods pulling against each other: responsiveness vs calm, fairness vs throughput, freshness vs cost, flexibility vs safety. Name it explicitly. The visualization's job is usually to show **where the trade-off curve is** and **where each candidate sits on it**, not to pick a winner by assertion.

## Invariants, extremes, inversions

- **Invariants:** what must hold in every design ("every ticket answered exactly once", "projections equal a replay of the log"). They become sanity checks in the simulation and are often the strongest D3 contract later.
- **Extremes:** walk the parameters to 0, 1 and ∞. Where do candidates converge or diverge? The interesting region is usually in the middle, and showing that it's in the middle is itself an insight.
- **Hand-calculated case:** one small case you can compute on paper. The model must reproduce it.

## Converge: choose the framing

Choose the framing that:
1. makes the user's actual decision depend on something you can *show*,
2. survives the extremes (it doesn't only work in one regime),
3. needs the simplest model.

Write it into the `frame` state: the framings considered, the one chosen, and why the others were set aside. Rejected framings are evidence too.

## Smells

- **Modelling the solution you already like.** If only one candidate exists, generate the strongest alternative before simulating.
- **Precision theatre.** Three decimal places on a model with guessed inputs. Show ranges and presets instead.
- **Picture without a question.** Each view must answer a sub-question named in the visual brief. Cut the ones that don't.
- **Insight by tuning.** If the result flips when a parameter moves slightly, that sensitivity *is* the finding. Show it; don't hide it.
