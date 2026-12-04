#!/usr/bin/env bash
# Install the mindseye skills for Claude Code, Codex and OpenCode on this machine.
# Safe to re-run: links are refreshed, config entries are replaced, not duplicated.
#
#   ./install.sh                # skills + routing text for all three tools
#   ./install.sh --skills-only  # just the skill links
#
# Skills are symlinked, so `git pull` here updates every tool. The skills call their scripts as
# ~/.claude/skills/proto-kit/scripts/..., so the ~/.claude/skills links are made even without Claude Code.
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILLS=(gedanken prototype prototype-harvest proto-kit)
HOOK="$REPO/hooks/session-start.md"
SKILLS_ONLY=0
[[ "${1:-}" == "--skills-only" ]] && SKILLS_ONLY=1

say()  { printf '  %s\n' "$*"; }
warn() { printf '  ! %s\n' "$*" >&2; }

# ---- prerequisites ---------------------------------------------------------
echo "Checking prerequisites"
if ! command -v node >/dev/null; then
  echo "  ✕ Node.js not found. Install Node 22+ (e.g. 'brew install node') and re-run." >&2; exit 1
fi
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
if (( NODE_MAJOR < 22 )); then warn "Node $(node -v) found; the capture/harvest scripts need 22+."; else say "node $(node -v)"; fi
if [[ -n "${CHROME_PATH:-}" || -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" || -x "/Applications/Chromium.app/Contents/MacOS/Chromium" ]] \
   || command -v google-chrome >/dev/null || command -v chromium >/dev/null; then
  say "chrome found"
else
  warn "Chrome/Chromium not found: capture.mjs needs it (or set CHROME_PATH)."
fi

# ---- skill links -----------------------------------------------------------
link_into() {  # $1 = target skills dir
  local dir="$1"; mkdir -p "$dir"
  for s in "${SKILLS[@]}"; do
    local dst="$dir/$s"
    if [[ -e "$dst" && ! -L "$dst" ]]; then warn "$dst exists and is not a symlink; left alone"; continue; fi
    ln -sfn "$REPO/skills/$s" "$dst"
  done
  say "linked ${SKILLS[*]} → $dir"
}

echo "Linking skills"
link_into "$HOME/.claude/skills"   # Claude Code (OpenCode reads it too); required by the skills' script paths
link_into "$HOME/.agents/skills"   # Codex and OpenCode
if [[ -d "$HOME/.codex/skills" ]]; then link_into "$HOME/.codex/skills"; fi   # older Codex builds

(( SKILLS_ONLY )) && { echo "Done (skills only)."; exit 0; }

# ---- routing text ----------------------------------------------------------
echo "Adding routing text"

# Claude Code: SessionStart hook that prints hooks/session-start.md
node - "$HOME/.claude/settings.json" "$HOOK" <<'JS'
const fs = require("fs"); const [file, hook] = process.argv.slice(2);
let s = {};
if (fs.existsSync(file)) {
  try { s = JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { console.error(`  ! ${file} is not valid JSON; add the SessionStart hook by hand (see README)`); process.exit(0); }
  fs.copyFileSync(file, file + ".bak");
}
const cmd = `cat "${hook}"`;
s.hooks ??= {}; s.hooks.SessionStart ??= [];
s.hooks.SessionStart = s.hooks.SessionStart.filter(e => !(e.hooks || []).some(h => String(h.command || "").includes("hooks/session-start.md")));
s.hooks.SessionStart.push({ hooks: [{ type: "command", command: cmd }] });
fs.mkdirSync(require("path").dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify(s, null, 2) + "\n");
console.log(`  claude: SessionStart hook in ${file}`);
JS

# Codex: no session hook, so the text goes into the global AGENTS.md between markers
CODEX_MD="$HOME/.codex/AGENTS.md"
mkdir -p "$HOME/.codex"; touch "$CODEX_MD"
tmp="$(mktemp)"
awk '/<!-- mindseye:start -->/{skip=1} !skip{print} /<!-- mindseye:end -->/{skip=0}' "$CODEX_MD" > "$tmp"
{ cat "$tmp"; echo "<!-- mindseye:start -->"; cat "$HOOK"; echo "<!-- mindseye:end -->"; } > "$CODEX_MD"
rm -f "$tmp"
say "codex: routing block in $CODEX_MD"

# OpenCode: point "instructions" at the hook file
node - "$HOME/.config/opencode/opencode.json" "$HOOK" <<'JS'
const fs = require("fs"); const path = require("path"); const [file, hook] = process.argv.slice(2);
let c = { $schema: "https://opencode.ai/config.json" };
if (fs.existsSync(file)) {
  try { c = JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { console.error(`  ! ${file} is not plain JSON; add "instructions": ["${hook}"] by hand`); process.exit(0); }
  fs.copyFileSync(file, file + ".bak");
}
c.instructions = (c.instructions || []).filter(p => !String(p).includes("hooks/session-start.md"));
c.instructions.push(hook);
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify(c, null, 2) + "\n");
console.log(`  opencode: instructions in ${file}`);
JS

echo "Done. Start a new session in each tool; optional check: ./selftest.sh (about 2 minutes)."
