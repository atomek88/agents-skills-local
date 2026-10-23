# Handoff: shape.json, prototype, evidence, Anaxi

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

`capture.mjs` writes it to `docs/prototypes/<topic>/gedanken/shape.json`, along with the decisions and open questions. The prototype then starts from it:

```bash
~/.claude/skills/prototype/scripts/new.sh screens <topic> --from docs/prototypes/<topic>/gedanken/shape.json
```

Each page gets its own `shape.<page>.js`: screen states go to the screens page; graphs (with zoom levels), entities, routes and logic states go to the others; decisions and questions (with levels and stable ids) go to the first page. A solution page closes an exploration question with `P.answer(id, text)`, and the topic digest ticks it. Nothing is retyped, and the prototype's catalogue cites the exploration's rejected options.

## Evidence

Explorations are harvested like prototypes (prototype-harvest): captures, crawl, catalogue, and `anaxi.md`. One topic folder holds both `gedanken.html` and the solution pages, so a single evidence pack tells the story from problem to solution.

## Anaxi

If the topic maps to an Anaxi item, link it with `P.init({ anaxi: "@item-id" })` and give open questions their level (`P.question(text, { level: "D2" })`). Harvest's `anaxi.md` sorts the evidence by Anaxi core question, so the Anaxi skill can link it from the item's canvas and promote what decisions rely on. A simulation is the main way gedanken lowers an item's **Certainty** risk score (guessed → inferred), and with it the target depth.
