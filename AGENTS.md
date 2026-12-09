# Video Editor Kit: instructions for the AI assistant

These instructions are for whichever AI app the person runs in this folder: Claude Code, Codex, Gemini CLI,
Cursor, VS Code (Copilot agent mode), Antigravity or another coding agent that can run commands. `CLAUDE.md` and
`GEMINI.md` only point here, so keep every rule in this file.

This project does two jobs, both rendered locally (HyperFrames and the huashu engine, on Chrome and FFmpeg):

1. **Edit footage**: talking heads, testimonials, compilations, a silent clip plus a script, a song with visuals,
   long YouTube videos. The style skills do this.
2. **Make a video from a script**, with no footage: voice-over, animation, music, end card. The `script-to-video`
   skill does this, on the `huashu-art-motion` engine.

The person using this kit may be new to all of it: explain in plain words, ask before anything that needs admin
rights, and never assume their machine looks like the kit author's.

## Skills in this kit

Every skill is a folder with a `SKILL.md` in `.claude/skills/`. Setup also links that folder as `.agents/skills/`,
which Codex, Gemini CLI, Cursor, VS Code and Antigravity read. **If your app did not load a skill by itself, open
`.claude/skills/<name>/SKILL.md` and follow it exactly**, plus any file it tells you to read. Paths inside a skill
such as `SK=.claude/skills/marc-style` are relative to this folder. When a skill says "load the X skill", read
`.claude/skills/X/SKILL.md`.

| Skill | Job |
|---|---|
| `creative-direction` | Brief before every new video (three directions), director's review after |
| `marc-style` | Floating Cards: speaker full screen, UI cards, giant numbers behind the head, orbit, kinetic captions |
| `motion-design` | Brand-gradient glass cards, ring behind the head, colour drain, hologram clone, proof cards |
| `vox-collage` | Paper collage (also used for a song with visuals) |
| `warikoo-style` | Face card on top, one growing data graphic below |
| `whiteboard-split` | Whiteboard drawn stroke by stroke above the speaker |
| `higgsfield-motion` | 16:9 product ad with an AI cursor on a built desktop plus live action |
| `youtube-edit` | Long-form YouTube edit, cut stage (retakes, dead air), B-roll, 4K render; also compilations |
| `effects-library` | 8 effects usable in every style (over the shoulder, tier list, sticker freeze, grade wipe, chat intro, lower third, transitions, safe zone) |
| `script-to-video` | Script to finished animated video: 8 looks (flat explainer, kinetic type + objects, cinematic AI stills, character + x-ray, Pixar 3D, brand data, clay stop-motion, art styles) |
| `huashu-art-motion` | The animation engine, grammars and 36 art styles behind `script-to-video` (docs in Chinese) |

## First run on a new computer

If `setup/.setup-done` does not exist, run setup before any job:

1. Windows: `powershell -ExecutionPolicy Bypass -File setup/setup-windows.ps1`. Mac: `bash setup/setup-mac.sh`.
2. Read its output. Install anything it reports missing (ask first when it needs admin rights).
3. Smoke tests:
   - Editing: make a test clip (`ffmpeg -f lavfi -i testsrc=size=1080x1920:rate=30 -f lavfi -i sine=frequency=440 -t 5 -shortest inbox/_test.mp4`),
     run `npx hyperframes transcribe` on its audio and confirm JSON comes back.
   - Making: render one huashu demo still:
     `uv run --with playwright python .claude/skills/huashu-art-motion/scripts/engine/render.py --solo 01_cave --stills 0.5 --out videos/_smoke`
     (any scene id listed in its `eras.js` works).
4. Check the optional AI services. **Higgsfield** gives AI voices, AI images and AI video for the script-to-video
   looks that need them. **ElevenLabs** is an optional voice source. They plug in as MCP servers: in the Claude app
   under Customize > Connectors; in other apps, in that app's MCP settings (see `START-HERE.md`, "Other AI apps").
   Check whether their tools are available to you; if not, say so and carry on. Without them, the code-only looks
   and the free Edge voice (`edge-tts`) still work.
5. When the checks pass, write `setup/.setup-done` with the date, the AI app used and what passed, and tell the
   person to start a NEW chat or session in this folder (most apps load skills when a session starts).

## How a request arrives

The person picks options in `Studio/Video-Studio.html` and pastes the request text into the chat, or saves
`edit-request.json` into `inbox/`. The JSON has `"mode": "edit"` or `"mode": "create"`.

### mode: edit

- `input`: `talking-head`, `testimonial` (calm: one card group at a time, entrances slower, no invented numbers),
  `several-clips` (compilation: cut each with the `youtube-edit` cut stage, then join), `silent-clip-script`
  (text reel: the script builds on screen part by part, B-roll for the painful lines, see the effects-library
  feedback log), `song` (visuals timed to the lyrics and beats, no word captions unless asked), `long-youtube`.
