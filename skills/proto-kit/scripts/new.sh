#!/usr/bin/env bash
# Scaffold a throwaway page from the kit.
#   new.sh <starter> <topic> [--with lib,lib] [--from shape.json] [--root <repo>]
#   starters: screens · service · pipeline · logic (prototype skill → prototype/<topic>/) · gedanken (gedanken skill → explore/<topic>/)
#   --dest:   write somewhere else
#   --mode:   gedanken: explain (default; summary first, one picture, no controls) · compare (candidates on identical inputs, verdict, shape)
#   libs:     elk · vega · d3 · three · hljs · mermaid   (defaults per starter below; add more any time with vendor.sh)
#   --from:   a shape.json written by an exploration — its graphs, entities, routes, states, decisions and questions
#             are declared in shape.js, loaded before the page's own script.
# Creates <repo>/prototype/<topic>/<starter>.html (index.html for the first solution page) + kit/. Prints the page path.
set -euo pipefail
starter="${1:-}"; topic="${2:-}"; shift 2 || true
with=""; from=""; root=""
destopt=""; mode=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --with) with="$2"; shift 2 ;;
    --dest) destopt="$2"; shift 2 ;;
    --mode) mode="$2"; shift 2 ;;   # gedanken only: explain (default) · compare
    --from) from="$2"; shift 2 ;;
    --root) root="$2"; shift 2 ;;
    *) root="$1"; shift ;;   # backwards compatible: positional repo root
  esac
done
here="$(cd "$(dirname "$0")/.." && pwd)"
if [[ -z "$starter" || -z "$topic" || ! -f "$here/assets/templates/$starter.html" ]]; then
  echo "usage: new.sh <screens|service|pipeline|logic|gedanken> <topic> [--with libs] [--from shape.json] [--root repo]" >&2; exit 2
fi
[[ "$topic" =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "topic must be kebab-case: $topic" >&2; exit 2; }
[[ -z "$from" || -f "$from" ]] || { echo "no such shape file: $from" >&2; exit 2; }
root="${root:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
# explorations live in explore/<topic>/ (an explanation is not a prototype); solution pages in prototype/<topic>/
if [[ -n "$destopt" ]]; then dest="$destopt"; elif [[ "$starter" == "gedanken" ]]; then dest="$root/explore/$topic"; else dest="$root/prototype/$topic"; fi
mkdir -p "$dest/kit"
cp "$here/assets/kit/"*.js "$here/assets/kit/"*.css "$dest/kit/"
# explorations are gedanken.html; the first solution page is index.html, further ones <starter>.html
if [[ "$starter" == "gedanken" ]]; then page="$dest/gedanken.html"; else page="$dest/index.html"; [[ -e "$page" ]] && page="$dest/$starter.html"; fi
[[ -e "$page" ]] && { echo "already exists: $page" >&2; exit 1; }
title="$(echo "$topic" | tr '-' ' ' | awk '{for(i=1;i<=NF;i++)$i=toupper(substr($i,1,1)) substr($i,2)}1')"
# gedanken has two templates: explain.html (summary first, one picture, no controls) and gedanken.html (compare: candidates, sweeps, verdict)
tpl="$starter"; [[ "$starter" == "gedanken" && "${mode:-explain}" == "explain" ]] && tpl="explain"
sed "s/__TITLE__/$title/g" "$here/assets/templates/$tpl.html" > "$page"
case "$starter" in
  screens) defaults="" ;;
  service|logic) defaults="elk" ;;
  pipeline) defaults="" ;;   # ELK reserves an edge-label lane per layer: a 7-stage LR DAG gets ~2500 px wide. Built-in layout fits; add elk only for parent: nesting
  gedanken) defaults="elk,vega,d3" ;;
esac
libs="$(echo "${defaults}${defaults:+${with:+,}}${with}" | tr ',' '\n' | awk 'NF && !seen[$0]++' | paste -sd, -)"
[[ -n "$libs" ]] && "$here/scripts/vendor.sh" "$page" "$libs" >/dev/null
if [[ "$starter" == "gedanken" && ! -e "$dest/model.js" ]]; then
  # the model lives in its own file (runs in Node too); the page loads it before its own script
  if [[ "$tpl" == "explain" ]]; then cp "$here/assets/templates/model-explain.js" "$dest/model.js"; else cp "$here/assets/templates/model.js" "$dest/model.js"; fi
  python3 - "$page" <<'EOF2'
import sys
p = sys.argv[1]; s = open(p).read()
open(p, "w").write(s if 'src="model.js"' in s else s.replace("<!--SHAPE-->", '<script src="model.js"></script>\n<!--SHAPE-->', 1))
EOF2
fi
if [[ -n "$from" ]]; then
  first=""; [[ "$(basename "$page")" == "index.html" ]] && first="--first"
  node "$here/scripts/shape2js.mjs" "$from" --page "$starter" $first > "$dest/shape.$starter.js"
  # the exploration's model files (shape.model: ["model.js"]) — pure code the solution pages can reuse
  models="$(node -e 'const s=require(process.argv[1]); console.log([].concat(s.model||[]).join(" "))' "$(cd "$(dirname "$from")" && pwd)/$(basename "$from")")"
  # the exploration's model files live beside its shape (explore/<topic>/); copy them so every page reads the same model
  shapedir="$(cd "$(dirname "$from")" && pwd)"; xdir="$shapedir"; while [[ "$xdir" != "/" && ! -f "$xdir/$(echo "$models" | cut -d" " -f1)" ]]; do xdir="$(dirname "$xdir")"; done
  tags=""; for m in $models; do [[ ! -f "$dest/$m" && -f "$xdir/$m" ]] && cp "$xdir/$m" "$dest/$m"; [[ -f "$dest/$m" ]] && tags+="<script src=\"$m\"></script>\n" || echo "note: model file $m not found in $dest or $xdir" >&2; done
  python3 - "$page" "$tags" "shape.$starter.js" <<'EOF'
import sys
p, tags, js = sys.argv[1], sys.argv[2].replace("\\n", "\n"), sys.argv[3]
s = open(p).read()
s = s.replace("<!--SHAPE-->", tags + f'<script src="{js}"></script>\n<!--SHAPE-->', 1)
open(p, "w").write(s)
EOF
fi
if [[ ! -e "$dest/PROTOTYPE.md" ]]; then
  cat > "$dest/PROTOTYPE.md" <<EOF
# $title — THROWAWAY

Exploration and prototype pages for one topic. Open any \`.html\` here by double-click.
When a verdict is reached, the **prototype-harvest** skill distills every page into an evidence pack in
\`evidence/\` beside each page; with the user's consent the page files are then archived to branch \`prototype/$topic\` (unattended runs keep it on the current branch).
EOF
fi
echo "$page"
