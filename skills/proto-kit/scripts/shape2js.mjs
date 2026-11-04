#!/usr/bin/env node
/* shape.json (written by capture.mjs from an exploration's P.shape) → proto-kit declarations for ONE page.
 *   node shape2js.mjs <shape.json> --page <screens|service|pipeline|logic> [--first] > shape.<page>.js
 *
 * Routing, so each page gets only what it uses:
 *   states    → screens page: kind screen|sheet|action (or state.page === "screens"); other pages: the rest (or state.page === page)
 *   graphs, entities, routes → non-screens pages (entities also on a first screens page); zoom levels created from drill links
 *   decisions + questions    → the --first page of the topic only (questions keep their id + level, so any page can P.answer(id, …))
 * States arrive as stubs listing their intent; re-declaring the id in the page replaces the stub in place.
 */
import { readFileSync } from "node:fs";
const args = process.argv.slice(2);
const S = JSON.parse(readFileSync(args[0], "utf8"));
const page = args.includes("--page") ? args[args.indexOf("--page") + 1] : "screens";
const first = args.includes("--first");
const screens = page === "screens";
const j = (v) => JSON.stringify(v, null, 1);
const out = [`/* GENERATED from ${args[0]} for the ${page} page by shape2js.mjs — the exploration's chosen shape. Edit the page, not this file. */`];
const item = S.anaxi;
if (item) out.push(`P.cfg.anaxi = P.cfg.anaxi || ${j(item)};`);

if (first) {
  if (S.approach) out.push(`P.decision(${j(`Approach (from exploration): ${S.approach}`)}, "made", { level: "D2" });`);
  for (const r of S.rejected || []) out.push(`P.decision(${j(`Rejected in exploration: ${r.approach}${r.why ? ` — ${r.why}` : ""}`)}, "made", { level: "D2" });`);
  for (const d of S.decisions || []) if (!/^(Approach|Rejected in) /.test(d.text)) out.push(`P.decision(${j(d.text)}, ${j(d.status || "made")}, { level: ${j(d.level || null)} });`);
  for (const q of S.questions || []) out.push(`P.question(${j(q.text)}, { level: ${j(q.level || null)}, id: ${j(q.id)} });`);
} else if ((S.questions || []).length) {
  out.push(`/* Open questions from the exploration (declared on the first page). Answer any of them here with P.answer(id, text):`);
  for (const q of S.questions) out.push(`   ${q.id} · ${q.level || "D?"} · ${q.text.replace(/\*\//g, "* /")}`);
  out.push(`*/`);
}

if (!screens) {
  const graphs = S.graphs || {};
  for (const [id, g] of Object.entries(graphs)) out.push(`P.graph(${j(id)}, ${j(g)});`);
  // zoom levels: every graph that drills or is drilled into
  const parentOf = {};
  for (const [id, g] of Object.entries(graphs)) for (const n of g.nodes || []) if (n.drill && graphs[n.drill]) parentOf[n.drill] = id;
  const zoomed = new Set([...Object.keys(parentOf), ...Object.values(parentOf)]);
  const order = Object.keys(graphs).filter((id) => zoomed.has(id)).sort((a, b) => (parentOf[a] ? 1 : 0) - (parentOf[b] ? 1 : 0));
  for (const id of order) out.push(`P.zoom(${j(id)}, { title: ${j(graphs[id].title || id)}${parentOf[id] ? `, parent: ${j(parentOf[id])}` : ""} });`);
}
if (!screens || first) for (const [name, e] of Object.entries(S.entities || {})) out.push(`P.entity(${j(name)}, ${j(e)});`);
if (!screens) for (const r of S.routes || []) out.push(`P.route(${j(r)});`);

const isScreen = (st) => (st.page ? st.page === "screens" : ["screen", "sheet", "action"].includes(st.kind || "screen"));
for (const st of (S.states || []).filter((st) => (st.page ? st.page === page : screens ? isScreen(st) : !isScreen(st)))) {
  const items = [st.notes, ...(st.items || [])].filter(Boolean);
  out.push(`P.state(${j(st.id)}, { title: ${j(st.title || st.id)}, group: ${j(st.group || "From exploration")}, kind: ${j(screens ? st.kind || "screen" : "screen")}, stub: true, notes: ${j(st.notes || "")},
  render: () => ((window.UI && /iphone|android/.test(P.cfg.frame || "iphone") ? UI.nav(${j(st.title || st.id)}) : "") + (window.UI ? UI.stub(${j(st.title || st.id)}, ${j(items)}) : Kit.stub(${j(st.title || st.id)}, ${j(items)}))) });`);
}
process.stdout.write(out.join("\n") + "\n");
