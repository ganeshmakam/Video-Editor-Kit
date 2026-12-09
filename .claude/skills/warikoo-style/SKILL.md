---
name: warikoo-style
description: "Edit a short vertical talking-head video (a reel, Short or TikTok) in the Ankur Warikoo style. Full-face hook with a giant title in the top third, a four-frame zoom-blur into a bordered face card at the top, and below it ONE premium motion graphic that only grows as he speaks (gold for what is being said, green for good, red for bad), with small sentence-case captions inside the face card, a quiet music bed and soft clicks. Hand-built and rendered 1080x1920 locally with HyperFrames. Use whenever the user says \"Warikoo style\", \"Ankur Warikoo style\", \"like Reel-18\", \"the face card with the graphic below\" or asks for a premium data-graphic explainer look on a reel. Not the ai-editor style-edit plugin, which only makes icon diagrams."
---

# Warikoo-style edit

A talking-head reel in; a face card on top and one growing graphic below out. First built for Reel-18
(`videos/reel-18-warikoo`), which the user approved ("Rest all was excellent") after one fix: the captions were on his
face. The measured reference is `creator-teardowns/ankur-warikoo/` (teardown.md, style.json, sheets/). `example/` holds
the Reel-18 page and stills: open the stills before designing.

**Never use `ai-editor:style-edit` for this.** The user asked for "professional level" motion graphics, "not just some
boxes and arrows". Say what the tools can and cannot do before rendering.

Commands run in Git Bash from the project root, `py` for Python,
`VPY=` the kit venv (`.venv/Scripts/python.exe` on Windows, `.venv/bin/python` on Mac) for pillow or numpy (run it with `-u -X faulthandler`).
`SK=.claude/skills/warikoo-style`, `W=videos/<name>-warikoo`.


**Effects library.** Extra tested moves for this style live in `.claude/skills/effects-library` (over-the-shoulder BEFORE/AFTER, tier list, sticker freeze, grade wipe, chat intro, lower third, transitions, safe-zone check). Load that skill when the brief or the user names one; this style's look, captions and sound rules still win. Run its safe-zone check on the snapshots of every reel.

**Creative direction first.** Before building a new video, run the `creative-direction` skill unless an approved
`creative-brief.md` already exists in the project: it sets the single idea, audience, arc and hero moment, and this
skill builds to it. Before delivery, run its director's review (`review/director-review.md`).

## Feedback log (the user asked me to keep learning: add every note here as a rule)

- (add notes as they come; earlier notes are already folded into the rules below)

## The format (from six of his Shorts, median 5.5M views)

| Beat | Rule |
|---|---|
| Hook, 0 to about 2.7 s | Face full frame. Giant title in the top third by 0.5 to 1.0 s: two or three words, Montserrat 900, the key word gold, with one small sticker (a flag, an icon). A dark top gradient keeps it readable. |
| Transition | Zoom-blur push into the face over 4 frames (scale 1 to 1.5 about the face, blur 0 to 16 px, 0.14 s), landing on the split layout. Place it in a gap between phrases. |
| Body | Face card at the top (thin white border, 20 px radius), the graphic in the area below on near-black with a faint dot grid and one soft glow. |
| The graphic | **One graphic, and it only grows.** Nothing is swapped out. Blank placeholders appear at the transition so the viewer sees how many parts are coming; each spoken point fills or adds one element; by the last line the whole picture is on screen. A new element every 1.5 to 3 s. |
| Colour | Gold `#F2B10C` marks what is being said now and settles to white when the next thing lands. Green `#179417` is the good outcome, red `#FF4B3E` / `#D01919` the threat or loser. Background `#0D0F12`, cards `#161A20`. |
| Type | Montserrat 900 titles and values, 800 labels in spaced caps, 600 captions. Poppins 800 is available for big numbers. |
| Motion | Short slide-up fades (0.4 to 0.5 s, `power3.out`), stamps (scale 1.7 to 1, 0.22 s) with one expanding ring, lines that draw, bars that grow, counters that roll. No bounce, no spin, no shake. |
| Camera | No punch-ins on the face, no B-roll, no cutaways. The edit lives in the graphic. |
| Close | The last line completes the graphic. A call to action is one more element of it (a comment bar that types the keyword). |

