#!/usr/bin/env node
/* Capture + verify a proto-kit prototype in ONE headless Chrome session (DevTools protocol). Zero npm deps (Node ≥ 22).
 *
 *   node capture.mjs <page.html> [--out <dir>] [--only id1,id2] [--check] [--no-crawl] [--force] [--scale 2] [--timeout <min>] [--view-timeout <s>] [--crawl-timeout <s>]
 *   Every run appends an entry to PROCESS.md beside the page and rewrites SUMMARY.md there (from P.summary / P.explain / decisions / questions).
 *
 *   1. dump    — renders every view off-screen, reads the manifest (render errors included)
 *   2. check   — dangling links, unknown hops (render errors), unreachable screens
 *   3. crawl   — clicks every link/button on every reachable view like a user would and verifies it lands where
 *                the manifest says (push/sheet/root/back semantics); steps every scenario with Next. Writes crawl.json.
 *   4. capture — switches views in place (no reloads) and screenshots exactly the rendered frame/canvas.
 *   --check stops after step 3 (still writes crawl.json). Default --out: evidence/<page>/ beside the page (explore/<topic>/ or prototype/<topic>/).
 *   Break glass: --timeout raises the whole-run watchdog (default 10 min); a view that does not render within
 *   --view-timeout seconds (default 30) is marked failed and the run continues. Phase timings are printed at the end.
 *   Writes <out>/manifest.json, crawl.json, png/<capture-id>.png, contact.html. Exit 1 on any problem.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const page = args.find((a) => a.endsWith(".html"));
if (!page || !existsSync(page)) { console.error("usage: capture.mjs <page.html> [--out dir] [--only id1,id2] [--check] [--no-crawl] [--force]"); process.exit(2); }
const pagePath = resolve(page);
const t0 = Date.now();

/* ---------------- chrome + CDP ---------------- */
function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const p of ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"]) if (existsSync(p)) return p;
  const cache = join(process.env.HOME || "", "Library/Caches/ms-playwright");
  if (existsSync(cache)) for (const d of readdirSync(cache).filter((d) => d.startsWith("chromium")).sort().reverse())
    for (const sub of ["chrome-mac/Chromium.app/Contents/MacOS/Chromium", "chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium", "chrome-linux/chrome"]) { const p = join(cache, d, sub); if (existsSync(p)) return p; }
  console.error("No Chrome found. Set CHROME_PATH."); process.exit(2);
}
const freePort = () => new Promise((res) => { const s = createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => res(p)); }); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const port = await freePort();
const profile = mkdtempSync(join(tmpdir(), "pk-chrome-"));
// software WebGL only when the page uses three.js — it slows every screenshot otherwise
const gpuFlags = readFileSync(pagePath, "utf8").includes("three.min.js") ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : ["--disable-gpu"];
const chromeArgs = ["--headless=new", ...gpuFlags, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars",
  "--allow-file-access-from-files", "--disable-ipc-flooding-protection", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"];
let chrome = spawn(findChrome(), chromeArgs, { detached: true, stdio: "ignore" });
const shutdown = () => { try { process.kill(-chrome.pid, "SIGKILL"); } catch {} rmSync(profile, { recursive: true, force: true }); };
process.on("exit", shutdown);
process.on("SIGINT", () => process.exit(130));
const minutes = +opt("--timeout", 10), viewTimeout = +opt("--view-timeout", 30) * 1000, crawlTimeout = +opt("--crawl-timeout", Math.max(viewTimeout / 250, 120)) * 1000;
const watchdog = setTimeout(() => { console.error(`✕ timed out after ${minutes} min (raise with --timeout <min>; a loaded machine can be 10× slower than an idle one)`); process.exit(1); }, minutes * 60000);
const phase = { t: Date.now(), out: [] }, lap = (name) => { phase.out.push(`${name} ${((Date.now() - phase.t) / 1000).toFixed(1)}s`); phase.t = Date.now(); };
const withDeadline = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`${what} did not settle in ${ms / 1000}s`)), ms))]);

