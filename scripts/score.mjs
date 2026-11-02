#!/usr/bin/env node
/* Measured half of docs/RUBRIC.md: facts from one page's evidence pack (manifest.json + crawl.json + the page source).
 *   node scripts/score.mjs prototype/<topic>/evidence/<page> [--json]
 * Prints a markdown table; --json prints the object instead. Judged criteria (G1–G10 / P1–P10) are a reviewer's job.
 */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = resolve(process.argv[2] || ".");
const json = process.argv.includes("--json");
const mf = join(dir, "manifest.json");
if (!existsSync(mf)) { console.error(`no manifest.json in ${dir}`); process.exit(2); }
const M = JSON.parse(readFileSync(mf, "utf8"));
const C = existsSync(join(dir, "crawl.json")) ? JSON.parse(readFileSync(join(dir, "crawl.json"), "utf8")) : null;
const n = (x) => (Array.isArray(x) ? x.length : x ? Object.keys(x).length : 0);
const list = (x) => (Array.isArray(x) ? x : x ? Object.entries(x).map(([id, v]) => ({ id, ...v })) : []);

/* page source: manifest.source if it still exists, else sibling of the pack */
const here = dirname(fileURLToPath(import.meta.url));
const src = [M.source, M.source && resolve(dir, M.source)].filter(Boolean).find((p) => existsSync(p));
const page = src ? readFileSync(src, "utf8") : "";

/* template residue: lines of the starter template that survive verbatim in the page (ignoring kit/vendor boilerplate) */
const tplDir = join(here, "..", "skills", "proto-kit", "assets", "templates");
const tplFile = join(tplDir, `${M.lens}.html`);
let residue = null;
if (page && existsSync(tplFile)) {
  const norm = (s) => s.split("\n").map((l) => l.trim()).filter((l) => l.length > 30 && !/^<(script|link|!--|\/?html|\/?head|\/?body|meta)/.test(l));
  const tpl = new Set(norm(readFileSync(tplFile, "utf8")));
  const kept = norm(page).filter((l) => tpl.has(l));
  const tplIds = [...readFileSync(tplFile, "utf8").matchAll(/P\.(?:state|scenario|graph|chart)\("([^"]+)"/g)].map((m) => m[1]);
  const pageIds = new Set([...(M.states || []).map((s) => s.id), ...(M.scenarios || []).map((s) => s.id), ...Object.keys(M.graphs || {}), ...list(M.charts).map((c) => c.id)]);
  residue = { linesKept: kept.length, templateLines: tpl.size, idsShared: tplIds.filter((id) => pageIds.has(id)) };
}

/* API surface used */
const api = page ? [...new Set([...page.matchAll(/\b(P|Kit|UI|Graph|Chart|Trace|Space)\.([a-zA-Z]+)\(/g)].map((m) => `${m[1]}.${m[2]}`))].sort() : [];

const checks = (M.checks || []).filter((c) => !c.preset);
const S = {
  page: `${M.title} · ${M.lens}`,
  states: n(M.states), stubs: (M.states || []).filter((s) => s.stub).length, scenarios: n(M.scenarios), scenarioSteps: (M.scenarios || []).reduce((a, s) => a + n(s.steps), 0),
  visuals: { graphs: n(M.graphs), charts: n(M.charts), zooms: n(M.zooms), codes: n(M.codes) },
  params: n(M.params), presets: n(M.presets),
  checks: { total: checks.length, failing: checks.filter((c) => !c.ok).length },
  decisions: { made: (M.decisions || []).filter((d) => d.status === "made").length, assumed: (M.decisions || []).filter((d) => d.status !== "made").length },
  questions: { total: n(M.questions), withLevel: (M.questions || []).filter((q) => q.level).length, answered: (M.questions || []).filter((q) => q.answered).length },
  captures: n(M.captures), errors: n(M.errors),
  crawl: C ? { reached: Array.isArray(C.reached) ? C.reached.length : C.reached, states: n(M.states), clicks: C.clicks, problems: n(C.problems) } : null,
  shape: M.shape ? Object.keys(M.shape).filter((k) => n(M.shape[k]) || typeof M.shape[k] === "string").join(", ") : null,
  residue, api,
};
if (json) { console.log(JSON.stringify(S, null, 2)); process.exit(0); }
const row = (k, v) => `| ${k} | ${v} |`;
console.log([`### Measured · ${S.page}`, "", "| Measure | Value |", "|---|---|",
  row("states / stubs", `${S.states} / ${S.stubs}`), row("scenarios / steps", `${S.scenarios} / ${S.scenarioSteps}`),
  row("visuals", `${S.visuals.graphs} graphs · ${S.visuals.charts} charts · ${S.visuals.zooms} zoom levels · ${S.visuals.codes} code`),
  row("params / presets", `${S.params} / ${S.presets}`), row("checks", `${S.checks.total} (${S.checks.failing} failing)`),
  row("decisions made / assumed", `${S.decisions.made} / ${S.decisions.assumed}`), row("questions (with level, answered)", `${S.questions.total} (${S.questions.withLevel}, ${S.questions.answered})`),
  row("captures / errors", `${S.captures} / ${S.errors}`),
  row("crawl", S.crawl ? `${S.crawl.reached}/${S.crawl.states} states reached · ${S.crawl.clicks} clicks · ${S.crawl.problems} problems` : "n/a"),
  row("shape slots filled", S.shape || "none"),
  row("template residue", residue ? `${residue.linesKept} of ${residue.templateLines} template lines kept · ids shared: ${residue.idsShared.join(", ") || "none"}` : "n/a (page source not found)"),
  row("API used", api.length ? `${api.length}: ${api.join(" ")}` : "n/a")].join("\n"));