- `styles`: one or two skills. With two, the first leads the look and the second lends devices (client testimonials used Floating Cards + Motion Design).
- `captions.mode`: `style default` keeps the skill's rules. `custom` overrides only the look (look, case, size,
  position, animation, words at a time, font); the skill's other caption rules still hold (every spoken word, never
  on the face, keyword in brand colour). `kinetic typography in brand colour` = phrases in three sizes building word
  by word (marc-style feedback log). `none` = no captions.
  Size guide for 1080 px wide: small 52 to 64 px, medium 72 to 80 px, large 90 to 100 px. Chest = at least 70 px
  under the chin, middle = y about 960, top = y 112 to 240.
- `effects`: `claude decides` (or `ai decides`: same meaning, you choose), `only these`, or `these, plus more where they fit`. Names map to:
  effects-library (`overShoulder`, `tierList`, `stickerFreeze`, `gradeWipe`, `chatIntro`, `lowerThird`,
  `transitions (...)`, safe zone always); marc-style moves (`floatingCards`, `giantBehindHead`, `orbitLogos`,
  `orbitVideos`, `headlineWall`, `websiteCard`, `checklist`, `spotlight`, `freezeLabel`, `beforeAfterSlider`,
  `digitalZoom`, `playingSmall`, `kineticType`, `nameBehindHead`, `commentCTA`, `followEndCard`, `platformDock`);
  motion-design moves (`ringBehindHead`, `shatterDrain`, `hologramClone`, `proofCalendar`, `proofGrowth`,
  `proofTimeline`, `proofDeals`, `typedComment`); others (`zoomBlurFaceCard`, `growingGraphic` from warikoo-style,
  `collageScene` from vox-collage, `whiteboardDraw` from whiteboard-split, `stockBroll`, `aiBroll`, `siteCutaway`
  from youtube-edit). Load the skill that owns each move and follow its recipe inside the chosen style. If a picked
  move has no sensible moment in the script, skip it and say why. Never stack moves to fill time.
- `cut_retakes_and_silence: true` = run the `youtube-edit` cut stage first.

### mode: create

Load `script-to-video` (it loads `huashu-art-motion`). Fields: `script` (read verbatim) or
`write_script_from_topic` (draft it, about 150 words a minute, and get an OK first), `language`, `voice`
(`ai-higgsfield`, `ai-elevenlabs`, `free` = edge-tts, `own` = file in inbox), `look.route` (a folder in
`script-to-video/routes/`, `art-styles` with `art_style`, or `recommend three`), `explainer_method`,
`on_screen_words`, `effects` (story devices: `typeBecomesObject`, `frameShrink`, `xrayScan`, `cameraDive`,
`twoLanes`, `gaugeCounter`, `checklistRecap`, `seriesEndCard`).

### Both modes

- `brand`: colour replaces the style's accent everywhere; logo, handles, end line and disclaimer feed the end card.
  Never invent a handle, a number or a result. If `Client/<Name>/` exists, read its `brand.md` first.
- `sound.music`: `both` = deliver with-music and no-music versions (default), `quiet`, `none`.
- `creative_brief_first: true` = run `creative-direction` and wait for the OK.
- Work in `videos/<project>/`. Copy inputs there; never edit files in `inbox/` in place. Final files go to
  `videos/<project>/output/`. Tell the person the paths and offer one round of notes.

## Machine notes (read before running commands)

- Skill commands are written for Git Bash on Windows. If your app runs PowerShell, call Git Bash for them
  (`& "$env:ProgramFiles\Git\bin\bash.exe" -lc "<command>"`) or translate the command. On a Mac or Linux, use the normal terminal.
- Python: the project venv made by setup. Windows `VPY=.venv/Scripts/python.exe`, Mac/Linux `VPY=.venv/bin/python`.
  When a skill says `py`, `python` or `python3`, use `$VPY` if the plain command is missing or is the Store stub.
- huashu commands use `uv run --with playwright python ...`; setup installs uv and Playwright's Chromium.
- `PYTHONUTF8=1` must be set (Hindi and Chinese file names need it on Windows). Claude Code gets it from
  `.claude/settings.json`; setup also sets it for your Windows user. If a Python command fails on a file name,
  run it as `PYTHONUTF8=1 <command>`.
- Check free disk space before a render (`df -h .`). On 16 GB RAM or less, render with one worker.
- Skills mention reference builds such as `videos/reel-4-marc` or `videos/health-walk`. Those were the kit
  author's client projects and are not in this kit. Use each skill's `example/` or `routes/` folder instead.
- `creator-teardowns/` holds measured style notes (text and JSON only). Shared sound effects:
  `videos/_shared/sfx/` (see `CREDITS.md`).

## Learning from notes

When the person gives a note and says "save this to the skill" (or similar), add it to that skill's Feedback log
as a rule, with the date and the reason.
