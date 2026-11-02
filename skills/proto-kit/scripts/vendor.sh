#!/usr/bin/env bash
# Add vendored libraries to a prototype page: copies the files into kit/vendor/ and adds <script> tags at <!--VENDOR-->.
#   vendor.sh <page.html> <lib,lib,...>
#   libs: elk (graph layout, nesting) · vega (Vega-Lite charts) · d3 (sankey/tree/treemap) · three (3D) · hljs (code colour) · mermaid
# Idempotent: a lib already on the page is skipped.
set -euo pipefail
page="${1:-}"; libs="${2:-}"
here="$(cd "$(dirname "$0")/.." && pwd)"
[[ -f "$page" && -n "$libs" ]] || { echo "usage: vendor.sh <page.html> <elk,vega,d3,three,hljs,mermaid>" >&2; exit 2; }
dir="$(cd "$(dirname "$page")" && pwd)"
mkdir -p "$dir/kit/vendor"
files_for() {
  case "$1" in
    elk) echo "elk.bundled.js" ;;
    vega) echo "vega.min.js vega-lite.min.js vega-embed.min.js" ;;
    d3) echo "d3.min.js d3-sankey.min.js" ;;
    three) echo "three.min.js" ;;
    hljs) echo "highlight.min.js" ;;
    mermaid) echo "mermaid.min.js" ;;
    *) echo "unknown lib: $1 (elk vega d3 three hljs mermaid)" >&2; exit 2 ;;
  esac
}
grep -q "<!--VENDOR-->" "$page" || { echo "no <!--VENDOR--> marker in $page — add it inside <head>" >&2; exit 1; }
tags=""
IFS=',' read -ra L <<< "$libs"
for lib in "${L[@]}"; do
  for f in $(files_for "$lib"); do
    cp "$here/assets/vendor/$f" "$dir/kit/vendor/$f"
    grep -q "kit/vendor/$f" "$page" || tags+="  <script src=\"kit/vendor/$f\"></script>\n"
  done
done
if [[ -n "$tags" ]]; then
  python3 - "$page" "$tags" <<'EOF'
import sys
p, tags = sys.argv[1], sys.argv[2].replace("\\n", "\n")
s = open(p).read()
s = s.replace("<!--VENDOR-->", tags.replace("\n", "\n  ") + "<!--VENDOR-->", 1)
open(p, "w").write(s)
EOF
fi
echo "vendored: $libs → $dir/kit/vendor"