His videos run on numbers: a chart, a table, a timeline. **When the script has numbers, the graphic is that chart**,
built value by value, in full digits, only the figures he says. **When it has none** (Reel-18), build a system graphic
about the subject instead: Reel-18 used an "identity file" (a FACE tile with a tracking mesh and scan line, a VOICE tile
whose bars follow his real audio level, two law cards with photos, a red row of fakes, a status pill that changes
state). Never invent a figure, a chart or a claim. A label he did not say must be neutral, and gets named in the report.

## Captions never sit on the face

This was the one note on Reel-18. **The source often re-frames at its cuts** (there, the head was about 15% larger and
lower from 7.6 s, and changed again at 13.5 s), so a caption that clears the chin in the first clip lands on the mouth
later.

- Find the scene cuts first. Measure hair top and chin in EVERY source clip (a gridded frame per clip).
- Make the card tall enough to show the collar, and put the caption there: Reel-18 uses a 806x620 card with the caption
  centred 576 px down it.
- Re-frame each clip so the face holds one size and place: one `tl.set('#video-zoom', { y: … })` per cut, on the cut
  frame minus 0.003 s.
- Before rendering, snapshot one captioned frame from every source clip and look at chin against caption.

In the hook the caption is a dark rounded box low on the chest (y about 1440).

## Pipeline

```bash
# 1. Folder, transcript, cuts, loudness, head position per clip
mkdir -p $W/src $W/public/img && cp -r $SK/template/* $W/public/
ffmpeg -y -v error -i <video> -vn -acodec pcm_s16le -ar 16000 -ac 1 $W/src/audio.wav
npx hyperframes transcribe $W/src/audio.wav -d $W/src --engine parakeet --json
ffmpeg -v error -i <video> -vf "select='gt(scene,0.12)',metadata=print:file=-" -an -f null - | grep pts_time
#    one gridded frame per source clip, then READ it:
ffmpeg -y -v error -ss <t> -i <video> -vf "scale=1080:1920,drawgrid=w=1080:h=100:t=2:c=yellow@0.6,drawgrid=w=180:h=1920:t=2:c=cyan@0.5,scale=360:640" -frames:v 1 $W/src/grid-<t>.png

# 2. Speaker video (1080x1920, keyframe every 30 frames, voice to about -14 LUFS) and the voice envelope
ffmpeg -y -v error -i <video> -map 0:v:0 -map 0:a:0 -vf "scale=1080:1920:flags=lanczos,fps=30" -c:v libx264 -crf 14 -preset slow \
  -g 30 -keyint_min 30 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -af "volume=<gain>dB" -c:a aac -b:a 256k -ar 48000 $W/public/input-video.mp4
cd $W && $VPY ../../$SK/scripts/envelope.py

# 3. Storyboard: the hook title, the transition time, then a table of (time, spoken words, element added, colour state).
#    Photos only where the graphic names a place or thing (Reel-18: Nyhavn, the Capitol, a vinyl record):
py ../../$SK/scripts/search.py "us capitol building" ...      # then tile and READ src/thumbs/row-*.jpg
py ../../$SK/scripts/pick.py skycapitol=us-capitol-building-3 vinyl=vinyl-record-top-view-3
#    (a name starting with "sky" is kept as a photo; anything else is cut out). Crop and size them into public/img/.

# 4. Write src/index.template.html from example/reel-18-index.template.html (same CSS and helpers, new graphic), then
py ../../$SK/scripts/build.py
npx hyperframes check public
npx hyperframes snapshot public -o snaps --no-end --describe false --at <hook, transition, each element, each source clip>
#    READ the sheet at full size. Text must read on a phone: values 38 px or more, labels 20 px or more.

# 5. Render, tag, music, verify
PRODUCER_BROWSER_GPU_MODE=hardware NODE_OPTIONS=--max-old-space-size=4096 npx hyperframes render public --video-bitrate 18M --workers 1 -o output-raw.mp4
ffmpeg -y -v error -i output-raw.mp4 -c copy -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +write_colr+faststart output-nomusic.mp4
ffmpeg -y -v error -i output-nomusic.mp4 -i public/music-chill-hip-hop-cc0.mp3 -filter_complex \
 "[0:a]asplit=2[voice][sc];[1:a]volume=-18dB,afade=t=in:d=0.3,afade=t=out:st=<D-0.6>:d=0.6[bed];[bed][sc]sidechaincompress=threshold=0.05:ratio=2.5:attack=20:release=300[duck];[voice][duck]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89:level=disabled[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart output-music.mp4
py ../../.claude/skills/youtube-edit/scripts/verify-render.py --render output-music.mp4 --index public/index.html --res 1080x1920
#    then READ frames from the RENDER, not only snapshots: the transition frames, both sides of each source cut, and
#    the face card every 1.3 s (crop=1080:760:0:60).
```

