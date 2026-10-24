#!/usr/bin/env node
/* Measured diff between two evidence packs of the same prompt (round 1 vs round 2, or skill version A vs B).
 *   node scripts/score-diff.mjs <packDirA> <packDirB>
 * Prints a markdown table of every score.mjs measure with A → B, and the API calls that appeared or disappeared.
 */
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const [a, b] = process.argv.slice(2);
if (!a || !b) { console.error("usage: score-diff.mjs <packDirA> <packDirB>"); process.exit(2); }
const load = (d) => JSON.parse(execFileSync("node", [join(here, "score.mjs"), d, "--json"], { encoding: "utf8" }));
const A = load(a), B = load(b);
const flat = (S) => ({
  states: S.states, stubs: S.stubs, scenarios: S.scenarios, "scenario steps": S.scenarioSteps,
  graphs: S.visuals.graphs, charts: S.visuals.charts, "zoom levels": S.visuals.zooms, params: S.params, presets: S.presets,
  checks: S.checks.total, "checks failing": S.checks.failing, "decisions made": S.decisions.made, "decisions assumed": S.decisions.assumed,
  questions: S.questions.total, captures: S.captures, errors: S.errors,
  "states reached": S.crawl ? `${S.crawl.reached}/${S.crawl.states}` : "n/a", "crawl problems": S.crawl ? S.crawl.problems : "n/a",
  "template lines kept": S.residue ? S.residue.linesKept : "n/a", "API calls used": S.api.length,
});
const fa = flat(A), fb = flat(B);
console.log(`| Measure | ${A.page} | ${B.page} |\n|---|---|---|`);
for (const k of Object.keys(fa)) console.log(`| ${k} | ${fa[k]} | ${fb[k]}${fa[k] !== fb[k] ? " ◂" : ""} |`);
const gone = A.api.filter((x) => !B.api.includes(x)), came = B.api.filter((x) => !A.api.includes(x));
if (gone.length || came.length) console.log("", `API: ${came.length ? `+ ${came.join(" ")}` : ""} ${gone.length ? `− ${gone.join(" ")}` : ""}`.trim());