let target;
const waitTarget = async () => { for (let i = 0; i < 100 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page"); } catch {} if (!target) await sleep(100); } };
await waitTarget();
if (!target) {
  // Chrome occasionally fails to come up right after another instance exited: one relaunch before giving up
  try { process.kill(-chrome.pid, "SIGKILL"); } catch {}
  await sleep(1500);
  chrome = spawn(findChrome(), chromeArgs, { detached: true, stdio: "ignore" });
  await waitTarget();
}
if (!target) { console.error("✕ Chrome did not start (twice)"); process.exit(1); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let seq = 0;
const pending = new Map(), waiters = [], exceptions = [], consoleLog = [];
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) { const { res, rej } = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(msg.error.message)) : res(msg.result); }
  else if (msg.method) {
    if (msg.method === "Runtime.exceptionThrown") exceptions.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
    if (msg.method === "Runtime.consoleAPICalled" && (msg.params.type === "error" || msg.params.type === "warning")) consoleLog.push(`${msg.params.type}: ${msg.params.args.map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 300)}`);
    for (const w of waiters.filter((w) => w.method === msg.method)) { waiters.splice(waiters.indexOf(w), 1); w.res(msg.params); }
  }
};
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const once = (method) => new Promise((res) => waiters.push({ method, res }));
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const viewport = (width, height, scale = 1) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false });
const open = async (params) => {
  const loaded = once("Page.loadEventFired");
  await send("Page.navigate", { url: `${pathToFileURL(pagePath).href}?${new URLSearchParams(params)}` });
  await loaded;
  await evaluate("new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))");
};
await send("Page.enable");
await send("Runtime.enable");

/* ---------------- 1. manifest ---------------- */
await viewport(1440, 900);
await open({ dump: "manifest" });
const manifest = JSON.parse(await evaluate(`document.getElementById("pk-manifest")?.textContent || "null"`));
if (!manifest) {
  console.error("✕ No manifest — is this a proto-kit page (kit.js loaded, P.start() called)? The page's own errors:");
  for (const e of [...exceptions, ...consoleLog].slice(0, 12)) console.error(`  ${e.split("\n").slice(0, 3).join("\n    ")}`);
  if (!exceptions.length && !consoleLog.length) console.error("  (none thrown; check that kit.js is loaded before the page script and that P.start() runs)");
  process.exit(1);
}
lap("dump");

/* ---------------- 2. static checks ---------------- */
const problems = [...manifest.errors.map((e) => `render error · ${e.where}: ${e.message}`), ...exceptions.map((e) => `exception · ${e.split("\n")[0]}`)];
const ids = new Set(manifest.states.map((s) => s.id));
for (const s of manifest.states) for (const e of s.exits) if (e.to && !ids.has(e.to)) problems.push(`dangling link · ${s.id} → "${e.to}" (${e.label})`);
for (const c of manifest.checks || []) if (!c.ok) problems.push(`model check failed${c.preset ? ` @${c.preset}` : ""} · ${c.name}${c.detail ? ` — ${c.detail}` : ""}`);
if ((manifest.checks || []).length) console.log(`checks: ${manifest.checks.filter((c) => c.ok).length}/${manifest.checks.length} pass (across presets)`);
const stubs = manifest.states.filter((s) => s.stub).length;
// fewer, better: the scope the skills ask for; a warning, not a failure
const views = manifest.states.filter((s) => !s.of && !s.overlay).length;
if (manifest.lens === "gedanken" && views > 6) console.log(`note: ${views} views; gedanken asks for at most 6 (4 in explain mode). Fewer, better.`);
if (manifest.captures.length > 40) console.log(`note: ${manifest.captures.length} captures; above 40 the pack stops being something a reader clicks through. Set keyframes, drop presets on views that don't change with them.`);
console.log(`${manifest.title} · ${manifest.lens} · ${manifest.states.length} states (${stubs} stubs) · ${manifest.scenarios.length} scenarios · ${Object.keys(manifest.graphs || {}).length} visuals · ${manifest.captures.length} captures`);

