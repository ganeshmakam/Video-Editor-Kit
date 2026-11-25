---
name: whiteboard-split
description: "Edit a short vertical talking-head reel as a split-screen whiteboard explainer, first built for Reel-3. Top half is a glossy whiteboard on a wall where every shape and handwritten word is drawn stroke by stroke as the speaker says it, by a floating marker with no hand, the camera travelling across one long board and pulling back at the end to show the whole lesson; bottom half is the speaker, framed per source clip; every word captioned on the seam; a marker sound for every stroke. Hand-built and rendered 1080x1920 locally with HyperFrames. Use whenever the user says \"whiteboard\", \"whiteboard explainer\", \"white board style\", \"split screen with the explainer on top\", or \"like Reel-3\"."
---

# Whiteboard split edit

A talking-head reel in; a whiteboard explainer on top and the speaker below out. First built for Reel-3
(`videos/reel-3-whiteboard`). The board's rules come from the Whiteboard Explainer style in the lemo-opuscar library
(`~/lemo-opuscar/styles/whiteboard/STYLE.md`): read it once per edit. `example/` holds the Reel-3 scene file and two
frame strips of the render (the drawing, the camera pans, the pull-back): look at them before designing.

**Effects library.** Extra tested moves for this style live in `.claude/skills/effects-library` (over-the-shoulder BEFORE/AFTER, tier list, sticker freeze, grade wipe, chat intro, lower third, transitions, safe-zone check). Load that skill when the brief or the user names one; this style's look, captions and sound rules still win. Run its safe-zone check on the snapshots of every reel.

**Creative direction first.** Before building a new video, run the `creative-direction` skill unless an approved
`creative-brief.md` already exists in the project: it sets the single idea, audience, arc and hero moment, and this
skill builds to it. Before delivery, run its director's review (`review/director-review.md`).

## Feedback log (the user asked me to keep learning: add every note here as a rule)

- (none yet for this style)

## The look

| Thing | Rule |
|---|---|
| Layout | 1080x1920. Top 960: the whiteboard on a warm wall. Bottom 960: the speaker. A soft shadow on the seam. |
| Speaker | One `tl.set` on `#video-zoom` per source clip, on the cut frame minus 0.003 s, so the hair sits about 105 to 120 px under the seam in every clip. Never scale it below full width. |
| Captions | Every word, 2 to 4 at a time, Plus Jakarta Sans 800 at 52 px, white in a marker-black (`#23262C`) pill centred on the seam (y 960), keyword in light purple `#C7B6FF`. It sits above his hair, never on the face. |
| Board | Warm white gradient, aluminium frame and pen tray, faint ghost words and circles of old lessons at 7%, a glossy diagonal sheen that drifts slower than the camera. |
| Ink | Three colours, each with one meaning for the whole reel: black `#23262C` for things and structure, blue `#2A5CB3` for process and labels, the client's accent (e.g. purple `#7C5CFF`) for the thing that matters. Ink at 0.94 with multiply blending, 8 px strokes. |
| Strokes | Resampled with a slow hand wobble; circles start at an angle and overlap past closure; rectangles are four strokes with corner overshoot; arrows are a curve plus a two-stroke head. Drawn in order, each on the word it illustrates. |
| Writing | Kalam 700 revealed letter by letter as the pen passes. (Not true single-stroke lettering: say so.) |
| Marker | No hand, no cursor. A floating marker (white barrel, cap and band in the ink colour, felt nib) whose nib sits on the stroke being drawn; it lifts with a growing shadow between close strokes and parks off the view during pauses. |
| Camera | One long board of three 1080x960 regions side by side (plus a strip below). Region 1 for the problem, 2 for the method, 3 for the result. Between regions the pen draws an arrow and the camera rides it (0.55 s ease-in-out). The last line pulls back (scale about 0.31) to the whole board on the wall, and the final words are written large under it. |
| Sound | A marker sound for every stroke, cut to its length (writing for text, line strokes for shapes, from three CC0 Freesound recordings in `template/snd/`), plus a quiet music bed about 18 dB under the voice. |

## Writing the scene

The scene is a Python list of events (`example/reel-3-scene.py`): `ev(t0, t1, kind, colour, **params)` in board
coordinates, and `CAM` keyframes `[t0, t1, x, y, scale]`. Kinds: text, line, poly, circle, arc, rect, arrow, cross,
figure (stick person), dots, wave (sound arcs), loop (circular arrow), bubble (speech), lines (ruled lines), target,
bolt, grid, ticks, bracket.

