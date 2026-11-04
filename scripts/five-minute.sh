#!/usr/bin/env bash
# The owner's five-minute test for a baseline pair (docs/BASELINE.md step 3).
#   scripts/five-minute.sh genes | datahub | handsfree
# Opens the skill page(s) and the naked-prompt page(s) in the browser, prints the reviewer's three questions,
# then asks for your 0–2 scores and appends them to the run's record under "## Owner's five-minute scores".
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
lab="${MINDSEYE_LAB:-$HOME/Professional/mindseye-lab}"
run="${1:-}"
case "$run" in
  genes)     dir="$lab/how-genes-inherit";          skill=("$dir/explore/eye-color-inheritance/gedanken.html" "$dir/prototype/eye-color-inheritance/gedanken.html"); naked=("$dir/baseline/index.html") ;;
  datahub)   dir="$lab/personal-data-control-hub";  skill=("$dir/prototype/data-hub/gedanken.html" "$dir/prototype/data-hub/screens.html"); naked=("$dir/baseline/01-design-options.html" "$dir/baseline/02-hub-sketch.html") ;;
  handsfree) dir="$lab/macos-eyes-voice-app";       skill=("$dir/prototype/handsfree/index.html"); naked=("$dir/baseline/index.html") ;;
  *) echo "usage: five-minute.sh genes|datahub|handsfree" >&2; exit 2 ;;
esac
rec="$here/experiments/2026-11-02-baseline-$run.md"
echo "── $run ──"
echo "Skill page(s):"; for f in "${skill[@]}"; do [[ -f "$f" ]] && echo "  $f"; done
echo "Naked page(s):"; for f in "${naked[@]}"; do [[ -f "$f" ]] && echo "  $f"; done
echo; echo "The three questions (set by the reviewer before the review):"
sed -n '/^## The owner.s five-minute questions/,$p' "$rec" | tail -n +3
echo
read -r -p "Open both sides in the browser now? [Y/n] " yn; yn="${yn:-Y}"
if [[ "$yn" =~ ^[Yy] ]]; then for f in "${skill[@]}" "${naked[@]}"; do [[ -f "$f" ]] && open "$f"; done; fi
echo; echo "Five minutes per side, then score each question 0–2 (2 = you could answer it from the page alone)."
scores=""
for side in skill naked; do
  for q in 1 2 3; do
    while :; do read -r -p "  $side · Q$q: " v; [[ "$v" =~ ^[012]$ ]] && break; echo "    0, 1 or 2"; done
    scores+="| $side | Q$q | $v |"$'\n'
  done
done
read -r -p "One line on what decided it (optional): " note
{
  echo; echo "## Owner's five-minute scores ($(date +%F))"; echo
  echo "| side | question | score |"; echo "|---|---|---|"; printf "%s" "$scores"
  [[ -n "$note" ]] && { echo; echo "$note"; }
} >> "$rec"
echo "recorded in $rec"
