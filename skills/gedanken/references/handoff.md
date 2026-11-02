# Handoff: shape.json, prototype, evidence

## The shape

End every exploration that chose an approach with one declaration:

```js
P.shape({
  approach: "One shared queue; agents pull the oldest ticket when free",
  rejected: [{ approach: "Per-agent queues", why: "2–4× wait at busy-hour presets (same seeded tickets)" }],
  graphs: ["system"],                        // structure the solution keeps
  entities: ["Ticket"],                      // data shapes discovered
  routes: true,                              // or a list of paths; P.route()s that are part of the shape
  states: [{ id: "queue-view", title: "Queue view", group: "Agent app", notes: "oldest first, pull to claim", page: "screens" }],   // screens/steps the solution needs; page routes it
  model: ["model.js"],                       // pure model file(s) in the topic folder: solution pages load them too
});
```

`capture.mjs` writes it to `prototype/<topic>/evidence/gedanken/shape.json`, along with the decisions and open questions. The prototype then starts from it:

```bash
~/.claude/skills/proto-kit/scripts/new.sh screens <topic> --from prototype/<topic>/evidence/gedanken/shape.json
```

Each page gets its own `shape.<page>.js`: screen states go to the screens page; graphs (with zoom levels), entities, routes and logic states go to the others; decisions and questions (with levels and stable ids) go to the first page. A solution page closes an exploration question with `P.answer(id, text)`, and the topic digest ticks it; a solution page that finds the shape wrong on a point sends it back with `P.reopen(id, text)`, and the digest shows the original as reopened. The shape is a loop, not a hand-off. Nothing is retyped, and the prototype's catalogue cites the exploration's rejected options.

## Evidence

Explorations are harvested like prototypes (prototype-harvest): captures, crawl, catalogue, and `anaxi.md`. One topic folder holds both `gedanken.html` and the solution pages, so a single evidence pack tells the story from problem to solution.

## Spec process

If the project uses Anaxi, link the page to its item and give questions a level: [anaxi.md](../../prototype/references/anaxi.md). Otherwise nothing more is needed; the evidence pack stands on its own.
