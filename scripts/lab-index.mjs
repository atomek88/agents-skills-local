#!/usr/bin/env node
/* One page to review every experiment run against its prompt.
 *   node scripts/lab-index.mjs [<lab dir>] [<experiments dir>]      (defaults: ~/Professional/mindseye-lab, ./experiments)
 * Writes <lab>/index.html: per run, the prompt, the agent's verdict (shape.json), the rubric score, and links to the page,
 * the contact sheet, the catalogue, the digest and the experiment record. Everything is file:// so it opens by double-click.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync, statSync } from "node:fs";
import { join, resolve, basename } from "node:path";
import { homedir } from "node:os";
import { pathToFileURL } from "node:url";

const lab = resolve(process.argv[2] || join(homedir(), "Professional", "mindseye-lab"));
const exp = resolve(process.argv[3] || join(process.cwd(), "experiments"));
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const url = (p) => pathToFileURL(p).href;
const records = existsSync(exp) ? readdirSync(exp).filter((f) => f.endsWith(".md")) : [];

const runs = readdirSync(lab, { withFileTypes: true }).filter((d) => d.isDirectory() && (existsSync(join(lab, d.name, "prototype")) || existsSync(join(lab, d.name, "explore")))).map((d) => {
  const dir = join(lab, d.name);
  const roots = ["prototype", "explore"].filter((r) => existsSync(join(dir, r)));
  const topics = roots.flatMap((r) => readdirSync(join(dir, r), { withFileTypes: true }).filter((t) => t.isDirectory()).map((t) => ({ root: r, name: t.name })));
  const pages = topics.flatMap((t) => readdirSync(join(dir, t.root, t.name)).filter((f) => f.endsWith(".html")).map((f) => ({ topic: t.name, file: f, path: join(dir, t.root, t.name, f) })));
  const packs = topics.flatMap((t) => { const p = [join(dir, t.root, t.name, "evidence"), join(dir, "docs", "prototypes", t.name)].find(existsSync); return p ? readdirSync(p, { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => ({ topic: t.name, page: x.name, dir: join(p, x.name) })) : []; });
  const rec = records.find((f) => f.includes(d.name));
  const md = rec ? readFileSync(join(exp, rec), "utf8") : "";
  const prompt = (md.match(/## Prompt\s+> ([\s\S]*?)\n\n/) || [])[1]?.replace(/\n> ?/g, " ") || "";
  const score = (md.match(/RUBRIC [GP]1–[GP]10\) — (\d+ \/ 20)/) || [])[1] || "";
  const strongest = (md.match(/\*\*Strongest:\*\* ([^\n]+)/) || [])[1] || "", weakest = (md.match(/\*\*Weakest:\*\* ([^\n]+)/) || [])[1] || "";
  const shapes = packs.map((p) => join(p.dir, "shape.json")).filter(existsSync).map((f) => JSON.parse(readFileSync(f, "utf8")));
  const manifests = packs.map((p) => join(p.dir, "manifest.json")).filter(existsSync).map((f) => JSON.parse(readFileSync(f, "utf8")));
  const M = manifests[0];
  const verdict = shapes[0]?.approach || (M?.decisions || []).filter((x) => x.status === "made").map((x) => x.text).join(" · ") || "";
  const when = pages.length ? statSync(pages[0].path).mtime.toISOString().slice(0, 10) : "";
  return { name: d.name, dir, pages, packs, rec, prompt, score, strongest, weakest, verdict, M, when,
    rejected: shapes[0]?.rejected || [], questions: (M?.questions || []).map((q) => q.text) };
});

const card = (r) => `<section>
<h2>${esc(r.name)} <small>${esc(r.M?.lens || "")} · ${esc(r.when)}${r.score ? ` · <b>${esc(r.score)}</b>` : ""}</small></h2>
${r.prompt ? `<blockquote>${esc(r.prompt)}</blockquote>` : ""}
<div class="links">${r.pages.map((p) => `<a class="btn" href="${url(p.path)}">open ${esc(p.file)}</a>`).join("")}
${r.packs.map((p) => `<a href="${url(join(p.dir, "contact.html"))}">all captures (${esc(p.page)})</a> <a href="${url(join(p.dir, "catalogue.md"))}">catalogue</a> <a href="${url(join(p.dir, "anaxi.md"))}">digest</a>`).join(" · ")}
${r.rec ? ` · <a href="${url(join(exp, r.rec))}">experiment record</a>` : ""}</div>
${r.verdict ? `<p><b>Verdict:</b> ${esc(r.verdict)}</p>` : ""}
${r.rejected.length ? `<p><b>Rejected:</b> ${r.rejected.map((x) => esc(x.approach) + (x.why ? ` <i>(${esc(x.why)})</i>` : "")).join(" · ")}</p>` : ""}
${r.questions.length ? `<details><summary>${r.questions.length} open question(s)</summary><ul>${r.questions.map((q) => `<li>${esc(q)}</li>`).join("")}</ul></details>` : ""}
${r.strongest ? `<p class="rev"><b>Reviewer, strongest:</b> ${esc(r.strongest)}<br><b>weakest:</b> ${esc(r.weakest)}</p>` : ""}
${r.M ? `<p class="meta">${r.M.states.length} states · ${r.M.scenarios.length} scenarios · ${(r.M.checks || []).filter((c) => c.ok).length}/${(r.M.checks || []).length} checks · ${r.M.decisions.length} decisions · ${r.M.captures.length} captures</p>` : ""}
</section>`;

writeFileSync(join(lab, "index.html"), `<!doctype html><meta charset="utf-8"><title>mindseye lab — runs</title>
<style>body{font:15px/1.45 -apple-system,system-ui,sans-serif;max-width:980px;margin:0 auto;padding:28px 20px;color:#1c1b19;background:#f6f5f2}
h1{margin:0 0 4px}h1+p{color:#6b6761;margin-top:0}section{background:#fff;border-radius:14px;padding:18px 22px;margin:18px 0;box-shadow:0 1px 2px rgba(0,0,0,.06)}
h2{margin:0 0 8px;font-size:19px}h2 small{font-weight:400;color:#6b6761;font-size:13px;margin-left:8px}blockquote{margin:8px 0;padding:8px 14px;border-left:3px solid #d9d5ce;color:#3d3a35}
.links{margin:10px 0;font-size:14px}.links a{color:#2b5bd7}.btn{display:inline-block;background:#1c1b19;color:#fff!important;padding:6px 12px;border-radius:8px;text-decoration:none;margin:0 8px 6px 0}
.rev{background:#f6f5f2;border-radius:8px;padding:8px 12px;font-size:14px}.meta{color:#8a867f;font-size:12.5px;margin:6px 0 0}details{font-size:14px}summary{cursor:pointer;color:#2b5bd7}</style>
<h1>mindseye lab</h1><p>${runs.length} runs · each card: the prompt the agent got, what it concluded, what the reviewer said. Open the page, then the captures, then the record.</p>
${runs.map(card).join("\n")}`);
console.log(`✓ ${runs.length} runs → ${join(lab, "index.html")}`);
