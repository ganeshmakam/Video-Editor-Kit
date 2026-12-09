# Video Editor Kit: Windows setup check and installer
# Run from the kit folder:  powershell -ExecutionPolicy Bypass -File setup/setup-windows.ps1
# It checks every tool, installs what is missing with winget (asks first), then builds the Python venv.

$ErrorActionPreference = "Continue"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

function Have($cmd) { return [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }
function Ask($q) { $a = Read-Host "$q [Y/n]"; return ($a -eq "" -or $a -match "^[Yy]") }
function Refresh-Path {
  $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")
}

Write-Host ""
Write-Host "=== Video Editor Kit setup ===" -ForegroundColor Cyan
Write-Host "Folder: $Root"
Write-Host ""

if (-not (Have "winget")) {
  Write-Host "winget is missing. Install 'App Installer' from the Microsoft Store, then run this again." -ForegroundColor Red
  exit 1
}

$tools = @(
  @{ name="Git (gives you Git Bash)"; cmd="git";    id="Git.Git" },
  @{ name="Node.js 22 or newer";      cmd="node";   id="OpenJS.NodeJS.LTS" },
  @{ name="Python 3.12";              cmd="python"; id="Python.Python.3.12" },
  @{ name="FFmpeg";                   cmd="ffmpeg"; id="Gyan.FFmpeg" },
  @{ name="uv (runs the animation engine)"; cmd="uv"; id="astral-sh.uv" }
)

foreach ($t in $tools) {
  $ok = Have $t.cmd
  if ($t.cmd -eq "python" -and $ok) {
    # The Windows Store stub answers 'python' but does nothing useful
    $v = & python --version 2>&1
    if ($v -notmatch "Python 3") { $ok = $false }
  }
  if ($ok) {
    Write-Host ("[ok]      " + $t.name) -ForegroundColor Green
  } else {
    Write-Host ("[missing] " + $t.name) -ForegroundColor Yellow
    if (Ask ("Install " + $t.name + " now?")) {
      winget install --id $t.id -e --accept-source-agreements --accept-package-agreements
      Refresh-Path
    }
  }
}

# Node version check
if (Have "node") {
  $nv = (& node -v).TrimStart("v").Split(".")[0]
  if ([int]$nv -lt 22) {
    Write-Host "[old]     Node.js is v$nv. HyperFrames needs 22 or newer." -ForegroundColor Yellow
    if (Ask "Upgrade Node.js now?") { winget upgrade --id OpenJS.NodeJS.LTS -e; Refresh-Path }
  }
}

# Google Chrome
$chrome = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
            "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
            "$env:LocalAppData\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($chrome) { Write-Host "[ok]      Google Chrome" -ForegroundColor Green }
else {
  Write-Host "[missing] Google Chrome (HyperFrames renders frames in it)" -ForegroundColor Yellow
  if (Ask "Install Google Chrome now?") { winget install --id Google.Chrome -e --accept-source-agreements --accept-package-agreements }
}

# Python venv with the packages the skills use
Write-Host ""
Write-Host "Building the Python environment (.venv)..." -ForegroundColor Cyan
if (-not (Test-Path ".venv\Scripts\python.exe")) { & python -m venv .venv }
if (Test-Path ".venv\Scripts\python.exe") {
  & .venv\Scripts\python.exe -m pip install --upgrade pip --quiet
  & .venv\Scripts\python.exe -m pip install numpy scipy pillow requests soundfile faster-whisper auto-editor yt-dlp edge-tts --quiet
  & .venv\Scripts\python.exe -c "import numpy, PIL, scipy; print('[ok]      Python packages')"
} else {
  Write-Host "[problem] Could not create .venv. Check that Python 3 is installed, then run again." -ForegroundColor Red
}

# HyperFrames
Write-Host ""
Write-Host "Checking HyperFrames (first run downloads it)..." -ForegroundColor Cyan
if (Have "npx") {
  & npx --yes hyperframes --version
  & npx --yes hyperframes doctor
  Write-Host "Installing the Parakeet transcription model (one time, a few hundred MB)..."
  & npx --yes hyperframes models install parakeet
} else {
  Write-Host "[problem] npx not found. Close this window, open a new PowerShell, and run again." -ForegroundColor Red
}

# Animation engine (huashu): Playwright's Chromium, used by script-to-video
Write-Host ""
Write-Host "Preparing the animation engine (one time download)..." -ForegroundColor Cyan
if (Have "uv") {
  & uv run --with playwright playwright install chromium
  Write-Host "[ok]      Animation engine browser" -ForegroundColor Green
} else {
  Write-Host "[problem] uv not found. Close this window, open a new PowerShell, and run again." -ForegroundColor Red
}

# Disk space
$free = [math]::Round((Get-PSDrive ($Root.Substring(0,1))).Free / 1GB, 1)
if ($free -lt 20) { Write-Host "[warning] Only $free GB free. Keep 20 GB or more free for renders." -ForegroundColor Yellow }
else { Write-Host "[ok]      $free GB free disk space" -ForegroundColor Green }

New-Item -ItemType Directory -Force -Path inbox, videos | Out-Null

# Skills for every AI app: .agents/skills is read by Codex, Gemini CLI, Cursor, VS Code and Antigravity.
# A junction (no admin rights needed) points it at .claude/skills, so there is one copy of every skill.
New-Item -ItemType Directory -Force -Path .agents | Out-Null
if (Test-Path ".agents\skills") { Write-Host "[ok]      Skills linked for other AI apps" -ForegroundColor Green }
else {
  cmd /c mklink /J ".agents\skills" ".claude\skills" | Out-Null
  if (Test-Path ".agents\skills\marc-style\SKILL.md") { Write-Host "[ok]      Skills linked for other AI apps" -ForegroundColor Green }
  else { Write-Host "[problem] Could not link .agents\skills. Other AI apps can still read .claude\skills." -ForegroundColor Yellow }
}

# Hindi and Chinese file names need UTF-8 Python in every app, not only Claude Code
[Environment]::SetEnvironmentVariable("PYTHONUTF8", "1", "User"); $env:PYTHONUTF8 = "1"

Write-Host ""
Write-Host "Done. Go back to your AI app and type:  setup finished, run the smoke test" -ForegroundColor Cyan
