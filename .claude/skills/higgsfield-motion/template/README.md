# Agent Ad · Higgsfield extension in ChatGPT (recreation)

A shot-for-shot rebuild of Higgsfield's ad for its ChatGPT extension (Instagram `Dd66aLqCbO6`, kept at
`Reference-Videos/Higgsfield-ChatGPT-Extension-ad-Dd66aLqCbO6.mp4`): 1920x1080, 24 fps, 75.5 s, the same cut points
(one cut moved, see below). The look is saved as the `higgsfield-motion` project skill (the user's "Higgsfield-Motion" style).

## What is where

| Folder | What it holds |
|---|---|
| `deliver/` | `Agent-Ad-Higgsfield.mp4` (final), `Agent-Ad-Higgsfield_nosound.mp4` |
| `film/` | the editable motion project: `config.js` (every word, name and cut time), `scenes/*.js` (one file per group of code shots), `ui.js` (desktop, cursors, icons, chat lines, captions), `engine.js` (timeline engine), `brand/` (logo files), `media/` (footage frames extracted for code scenes) |
| `assets/sheets/` | reference sheets: character turnaround + expressions, props, car (Seedream 4.5, neutral grey); kitchen table, coffee counter, mountain road (Soul Cinema, empty, three-quarter). `rejected/` keeps the two replaced sheets |
| `assets/clips/` | the Higgsfield live-action clips (Seedance 2.5, 720p, own audio) and `c08b`, the van-removed edit of the cleanup take |
| `assets/brand/` | Higgsfield icon (SVG + 1024 PNG) and glyphs, rebuilt from the vector on higgsfield.ai |
| `audio/` | `music_sfx.wav` (synthesised score + UI sounds), `stem_music_sfx.wav` (ducked), `stem_production.wav` (clip sound and voice), `mix.wav` (final, -14 LUFS), `cues.json` |
| `prompts/` | every Higgsfield prompt and job id |
| `edl.json` | which clip fills each live-action slot, and from where |
| `review/` | comparison sheets against the reference at the same timecodes, clip strips, still checks |

## Footage and motion are separate

- Code shots render from `film/`. Live shots are laid in by `scripts/assemble.py` from `edl.json`; their captions are
  a transparent layer rendered from the film (`?overlay=1`).
- To replace a clip: drop the new file into `assets/clips/` under the same name (or change `edl.json`), then run
  `python scripts/extract_media.py` (only if the clip is shown inside a code scene) and `python scripts/assemble.py`.
- To change text, names, colours or timing: edit `film/config.js`, then `python scripts/render.py` (or name shots to
  patch-render, e.g. `python scripts/render.py s24`), then `python scripts/assemble.py`.

## Build

```bash
python scripts/extract_media.py          # footage frames used inside code scenes
python scripts/render.py                 # motion frames (motion blur around cuts) + caption overlay
node scripts/capture.mjs film/index.html review --cues audio/cues.json
python scripts/sound.py                  # score + UI sounds on the film's own cue frames
python scripts/assemble.py               # picture + sound -> deliver/
```
Preview a frame in a browser: open `film/index.html?t=42.5` (serve the folder or allow file access).
Windows: `capture.mjs` finds Chrome/Edge itself; set `HFT_BROWSER` to override. Uses ffmpeg, Node 22+, Python 3 with numpy and Pillow.

## Deviations from the reference, on purpose

- The close-up / typing cut sits at 15.52 s instead of 15.17 s so "client." is not clipped.
- The chat app's mark is an original stand-in (`film/brand/chat-mark.svg`); swap in an official asset only with the right to use it.
- The car is an original design (the first sheet resembled a real model and was replaced).
- The Higgsfield mark is shown in the export panel header (the brief asked for it there); the push-in is a little gentler than the reference so the mark stays fully in frame.
- The long Genjutsu line is scaled to fit whole instead of running off the edge.
- No whooshes in the sound (house rule); the score is synthesised, so a human mix can replace `audio/music_sfx.wav`.