/* ---------------- 3. crawl: click everything, verify where it lands ---------------- */
let crawl = null;
if (!flag("--no-crawl")) {
  exceptions.length = 0;
  await viewport(1440, 900);
  await open({});
  try { crawl = await withDeadline(evaluate(`(${crawlInPage.toString()})()`), crawlTimeout, "crawl"); }
  catch (e) { console.error(`✕ ${e.message} — raise it with --crawl-timeout <s> (heavy per-step renders, many scenario steps), or the page may await a promise that never settles (P.idle); --no-crawl captures anyway`); process.exit(1); }
  for (const p of crawl.problems) problems.push(`crawl · ${p}`);
  for (const e of exceptions) problems.push(`crawl exception · ${e.split("\n")[0]}`);
  // fixtures (s.of) and overlays are views of a state, not doors; a P.edge target is a declared entry from outside the app
  const declared = new Set((manifest.edges || []).map((e) => e.to));
  const walkable = manifest.states.filter((s) => !s.of && !s.overlay);
  const unreached = walkable.filter((s) => !crawl.reached.includes(s.id) && !declared.has(s.id)).map((s) => s.id);
  const viaEdge = walkable.filter((s) => !crawl.reached.includes(s.id) && declared.has(s.id)).map((s) => s.id);
  const reachedWalkable = walkable.filter((s) => crawl.reached.includes(s.id)).length;
  crawl.walkable = walkable.length; crawl.reachedWalkable = reachedWalkable; crawl.unreached = unreached; crawl.declared = viaEdge;
  console.log(`crawl: ${crawl.clicks} clicks over ${crawl.views} views · ${reachedWalkable}/${walkable.length} states reached by clicking · ${crawl.steps} scenario steps walked${crawl.capped ? " (capped)" : ""}`);
  if (viaEdge.length) console.log(`note: entered from outside the app (declared with P.edge): ${viaEdge.join(", ")}`);
  if (unreached.length) console.log(`⚠ ${unreached.length} state(s) never reached by clicking: ${unreached.join(", ")}\n  a user can't get there. Add a door (data-go / data-pk-hash) from a state the crawl reaches, or declare the outside entry with P.edge(from, "${unreached[0]}").`);
  lap("crawl");
}
if (problems.length) { console.error(problems.map((p) => `✕ ${p}`).join("\n")); if (!flag("--force")) { writeProcess("failed", {}); process.exit(1); } }
const reachNote = crawl ? ` · ${crawl.reachedWalkable}/${crawl.walkable} states reachable${crawl.unreached.length ? ` (${crawl.unreached.length} URL-only)` : ""}` : "";
if (flag("--check")) {
  writeProcess("check", {});
  const out = resolve(opt("--out", defaultOut())); mkdirSync(out, { recursive: true });
  if (crawl) writeFileSync(join(out, "crawl.json"), JSON.stringify(crawl, null, 2));
  console.log(`✓ manifest ok${crawl ? " · navigation verified" : ""}${reachNote} (${phase.out.join(" · ")})`); process.exit(0);
}

