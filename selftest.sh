#!/usr/bin/env bash
# mindseye self-test: scaffold every starter, capture it (static checks + click-through crawl + screenshots), harvest it,
# and compare the counts with selftest/baseline.json.
#   ./selftest.sh            run and compare; exit 1 on any failure or drift
#   ./selftest.sh --update   accept this run's counts as the new baseline
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="${SELFTEST_OUT:-$here/selftest/out}"
new="$here/skills/proto-kit/scripts/new.sh"
cap="$here/skills/proto-kit/scripts/capture.mjs"
harv="$here/skills/prototype-harvest/scripts/harvest.mjs"
rm -rf "$out"; mkdir -p "$out"
fail=0; t0=$(date +%s)
for s in screens service pipeline logic gedanken compare; do
  topic="st-$s"
  if [[ "$s" == "compare" ]]; then page="$("$new" gedanken "$topic" --mode compare --root "$out")"; else page="$("$new" "$s" "$topic" --root "$out")"; fi || { echo "✗ $s: new.sh failed"; fail=1; continue; }
  pdir="$(dirname "$page")/evidence/$(basename "$page" .html)"
  if ! node "$cap" "$page" --out "$pdir" > "$out/$s.log" 2>&1; then
    # Chrome occasionally fails to come up right after another instance exited; one retry
    if grep -q "Chrome did not start" "$out/$s.log" && sleep 2 && node "$cap" "$page" --out "$pdir" > "$out/$s.log" 2>&1; then :; else echo "✗ $s: capture failed"; tail -5 "$out/$s.log"; fail=1; continue; fi
  fi
  if ! node "$harv" "$(dirname "$page")/evidence" >> "$out/$s.log" 2>&1; then echo "✗ $s: harvest failed"; tail -5 "$out/$s.log"; fail=1; continue; fi
  echo "✓ $s  ($(grep -o '[0-9]* PNGs in [0-9.]*s' "$out/$s.log" | tail -1))"
done
node - "$out" "$here/selftest/baseline.json" "${1:-}" <<'JS' || fail=1
const { readFileSync, writeFileSync, readdirSync, existsSync } = require("node:fs");
const [out, basePath, mode] = process.argv.slice(2);
const now = {};
for (const root of ["prototype", "explore"]) for (const topic of (existsSync(`${out}/${root}`) ? readdirSync(`${out}/${root}`) : []).sort()) {
  const t = `${out}/${root}/${topic}/evidence`; if (!existsSync(t)) continue;
  for (const page of readdirSync(t, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const m = `${t}/${page.name}/manifest.json`; if (!existsSync(m)) continue;
    const M = JSON.parse(readFileSync(m, "utf8")), C = JSON.parse(readFileSync(`${t}/${page.name}/crawl.json`, "utf8"));
    const n = (x) => (Array.isArray(x) ? x.length : x ? Object.keys(x).length : 0);
    now[`${topic}/${page.name}`] = { states: n(M.states), scenarios: n(M.scenarios), visuals: n(M.graphs) + n(M.charts),
      captures: n(M.captures), checks: (M.checks || []).filter((c) => !c.preset).length,
      reached: Array.isArray(C.reached) ? C.reached.length : C.reached, problems: (C.problems || []).length, errors: (M.errors || []).length };
  }
}
if (mode === "--update") { writeFileSync(basePath, JSON.stringify(now, null, 2) + "\n"); console.log(`baseline written: ${basePath}`); process.exit(0); }
if (!existsSync(basePath)) { console.log("no baseline yet: run ./selftest.sh --update"); process.exit(1); }
const base = JSON.parse(readFileSync(basePath, "utf8")); let drift = 0;
for (const k of new Set([...Object.keys(base), ...Object.keys(now)])) {
  const b = base[k], n = now[k];
  if (!b || !n) { console.log(`✗ ${k}: ${!b ? "not in baseline" : "missing from this run"}`); drift++; continue; }
  const diffs = Object.keys(n).filter((f) => n[f] !== b[f]).map((f) => `${f} ${b[f]}→${n[f]}`);
  if (diffs.length) { console.log(`✗ ${k}: ${diffs.join(", ")}`); drift++; } else console.log(`= ${k}: ${Object.entries(n).map(([f, v]) => `${f} ${v}`).join(" · ")}`);
}
if (drift) { console.log(`\n${drift} page(s) drifted from selftest/baseline.json. Intended? ./selftest.sh --update`); process.exit(1); }
JS
echo "$(( $(date +%s) - t0 ))s"
[[ $fail -eq 0 ]] && echo "selftest ok" || { echo "selftest FAILED"; exit 1; }
