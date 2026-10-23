#!/usr/bin/env node
/* Parity sheet: prototype captures vs captures of the real build, side by side. Zero npm dependencies.
 *
 *   node compare.mjs <prototype-png-dir> <build-png-dir> [--out parity.html]
 *
 * Files are matched by name (capture ids). Name your build screenshots after the prototype capture ids
 * (see acceptance.md). Missing on either side is flagged — that IS the finding.
 */
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const [a, b] = process.argv.slice(2).filter((x) => !x.startsWith("--"));
if (!a || !b || !existsSync(a) || !existsSync(b)) { console.error("usage: compare.mjs <prototype-png-dir> <build-png-dir> [--out parity.html]"); process.exit(2); }
const outArg = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : join(dirname(resolve(a)), "parity.html");
const out = resolve(outArg);
const list = (d) => new Set(readdirSync(d).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)));
const A = list(a), B = list(b);
const all = [...new Set([...A, ...B])].sort();
const rel = (d, f) => relative(dirname(out), join(resolve(d), f));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const missingB = all.filter((f) => !B.has(f)), extraB = all.filter((f) => !A.has(f));
writeFileSync(out, `<!doctype html><meta charset="utf-8"><title>Parity — prototype vs build</title>
<style>body{font:14px -apple-system,system-ui,sans-serif;background:#ebe9e5;margin:0;padding:28px}h1{margin:0 0 4px}.s{color:#5d5a55;margin-bottom:20px}
.r{display:grid;grid-template-columns:200px 1fr 1fr;gap:16px;background:#fff;border-radius:12px;padding:12px;margin-bottom:12px;align-items:start}
.r img{max-width:100%;max-height:520px;border-radius:6px;display:block}.miss{background:#fdeceb;color:#d2453a;border-radius:8px;padding:30px;text-align:center;font-weight:600}
.h{font-size:11px;text-transform:uppercase;letter-spacing:.6px;color:#9a968f;margin-bottom:6px}code{font-size:12px}</style>
<h1>Parity — prototype vs build</h1><div class="s">${all.length} views · ${missingB.length} missing in build · ${extraB.length} only in build</div>
${all.map((f) => `<div class="r"><div><code>${esc(f)}</code></div>
<div><div class="h">Prototype</div>${A.has(f) ? `<img src="${esc(rel(a, f))}">` : '<div class="miss">not in prototype</div>'}</div>
<div><div class="h">Build</div>${B.has(f) ? `<img src="${esc(rel(b, f))}">` : '<div class="miss">missing in build</div>'}</div></div>`).join("")}`);
console.log(`✓ ${out} · ${missingB.length} missing in build · ${extraB.length} only in build`);