/* ---------------- PROCESS.md and SUMMARY.md beside the page: the record the author would otherwise write by hand ---------------- */
function writeProcess(phase, extra) {
  const dir = dirname(pagePath), M = manifest;
  const lines = [`### ${new Date().toISOString().slice(0, 16).replace("T", " ")} · ${basename(pagePath)} · ${phase}`, "",
    `- ${M.lens}${M.frame ? ` · ${M.frame}` : ""}${M.panel ? ` · panel ${M.panel}` : ""} · question: ${M.question || "(none)"}`,
    `- ${M.states.length} states (${stubs} stubs, ${M.states.filter((s) => s.of).length} fixtures) · ${M.scenarios.length} scenarios${M.scenarios.some((s) => s.flow) ? " (flows)" : ""} · ${Object.keys(M.graphs || {}).length} graphs · ${Object.keys(M.charts || {}).length} charts · ${Object.keys(M.params || {}).length} params / ${Object.keys(M.presets || {}).length} presets`,
    `- checks: ${(M.checks || []).filter((c) => c.ok).length}/${(M.checks || []).length}${(M.checks || []).filter((c) => !c.ok).length ? ` failing: ${(M.checks || []).filter((c) => !c.ok).map((c) => c.name).join("; ")}` : ""}`,
    crawl ? `- crawl: ${crawl.clicks} clicks · ${crawl.reachedWalkable}/${crawl.walkable} states reachable${crawl.unreached.length ? ` · unreached: ${crawl.unreached.join(", ")}` : ""}${crawl.problems.length ? ` · ${crawl.problems.length} problems` : ""}` : "- crawl: skipped",
    problems.length ? `- problems: ${problems.slice(0, 5).join(" · ")}` : "- no render errors",
    extra.captures != null ? `- captures: ${extra.captures}${extra.failed ? `, ${extra.failed} failed` : ""}${extra.clipped ? `, ${extra.clipped} clipped` : ""}` : "",
    `- decisions: ${M.decisions.filter((d) => d.status === "made").length} made, ${M.decisions.filter((d) => d.status !== "made").length} assumed · questions: ${M.questions.length}${M.stimuli && M.stimuli.length ? ` · stimuli: ${M.stimuli.length}` : ""}`, ""].filter((l) => l !== "");
  const pf = join(dir, "PROCESS.md");
  const head = existsSync(pf) ? "" : `# PROCESS — ${M.title}\n\nAppended by capture.mjs on every run (newest last). The thinking (framings, brief, what changed and why) goes above this line, by hand.\n\n---\n\n`;
  writeFileSync(pf, (existsSync(pf) ? readFileSync(pf, "utf8") : head) + lines.join("\n") + "\n");
  const S = [`# ${M.title} — summary`, ""];
  if (M.summary) { S.push(M.summary.text, ""); if (M.summary.lines.length) S.push(...M.summary.lines.map((l) => `- ${l}`), ""); } else S.push("_No P.summary declared; the page should open with the answer in one paragraph._", "");
  if (M.explain && M.explain.claims.length) S.push("## Claims", "", ...M.explain.claims.map((c) => `- **${c.status || "established"}** · ${c.text}${c.view ? ` _(view: ${c.view})_` : ""}`), "");
  if (M.shape && M.shape.approach) S.push("## Chosen approach", "", M.shape.approach, "");
  if (M.decisions.length) S.push("## Decisions", "", ...M.decisions.map((d) => `- ${d.status === "made" ? "" : "assumed: "}${d.text}`), "");
  if (M.questions.length) S.push("## Open questions", "", ...M.questions.map((q) => `- ${q.text}`), "");
  writeFileSync(join(dir, "SUMMARY.md"), S.join("\n"));
}

/* ---------------- 4. capture: one session, views switched in place ---------------- */
function defaultOut() {
  // evidence sits beside the page it came from: prototype/<topic>/evidence/<page>/ (the page is throwaway, evidence/ stays)
  return join(dirname(pagePath), "evidence", basename(pagePath, ".html"));
}
const out = resolve(opt("--out", defaultOut()));
mkdirSync(join(out, "png"), { recursive: true });
const onlyList = opt("--only", "").split(",").map((x) => x.trim()).filter(Boolean);
// --only a,b  → exact id or substring · --only =a,=b → exact ids only
const caps = manifest.captures.filter((c) => !onlyList.length || onlyList.some((o) => (o.startsWith("=") ? c.id === o.slice(1) : c.id === o || c.id.includes(o))));
if (onlyList.length && !caps.length) { console.error(`✕ --only matched no capture ids. Known: ${manifest.captures.map((c) => c.id).join(", ")}`); process.exit(1); }

