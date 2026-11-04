# Layers: zoom levels and overlays

Systems are understood by moving between altitudes and by looking at the same structure through different concerns. Flat diagrams hide both.

## Zoom levels (encapsulation)

Typical ladder (C4-like), using only the levels the question needs:

| Level | Shows | Typical nodes |
|---|---|---|
| Context | the system and who/what it talks to | actors, the system, externals |
| Containers | deployable/runnable parts | apps, services, stores, queues |
| Components | parts inside one container | modules, policies, adapters |
| Code | the behaviour of one component | functions (call graph) → `Trace.view` |

Each level is its own `P.graph`. Link them so harvest gets a tree:

```js
P.graph("system", { nodes: [{ id: "router", label: "Router", kind: "service", drill: "router" }, …], edges: […] });
P.graph("router", { nodes: […], edges: […] });
P.zoom("system", { title: "Support system" });
P.zoom("router", { title: "Router", parent: "system" });   // breadcrumb + ⊕ on the parent's node
```

`P.zoom` creates a state per level (`#/zoom-<graph>`). Nodes with `drill:` show ⊕ and open the deeper level. The crawl clicks them and harvest renders the tree under **Layers**.

**Nesting inside one diagram:** give child nodes `parent: "<id>"`. ELK draws the parent as a container. Use this when the boundary itself matters (a process, a trust zone, a team); use drill-down when the inside is a different level of detail.

## Overlays (concerns on the same structure)

An overlay recolours and annotates one graph without moving anything, so it answers "where is X?" at a glance:

```js
P.graph("system", { …, overlays: {
  load:      { label: "Load", legend: "peak minute", nodes: { queue: { badge: "waits here", tint: "#f8d7c4" } }, edges: { "queue>agents": { label: "bottleneck", color: "var(--pk-bad)", width: 3 } } },
  ownership: { label: "Ownership", boundaries: [{ label: "SUPPORT TEAM", nodes: ["queue", "agents"] }] },
  failure:   { label: "Failure", dimOthers: true, nodes: { db: { badge: "SPOF", badgeColor: "var(--pk-bad)" } } },
} });
```

Each overlay becomes its own state (`#/zoom-system~load`) and capture. Common overlays: **data** (what crosses each edge), **ownership** (teams), **trust boundary**, **failure** (blast radius, SPOFs), **latency/cost** (edge labels), **change** (what this proposal touches; `dimOthers: true`).

Overlay values can come from the simulation (bottleneck, utilisation) so structure and behaviour meet on one picture. That's often the clearest single image an exploration produces.

## Size

A chain of more than ~5 ranks: `direction: "TB"`, or split it into zoom levels. ELK reserves an edge-label lane per layer, so a labelled LR graph of 8 nodes captures at 5,000–8,000 px wide; TB of the same graph is ~3,500 px tall, which still reads. Fewer labels on edges helps more than either.