Deliver `…-warikoo-style.mp4`, `…-warikoo-style-no-music.mp4` and `…-SOURCES.txt` to the client's `Edited` folder.

## How the page is built (each of these was a bug or a hard-won number)

- **The speaker is one element that changes shape.** `#video-wrap` is the full frame for the hook, then
  `tl.set` to `left 137, top 96, width 806, height 620, border 3, radius 20` at `T`; `#video-zoom` (origin `0 0`) goes to
  scale 0.745 with a `y` per source clip. A 9:16 source cannot fill a true 16:9 card with the whole head in it, so the
  card is squarer than his.
- **The graphic is one layer** (`#gfx`), shown with `opacity` at `T`, scaled 0.9 and moved down 100 px as a block. Its
  parts carry class `el` (opacity 0 until their tween). Keep it above the bottom fifth of the frame, where the apps draw
  their caption and buttons.
- **Two tweens on one element's opacity must not overlap.** A placeholder fading to 0.5 and its "fill" fading to 1
  overlapped by 0.3 s: snapshots (seeks) looked right, the render left the card dim. Finish the first before the second
  starts, and always check rendered frames.
- **`alimiter` adds gain unless `level=disabled`.** Without it the mix came out 1 dB louder and the bed far louder than
  set. Bed about 21 dB under the voice (`volume=-18dB` on the bundled loop), final loudness about -14 LUFS.
- **Voice bars** read `ENV` (the envelope, one value per frame) from the same clock proxy that paints the captions, so
  any seek shows the right bars and words. Captions swap in place with no animation.
- **Status pill:** stacked spans cross-fade while the pill's background changes; white text on green needs the darker
  green `#179417` to pass contrast.
- **Typing** (the comment bar) is one proxy tween writing `slice(0, n)`, with the typing sound for exactly that time.
- The zoom-blur is the only CSS filter in the page. Glows are `box-shadow`; the background uses two radial gradients.

## Sound

Voice-forward. A quiet bed, soft clicks (0.22 to 0.3) as elements land, a pop (0.2) on a stamp, typing on typed text.
No whooshes (the user's saved taste). The bundled bed is "Chill Hip-Hop Beat" by bdazzle (CC0, Freesound); other CC0
loops come from the Openverse audio API. Music is picked by measurement, not by ear: say so, and always deliver the
no-music twin.

## Report with every delivery

A table of time, spoken words and what the graphic adds; where a label goes beyond his words; that the mesh or any
similar detail is decorative if it is; the music note; the source resolution. The edit is checked from stills and
rendered frames, not watched or heard: say so.