const scale = +opt("--scale", 0);
let loadedFor = null;
const failed = [], clippedWarn = [];
for (const [i, c] of caps.entries()) {
  const key = `${c.width}`;
  if (loadedFor === "wide") { await viewport(c.width, c.height, scale || c.scale || 2); loadedFor = key; }
  if (loadedFor !== key) { await viewport(c.width, c.height, scale || c.scale || 2); await open({ capture: "1" }); loadedFor = key; }
  exceptions.length = 0;
  // switch view in place: no reload, no hashchange race; returns the clip box + how far content overflows its card
  const show = () => evaluate(`(async () => {
    ${c.variant ? `P.variant = ${JSON.stringify(c.variant)};` : ""}
    ${c.params ? `P.setParams(${JSON.stringify(c.params)});` : ""}
    history.replaceState(null, "", location.pathname + location.search + ${JSON.stringify(c.hash)});
    P.render();
    await P.idle();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const el = document.querySelector("#pk-stage > *");
    if (!el) return null;
    const r = el.getBoundingClientRect(), pad = 32;
    // content clipped inside scroll boxes (wide tables in side panes) is invisible in a PNG — report it
    const clipped = [...el.querySelectorAll("*")].filter((x) => { const cs = getComputedStyle(x); return /auto|scroll|hidden/.test(cs.overflowX) && x.scrollWidth > x.clientWidth + 4 && x.clientWidth > 0; })
      .slice(0, 3).map((x) => (x.querySelector("h3")?.textContent || x.className || x.tagName).toString().slice(0, 40));
    return { x: Math.max(0, r.left + scrollX - pad), y: Math.max(0, r.top + scrollY - pad), w: Math.ceil(r.width + 2 * pad), h: Math.ceil(r.height + 2 * pad),
      overflow: Math.max(0, el.scrollWidth - el.clientWidth), clipped };
  })()`);
  let box = null;
  try {
    box = await withDeadline(show(), viewTimeout, `view ${c.id}`);
    if (box && box.overflow > 0) {
      // wide visual: widen the viewport so the card grows around it, then re-measure (next view resets the width)
      await viewport(c.width + box.overflow + 48, c.height, scale || c.scale || 2);
      box = await withDeadline(show(), viewTimeout, `view ${c.id} (wide)`);
      loadedFor = "wide";
    }
  } catch (e) {
    // break glass: a view whose async work never settles must not hang the run. Reload the page and go on.
    failed.push(`${c.id}: ${e.message}`); loadedFor = null; continue;
  }
  if (box && box.clipped && box.clipped.length) clippedWarn.push(`${c.id}: ${box.clipped.join(", ")}`);
  if (!box || exceptions.length) { failed.push(`${c.id}${exceptions.length ? ": " + exceptions[0].split("\n")[0] : ""}`); continue; }
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: box.x, y: box.y, width: box.w, height: box.h, scale: 1 } });
  writeFileSync(join(out, "png", c.id + ".png"), Buffer.from(shot.data, "base64"));
  process.stdout.write(`\r  captured ${i + 1}/${caps.length}`);
}
console.log(""); lap(`capture ${caps.length} views`);
if (clippedWarn.length) console.log(`warn: content clipped inside a scroll box (invisible in the PNG) — widen it or let it wrap:\n  ${clippedWarn.slice(0, 8).join("\n  ")}${clippedWarn.length > 8 ? `\n  … ${clippedWarn.length - 8} more` : ""}`);
if (failed.length) console.error(`✕ ${failed.length} captures failed:\n  ${failed.join("\n  ")}`);

