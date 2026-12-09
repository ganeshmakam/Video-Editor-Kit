#!/usr/bin/env bash
# Video Editor Kit: Mac setup check and installer
# Run from the kit folder:  bash setup/setup-mac.sh
set -u
cd "$(dirname "$0")/.."
ok(){ printf "\033[32m[ok]\033[0m      %s\n" "$1"; }
miss(){ printf "\033[33m[missing]\033[0m %s\n" "$1"; }
ask(){ read -r -p "$1 [Y/n] " a; [[ -z "$a" || "$a" =~ ^[Yy] ]]; }

echo "=== Video Editor Kit setup ==="
if ! command -v brew >/dev/null; then
  miss "Homebrew (the Mac package installer)"
  if ask "Install Homebrew now?"; then
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
    eval "$(/opt/homebrew/bin/brew shellenv 2>/dev/null || /usr/local/bin/brew shellenv)"
  else echo "Homebrew is needed for the rest. Stopping."; exit 1; fi
fi

for pair in "node:node" "python3:python@3.12" "ffmpeg:ffmpeg" "git:git" "uv:uv"; do
  cmd=${pair%%:*}; pkg=${pair##*:}
  if command -v "$cmd" >/dev/null; then ok "$cmd"; else miss "$cmd"; ask "Install $pkg now?" && brew install "$pkg"; fi
done
nv=$(node -v 2>/dev/null | sed 's/v//; s/\..*//'); if [[ -n "$nv" && "$nv" -lt 22 ]]; then miss "Node.js 22+ (you have $nv)"; ask "Upgrade?" && brew upgrade node; fi
if [[ -d "/Applications/Google Chrome.app" ]]; then ok "Google Chrome"; else miss "Google Chrome"; ask "Install Chrome now?" && brew install --cask google-chrome; fi

echo "Building the Python environment (.venv)..."
[[ -x .venv/bin/python ]] || python3 -m venv .venv
.venv/bin/python -m pip install --upgrade pip --quiet
.venv/bin/python -m pip install numpy scipy pillow requests soundfile faster-whisper auto-editor yt-dlp edge-tts --quiet
.venv/bin/python -c "import numpy, PIL, scipy; print('[ok]      Python packages')"

echo "Checking HyperFrames..."
npx --yes hyperframes --version && npx --yes hyperframes doctor
npx --yes hyperframes models install parakeet

echo "Preparing the animation engine..."
uv run --with playwright playwright install chromium

df -h . | tail -1
mkdir -p inbox videos

# Skills for every AI app: .agents/skills is read by Codex, Gemini CLI, Cursor, VS Code and Antigravity.
mkdir -p .agents
if [[ -e .agents/skills ]]; then ok "Skills linked for other AI apps"
elif ln -s ../.claude/skills .agents/skills && [[ -f .agents/skills/marc-style/SKILL.md ]]; then ok "Skills linked for other AI apps"
else miss "Could not link .agents/skills. Other AI apps can still read .claude/skills."; fi

echo "Done. Go back to your AI app and type:  setup finished, run the smoke test"
