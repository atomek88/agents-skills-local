# Router: which skill, from the request

One table; the SessionStart hook, gedanken and prototype all point here instead of restating it.

| The request sounds like | Skill | Output |
|---|---|---|
| "help me understand X", "why does Y happen", "what would it look like if…", "visualize…", "which approach", "what happens if we…", "how would this behave" — the *how* or the *why* is open | **gedanken** (explain or compare mode, chosen in the brief) | `explore/<topic>/` |
| "prototype / mock up / wireframe this", screens, endpoints, tables, stages or states are already named; "show me the app / the flow / the pipeline / the state machine" — the *what* is known, the user wants to see it | **prototype** (screens · service · pipeline · logic) | `prototype/<topic>/` |
| a finished page: "harvest it", "capture everything", "make the evidence pack", "compare the build to the prototype" | **prototype-harvest** | `<page's folder>/evidence/` |

When both fit (an abstract question that ends in a thing to click): gedanken first, harvest its shape, then prototype from `explore/<topic>/evidence/gedanken/shape.json` (`new.sh <starter> <topic> --from …`). When neither fits, say so and ask one question; don't force a comparison onto an explanation or a screen map onto a question.

State the route in one line, then proceed; the user can override.