/* ---------------- 5. manifest + crawl + contact sheet ---------------- */
// stale PNGs (ids that no longer exist, or another page's captures in a reused folder) would end up in the contact sheet
if (!onlyList.length) { const live = new Set(manifest.captures.map((c) => c.id + ".png")); for (const f of readdirSync(join(out, "png"))) if (f.endsWith(".png") && !live.has(f)) rmSync(join(out, "png", f)); }
for (const c of manifest.captures) if (existsSync(join(out, "png", c.id + ".png"))) c.png = `png/${c.id}.png`;
manifest.source = relative(out, pagePath);
manifest.capturedAt = new Date().toISOString();
writeFileSync(join(out, "manifest.json"), JSON.stringify(manifest, null, 2));
if (crawl) writeFileSync(join(out, "crawl.json"), JSON.stringify(crawl, null, 2));
if (manifest.shape) writeFileSync(join(out, "shape.json"), JSON.stringify(manifest.shape, null, 2));
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const shot = manifest.captures.filter((c) => c.png);
const groups = {};
for (const c of shot) (groups[c.group || "Other"] ||= []).push(c);
const narrow = manifest.frame === "iphone" || manifest.frame === "android";
writeFileSync(join(out, "contact.html"), `<!doctype html><meta charset="utf-8"><title>${esc(manifest.title)} — captures</title>
<style>body{font:14px -apple-system,system-ui,sans-serif;background:#ebe9e5;margin:0;padding:28px;color:#1c1b19}h1{margin:0}p{color:#5d5a55}
h2{font-size:12px;text-transform:uppercase;letter-spacing:.7px;color:#9a968f;margin:28px 0 10px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(${narrow ? 220 : 420}px,1fr));gap:16px}
figure{margin:0;background:#fff;border-radius:12px;padding:10px}img{width:100%;display:block;border-radius:6px}figcaption{font-size:12.5px;margin-top:8px}figcaption code{color:#9a968f;font-size:11px}</style>
<h1>${esc(manifest.title)}</h1><p>${esc(manifest.question)} · <b>${esc(manifest.lens)}</b> · ${shot.length} captures${crawl ? ` · ${crawl.clicks} clicks verified` : ""} · ${esc(manifest.capturedAt.slice(0, 16).replace("T", " "))}</p>
${Object.entries(groups).map(([g, cs]) => `<h2>${esc(g)}</h2><div class="g">${cs.map((c) => `<figure><a href="${c.png}"><img src="${c.png}" loading="lazy"></a><figcaption>${esc(c.title)}<br><code>${esc(c.id)}</code></figcaption></figure>`).join("")}</div>`).join("")}`);
clearTimeout(watchdog);
writeProcess("capture", { captures: caps.length - failed.length, failed: failed.length, clipped: clippedWarn.length });
console.log(`✓ ${caps.length - failed.length} PNGs in ${((Date.now() - t0) / 1000).toFixed(1)}s (${phase.out.join(" · ")})${reachNote} → ${relative(process.cwd(), out) || "."}/  (png/ manifest.json${crawl ? " crawl.json" : ""}${manifest.shape ? " shape.json" : ""} contact.html)`);
process.exit(failed.length ? 1 : 0);

