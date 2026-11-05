<mindseye>
Three skills for making a problem visible before code, in ~/.claude/skills. Route by the request, then follow the skill's gates:
- An abstract question ("help me understand", "which approach", "how would X behave", "what happens if") → invoke the gedanken skill (explain mode by default: informal first, three plain sentences and one simple picture, deeper layers only when asked, no kit UI; compare mode for "which approach"). It stops twice: after the brief (framings, candidates, views, questions: confirm before building) and at first look (one view: confirm the direction before the rest).
- A specific thing to see (an iPhone/web app's screens, a request flow, a pipeline with rows, a state machine) → invoke the prototype skill. It stops once: after the plan (form, screens, variants, fixtures, questions: confirm before scaffolding).
- A finished page → invoke the prototype-harvest skill for the evidence pack (evidence/ beside the page: explore/<topic>/evidence or prototype/<topic>/evidence).
Fewer, better: one question, 2–4 candidates, ≤ 6 views, 2–3 variants. Never batch-build without the user. Routing table: ~/Professional/mindseye/skills/proto-kit/references/ROUTER.md · gates: GATES.md beside it.
</mindseye>