- **One drawing per spoken idea**, the simplest geometry that carries it (a face for "face", sound arcs for "voice", a
  document for "prompt", a target for "ideal client", a calendar for "a month"). Time each event to its word from the
  transcript.
- **Only his words and numbers are written.** Any label that is your phrasing gets named in the report.
- Keep everything that must be read below board y 300 (the app's top bar covers the top 269 px of the frame) and above
  y 900 (the caption pill).
- The pen can only be in one place: events must not overlap in time.
- A setback is a big X in the accent colour; a number that matters is the accent colour and large.

## Pipeline

```bash
SK=.claude/skills/whiteboard-split; W=videos/<name>-whiteboard
mkdir -p $W/src/snd $W/public && cp -r $SK/template/fonts $SK/template/gsap.min.js $SK/template/hyperframes.json $W/public/ \
  && cp $SK/template/index.template.html $W/src/ && cp $SK/template/snd/*.mp3 $W/src/snd/ && cp $SK/scripts/build.py $W/src/
# transcript (word times), scene cuts, and one gridded frame per source clip (hair and chin y in each)
ffmpeg -y -v error -i <video> -vn -acodec pcm_s16le -ar 16000 -ac 1 $W/src/audio.wav
npx hyperframes transcribe $W/src/audio.wav -d $W/src --engine parakeet --json
ffmpeg -v error -i <video> -vf "select='gt(scene,0.12)',metadata=print:file=-" -an -f null - | grep pts_time
# speaker video at 1080x1920, voice to about -14 LUFS
ffmpeg -y -v error -i <video> -map 0:v:0 -map 0:a:0 -vf "scale=1080:1920:flags=lanczos,fps=30" -c:v libx264 -crf 14 -preset slow \
  -g 30 -keyint_min 30 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -af "volume=<gain>dB" -c:a aac -b:a 256k -ar 48000 $W/public/input-video.mp4
# write src/scene.py (from the example), then in src/index.template.html set: D, CUT1/CUT2, the per-clip
# '#video-zoom' y values, the CAPS list and the composition id. Then:
cd $W && python src/build.py          # public/index.html + src/marker.wav (one sound per stroke)
npx hyperframes check public          # text_occluded on the board is a false alarm (the video panel sits under it)
npx hyperframes snapshot public -o snaps --no-end --describe false --at <one per spoken idea, both pans, the pull-back>
# render, then mix: voice +1 dB, marker track (+1.5 dB, highpass 180 Hz), then the ducked bed; alimiter level=disabled
PRODUCER_BROWSER_GPU_MODE=hardware NODE_OPTIONS=--max-old-space-size=4096 npx hyperframes render public --video-bitrate 18M --workers 1 -o output-raw.mp4
```

The mix commands are in the Reel-3 run (`videos/reel-3-whiteboard`): voice and `src/marker.wav` into
`output-nomusic.mp4`, then the bed at -18 dB with sidechain ducking into `output-music.mp4`, then `verify-render.py`.
Deliver `…-whiteboard.mp4` and `…-whiteboard-no-music.mp4` to the client's `Edited` folder.

## How the page is built (each of these was a bug once)

- **One clock paints everything**: ink progress, the camera transform, the pen position and the captions all come from
  one proxy tween's `onUpdate`, so any seek draws the right frame. The camera is computed in the painter from `CAM`, not
  tweened, so the pen's park point can follow it.
- **Strokes not yet started are `visibility: hidden`.** With round line caps, a zero-length dash still paints a dot;
  without this the board was covered in stray dots before anything was drawn.
- Each stroke uses its real length for `stroke-dasharray` (from `getTotalLength()`), and the pen point comes from
  `getPointAtLength` on the same path, so the nib stays on the line.
- Letter positions for the pen come from `getExtentOfChar`, read lazily once the font has loaded.
- Text events rotate a degree or so at random; strokes use a seeded random so every render is identical.

## Report with every delivery

A table of time, spoken words and what is drawn; every label that is your phrasing; that the handwriting is a font
revealed letter by letter; the music and marker-sound note; free disk space if low. The edit is checked from stills
and rendered frames, not watched or heard: say so.