/* ---------------- runs INSIDE the page ---------------- */
function crawlInPage() {
  const tick = () => Promise.resolve(); // renders are synchronous; layout is forced by hit-testing
  const P = window.P, problems = [], reached = new Set(), seenViews = new Set();
  const stage = () => document.getElementById("pk-stage");
  const goto = (hash) => { history.replaceState(null, "", location.pathname + location.search + hash); P.render(); };
  const settle = () => P.idle();
  const errs = () => P.errors.length;
  const variants = P.cfg.variants ? Object.keys(P.cfg.variants) : [null];
  let clicks = 0, steps = 0, covered = 0, capped = false;
  // review chrome (panel, variant bar) off — it's not part of the app and would cover real buttons
  document.documentElement.classList.add("pk-capture");
  // synchronous navigation while crawling: no async hashchange racing the next click
  P.go = (hash, anim) => { P._anim = anim; goto(hash); };
  // real hit-testing: a user can only tap what is on top (not buttons under a sheet's scrim)
  const tappable = (el) => {
    el.scrollIntoView({ block: "center", inline: "center" });
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!hit && (hit === el || el.contains(hit));
  };
  // breadth-first over views, clicking every door on each; seeds can be added later (states first reached through a scenario)
  const bfs = async (v, queue) => {
      while (queue.length && seenViews.size < 1500) {
        const hash = queue.shift(), viewKey = `${v}|${hash}`;
        if (seenViews.has(viewKey)) continue;
        seenViews.add(viewKey);
        goto(hash); await settle();
        const here = P.parse();
        if (here.type === "state") reached.add(here.id);
        const n = stage().querySelectorAll("[data-go],[data-pk-hash]").length;
        for (let i = 0; i < n; i++) {
          goto(hash); await settle();
          const el = stage().querySelectorAll("[data-go],[data-pk-hash]")[i];
          if (!el || el.disabled) continue;
          if (!tappable(el)) { covered++; continue; }
          const before = P.parse(), e0 = errs();
          const to = el.dataset.go, mode = el.dataset.mode || (el.dataset.pkHash !== undefined ? "link" : "push");
          el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window })); clicks++; await settle(); // works for SVG nodes too
          const after = P.parse(), label = (el.dataset.label || el.textContent.trim().replace(/\s+/g, " ")).slice(0, 40);
          if (errs() > e0) { problems.push(`${before.id} · "${label}" → render error: ${P.errors[P.errors.length - 1].message}`); continue; }
          if (el.dataset.pkHash !== undefined) {
            if (location.hash !== el.dataset.pkHash && !(el.dataset.pkHash.startsWith("#/s/") && after.type === "scenario")) problems.push(`${before.id} · "${label}" → expected ${el.dataset.pkHash}, got ${location.hash}`);
          } else if (mode === "back") {
            const want = before.path.slice(0, -1).join("/") || (P.cfg.home || P.order[0]);
            if (after.path.join("/") !== want) problems.push(`${before.id} · "${label}" (back) → expected ${want}, got ${after.path.join("/")}`);
          } else if (after.type !== "state" || after.id !== to) problems.push(`${before.id} · "${label}" (${mode} ${to}) → landed on ${after.id || after.type}`);
          else if (mode === "root" && after.path.length !== 1) problems.push(`${before.id} · "${label}" (root) → stack not reset: ${after.path.join("/")}`);
          if (after.type === "state" && after.path.length <= 10) queue.push(location.hash);
        }
      }
  };
  return (async () => {
    for (const v of variants) {
      if (v) P.variant = v;
      const first = P.startId ? P.startId() : P.order[0];
      await bfs(v, [P.view && P.view.hashFor ? P.view.hashFor(P, first) : `#/${first}`]);
    }
    const fromScenarios = [];
    // scenarios: walk every step with the Next button
    for (const id of P.scenarioOrder) {
      goto(`#/s/${id}/0`); await tick();
      const total = P.scenarios[id].steps.length, limit = Math.min(total, 200); if (total > limit) capped = true;
      for (let n = 1; n <= limit; n++) {
        const next = [...stage().querySelectorAll("[data-pk-hash]")].find((b) => b.dataset.pkHash === `#/s/${id}/${n}`);
        if (!next) { problems.push(`scenario ${id}: no Next button at step ${n - 1}`); break; }
        const e0 = errs(); next.click(); await settle(); steps++;
        if (errs() > e0) problems.push(`scenario ${id} step ${n}: ${P.errors[P.errors.length - 1].message}`);
      }
      // links out of the scenario view (to states) are doors too: click them from the last walked step
      const here = location.hash;
      const outs = [...stage().querySelectorAll("[data-pk-hash]")].map((b) => b.dataset.pkHash).filter((h) => !h.startsWith("#/s/"));
      for (const h of new Set(outs)) {
        goto(here); await settle();
        const b = [...stage().querySelectorAll("[data-pk-hash]")].find((x) => x.dataset.pkHash === h);
        if (!b || !tappable(b)) continue;
        b.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window })); clicks++; await settle();
        const after = P.parse();
        if (location.hash !== h) problems.push(`scenario ${id} · link ${h} → landed on ${location.hash}`);
        else if (after.type === "state") { reached.add(after.id); fromScenarios.push(location.hash); }
      }
    }
    // states first reached through a scenario are doors too: crawl onward from them
    if (fromScenarios.length) await bfs(variants[0], [...new Set(fromScenarios)]);
    return { clicks, steps, covered, views: seenViews.size, reached: [...reached], problems, capped };
  })();
}
