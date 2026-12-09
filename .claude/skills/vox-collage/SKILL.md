---
name: vox-collage
description: "Edit a short vertical talking-head video (a reel, Short or TikTok) in the Vox paper-collage style. Hand-builds collage scenes (cut-out stock photos with sticker edges, halftone faces, colour discs, torn paper, taped labels, giant serif words, hand-drawn red marks) that rotate with split and full-face layouts, adds mid-frame captions, a music bed and a few soft sounds, and renders 1080x1920 locally with HyperFrames. Use whenever the user says \"Vox style\", \"collage style\", \"paper cut-out style\", \"edit this like the Vox one\" or \"like Reel-19\", or names a reel to edit in that look. Not the ai-editor style-edit plugin, which only makes icon diagrams."
---

# Vox collage edit

A talking-head reel in, a paper-collage edit out. First built for Reel-19 (`videos/reel-19-vox`), which the user approved
("The vox style looked good. Excellent work"). The measured reference is `creator-teardowns/vox/` (teardown.md, style.json,
sheets/). `example/` holds the Reel-19 page and its stills: open the stills before designing, they are the target look.

**Never use `ai-editor:style-edit` for this.** Its icon diagrams on a beige panel were rejected ("There is no vox style
in it"). Say what the tools can and cannot do before rendering, not after.

Commands run in Git Bash from the project root, `py` for Python, `VPY=` the kit venv (`.venv/Scripts/python.exe` on Windows, `.venv/bin/python` on Mac)
for anything needing pillow or numpy (run it with `-u -X faulthandler`: a native crash otherwise exits 127 with no output).
`SK=.claude/skills/vox-collage`, `W=videos/<name>-vox`.


**Effects library.** Extra tested moves for this style live in `.claude/skills/effects-library` (over-the-shoulder BEFORE/AFTER, tier list, sticker freeze, grade wipe, chat intro, lower third, transitions, safe-zone check). Load that skill when the brief or the user names one; this style's look, captions and sound rules still win. Run its safe-zone check on the snapshots of every reel.

**Creative direction first.** Before building a new video, run the `creative-direction` skill unless an approved
`creative-brief.md` already exists in the project: it sets the single idea, audience, arc and hero moment, and this
skill builds to it. Before delivery, run its director's review (`review/director-review.md`).

## Feedback log (the user asked me to keep learning: add every note here as a rule)

- **Unsplash search is closed (2026-11-14):** `unsplash.com/napi/search` now answers "Authorization required", so
  `search.py`/`pick.py` fail. Use Openverse instead (CC0, public domain, CC BY only; CC BY needs a credit line in
  SOURCES): the working scripts are `videos/gods-warrior-vox/scripts/ov_search.py`, `ov_pick.py` (curl download, then
  scale) and `sheet.py` (PIL contact sheet, because ffmpeg drawtext has no fontconfig on Windows). Openverse throttles
  anonymous use: fetch thumbnails from Flickr/Wikimedia directly, retry on 504. Quality is mixed; statues, hands,
  storms and silhouettes cut out well. Photo cut-outs of white objects on white fail; draw those as SVG.
- **Songs and lyric videos (God's Warrior, 2026-11-14):** no speaker, so every scene is full collage; one scene per
  lyric line (63 in 3 min), captions are the sung words, the song is the only audio (no bed, no SFX, no no-music twin).
  Build the page from a Python scene builder (`videos/gods-warrior-vox/scripts/build.py` + `page.tpl.html`), with
  choruses made by one function with variants. Check supplied lyric timings against a parakeet transcript of the real
  audio: the supplied words.json ran about 2 s late and missed verse 1. When there are no photos of the person, never use a
  stranger's face: draw paper-cut silhouettes (SVG symbols with a cream edge layer and an offset shadow layer).
- **Yellow at low opacity over black turns olive.** Light on dark scenes is cream at 9 to 14%; keep translucent yellow
  for paper or yellow grounds only. Big serif words at 300 px overflow 1080 wide when longer than about 4 letters:
  check every big word's right edge in the stills.

## The look (do not drift from it)

| Thing | Rule |
|---|---|
| Palette | yellow `#FFE600`, blue `#2F7FE0`, paper `#E9E2D0`, cream `#F3EADB`, ink `#1B1B1B`, red `#E8402A`, orange `#F2A20C`. Nothing else. |
| Backgrounds | dark newsprint (ink + faint italic serif headlines at 7.5% cream, rotated -9°), blue blueprint (72 px white grid at 13%), cream paper, flat yellow. Rotate them; never the same twice in a row. |
| Photos | black-and-white cut-outs, duotone ink-to-paper, white sticker edge, soft drop shadow baked into the PNG. The hook face is halftoned (7 px screen) with no sticker edge. Colour comes from the discs and paper, never the photo. |
| Disc | a flat orange or yellow circle behind the main cut-out. |
| Big word | Playfair Display 900 (italic for a soft phrase), 240 to 330 px, sitting BEHIND the cut-outs so they overlap it. One per scene, a word the speaker says. |
| Labels | Space Mono 700 upper case on a yellow or cream rectangle with two tape corners and a hard offset shadow; or text on a torn-paper strip (`tear-*.png`). Slapped on (scale 1.5 to 1, 0.13 s). |
| Hand-drawn | red SVG strokes that draw on: a strike through a word, a circle round a label, an X, an arrow. |
| Polaroid | cream frame, black-and-white still of the speaker, a small yellow tag. |
| Grain | `grain.png` tiled over every collage scene, above all layers. |
| Captions | Inter 800, 64 px, white, upper case, 2 to 3 words, key word yellow, soft dark box. Mid-frame (y 960) on collage and split, y 1215 (under the chin) on full face. |
| Motion | layers slide in from an edge or rise from the bottom (0.3 to 0.4 s, `power3.out`), one after another, each on its word. Every scene pushes in slowly (scale 1 to 1.05-1.08, linear). Hard cuts between scenes. No fades, no bounces. |

Only words and numbers the speaker says go on screen. Never invent a figure or a claim.

## Pace (measured on the references)

- A layout change every 2 to 5 s; Reel-19 had 9 layouts in 21.5 s. A new layer every 0.5 to 1.5 s.
- Three layouts in rotation: **full collage** (hook, showcase lines), **split** (collage in the top half, speaker below),
  **full face** (turn lines such as "We build…", and the call to action), each with one paper prop.
- The finished collage is on screen at 0.0 s: the hook's main layers start at t = 0 with short travel.
- A new clip in the source (scene cut) is a natural place for full face.

## Pipeline

```bash
# 1. Folder, transcript, cuts, head position
mkdir -p $W/src $W/public/img && cp -r $SK/template/* $W/public/
ffmpeg -y -v error -i <video> -vn -acodec pcm_s16le -ar 16000 -ac 1 $W/src/audio.wav
npx hyperframes transcribe $W/src/audio.wav -d $W/src --engine parakeet --json      # word times
ffmpeg -v error -i <video> -vf "select='gt(scene,0.12)',metadata=print:file=-" -an -f null - | grep pts_time
#    head box: frame sheet (fps=1 tile) and read it, or face.py from the ai-editor plugin

# 2. Speaker video: 1080x1920, a keyframe every 30 frames, voice to about -14 LUFS (measure, then set the gain)
ffmpeg -y -v error -i <video> -map 0:v:0 -map 0:a:0 -vf "scale=1080:1920:flags=lanczos,fps=30" -c:v libx264 -crf 14 -preset slow \
  -g 30 -keyint_min 30 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -af "volume=<gain>dB" -c:a aac -b:a 256k -ar 48000 $W/public/input-video.mp4

# 3. Storyboard first (scene, layout, background, big word, cut-outs, labels, each with its word time), then photos
cd $W && py ../../$SK/scripts/search.py "angry man shouting portrait" "vintage toy robot" ...   # 6 thumbs per query
#    tile and READ src/thumbs/row-*.jpg; pick plain-background photos (they cut out cleanly)
py ../../$SK/scripts/pick.py angry=angry-man-shouting-portrait-2 sky=blue-sky-clouds-3 ...     # download + cut-out
#    write src/assets.json (sizes, crops), then:
$VPY -u -X faulthandler ../../$SK/scripts/assets.py                                              # -> public/img/
#    tile public/img/*.png over a blue ground and READ it: fix residue with "crop", re-run

# 4. Build public/index.html from example/reel-19-index.html (same CSS and helpers, new scenes), then
npx hyperframes check public
npx hyperframes snapshot public -o snaps --no-end --describe false --at <one or two times per scene>
#    READ snaps/contact-sheet-*.jpg. Fix, snapshot again. Never render unseen.

# 5. Render, tag, music, verify
PRODUCER_BROWSER_GPU_MODE=hardware NODE_OPTIONS=--max-old-space-size=4096 npx hyperframes render public --video-bitrate 18M --workers 1 -o output-raw.mp4
ffmpeg -y -v error -i output-raw.mp4 -c copy -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +write_colr+faststart output-nomusic.mp4
ffmpeg -y -v error -i output-nomusic.mp4 -i public/music-disco-funk-120bpm-cc0.mp3 -filter_complex \
 "[0:a]asplit=2[voice][sc];[1:a]volume=-7.5dB,afade=t=in:d=0.25,afade=t=out:st=<D-0.55>:d=0.55[bed];[bed][sc]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=300[duck];[voice][duck]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart output-music.mp4
py ../../.claude/skills/youtube-edit/scripts/verify-render.py --render output-music.mp4 --index public/index.html --res 1080x1920
#    tile 6 frames across every layout switch and READ them: no half-black frame, no leftover layer
```

Deliver both `…-vox-collage.mp4` and `…-vox-collage-no-music.mp4` plus a `…-SOURCES.txt` (photo pages and authors,
music, fonts) to the client's `Edited` folder.

## How the page is built (keep these, they were each a bug once)

- **Scenes hide with `opacity`, never `visibility`.** A layer set to `visibility: visible` shows through a hidden
  parent, so every earlier scene's layers piled up over the speaker. `.scene { opacity: 0 }`, `on(sel, t0, t1)` sets 1 then 0.
- **The scene switch and the video move are `tl.set` calls at the same timeline time** (`T.s2`, `T.s3`, …), with each
  host's `data-start` 0.1 s earlier. That keeps the split panel and the shifted speaker on the same frame.
- **Split = move the speaker, do not scale it:** `tl.set('#video-wrap', { y: 660 })` puts source rows 300 to 1260 under
  the seam; the top panel (a 960 px host) covers the rest. Adjust 660 so the hair sits about 60 px under the seam.
- **Full-face push-in** on `#video-zoom` (origin `50% 38%`), 1.0 to 1.07-1.09, reset to 1 at the next switch. The source
  is often 720p: never above about 1.1.
- **Layers** carry class `ly` (hidden until their `slide` / `slap` / `grow` / `draw`), with static rotation passed to
  GSAP as `rotation`, never written as a CSS transform.
- **Captions are one element** painted from a clock proxy tween (`CAPS` array of `[start, end, html]`), so any seek
  shows the right words. Keep each chunk to the words spoken in that window.
- **No CSS filters, blurs, radial gradients or clip-paths:** shadows and outlines are baked into the PNGs, discs are
  `border-radius`, so the heavy-overlay budget stays near zero.
- Lint `text_occluded` on the big word and the newsprint is the point (cut-outs overlap them).
- **Captions never sit on the speaker's face, chin or mouth.** The source often re-frames at its cuts (Reel-18: head 15% larger
  and lower from 7.6 s). Measure hair top and chin in EVERY source clip, place the caption below the worst-case chin, and
  snapshot one captioned frame per clip before rendering. Re-frame per clip with a `tl.set` on the cut frame if needed.
- Keep cut-out faces and labels out of the app zones: top 14%, right 14%, bottom 22%. Decoration may enter them.
- A straight photo edge inside the frame (a shoulder cut by the picture's border) gets covered with a torn strip.

## Sourcing

- **Photos:** Unsplash through its public search JSON, called with plain `curl` (Python's default client gets 401; never
  fake a browser). `search.py` skips Plus/premium photos. Unsplash Licence: commercial use, no credit required; people
  in them are recognisable models, so mention that when the video is an ad.
- **Cut-outs:** `npx hyperframes remove-background`, local. Reflections and soft shadows leave residue: `crop` it off.
- **Music:** CC0 loops through the Openverse audio API (`api.openverse.org/v1/audio/?q=…&license=cc0`, Freesound
  previews). Pick by measurement (steady level, a clear beat near 120 bpm, sound from 0.0 s) and say plainly that it was
  not chosen by ear. The bundled loop is "Disco funk loops 001 simple mix 1" by josefpres (CC0). Bed about 13 dB under
  the voice, ducked, limited.
- **Fonts:** Playfair Display 900 and 900 italic, Inter 800, Space Mono 700 (Open Font License), in `template/fonts/`.
- **Sound:** a soft pop (0.2) on label slaps, a low hit (0.2 to 0.22) on a stamp or the call-to-action tag. No whooshes
  (the user's saved taste). Fewer than ten in a 20 s reel.

## Report with every delivery

What each scene shows and when; that the music was picked by measurement; the photo licence note; the source
resolution; anything deliberately overlapped. The edit is checked from stills and frame strips, not watched or heard:
say so.
