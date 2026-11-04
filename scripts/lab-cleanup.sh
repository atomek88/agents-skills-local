#!/usr/bin/env bash
# Clean up after review runs: the python http.server processes reviewers leave behind, and their Playwright
# screenshot folders. Nothing under mindseye, mindseye-lab or the evidence packs is touched.
#   scripts/lab-cleanup.sh            show what would go
#   scripts/lab-cleanup.sh --do       do it
set -uo pipefail
do_it="${1:-}"
echo "review servers (serving a scratchpad cmp/ folder):"
pgrep -fl "http.server .*scratchpad/cmp" || echo "  none"
echo "other http.server processes (left alone; yours to judge):"
pgrep -fl "http.server" | grep -v "scratchpad/cmp" || echo "  none"
shots=( "$HOME/Professional/carpe-diem/.playwright-mcp" "$HOME/Professional/mindseye/.playwright-mcp" "$HOME/Professional/mindseye-lab/.playwright-mcp" )
echo "screenshot folders:"
for d in "${shots[@]}"; do [[ -d "$d" ]] && du -sh "$d"; done
if [[ "$do_it" == "--do" ]]; then
  pkill -f "http.server .*scratchpad/cmp" && echo "review servers stopped" || echo "no review servers to stop"
  for d in "${shots[@]}"; do [[ -d "$d" ]] && rm -rf "$d" && echo "removed $d"; done
else
  echo; echo "dry run; add --do to stop the servers and remove the folders"
fi
