---
name: marc-style
description: "Edit a short vertical talking-head video (a reel, Short or TikTok) in the Marc style (@tenfoldmarc), the \"floating UI cards and kinetic captions\" look. The speaker stays full screen the whole time; small animated pieces of product interface, phone cards, real website screenshots and brand logos float around him; giant numbers and a wall of video cards sit BEHIND his head using a cut-out of the speaker; every word is captioned in lower case, building word by word on his chest with the keyword in pale yellow. Hand-built and rendered 1080x1920 locally with HyperFrames. Use whenever the user says \"Marc style\", \"tenfoldmarc style\", \"like Reel-1\", \"floating cards\", \"the Claude-edited look\" or asks for cards and words behind the head on a reel. Not the ai-editor style-edit plugin."
---

# Marc-style edit

A talking-head reel in; a full-screen speaker with floating animated cards, depth and kinetic captions out. First built
for Reel-1 (`videos/reel-1-marc`). The measured reference is `creator-teardowns/tenfoldmarc/` (teardown.md, style.json,
sheets/). `example/` holds the Reel-1 page, an overview of the render and two full-size frames showing the depth: look
at them before designing.

**Never use `ai-editor:style-edit` for this.** Say what the tools can and cannot do before rendering.

Commands run in Git Bash from the project root. `python` for Python (`python3` is a stub here),
`VPY=` the kit venv (`.venv/Scripts/python.exe` on Windows, `.venv/bin/python` on Mac) for faster-whisper, pillow or numpy.
`SK=.claude/skills/marc-style`, `W=videos/<name>-marc`. Check free disk first (`df -h /c`): the machine runs close to full.


**Effects library.** Extra tested moves for this style live in `.claude/skills/effects-library` (over-the-shoulder BEFORE/AFTER, tier list, sticker freeze, grade wipe, chat intro, lower third, transitions, safe-zone check). Load that skill when the brief or the user names one; this style's look, captions and sound rules still win. Run its safe-zone check on the snapshots of every reel.

**Creative direction first.** Before building a new video, run the `creative-direction` skill unless an approved
`creative-brief.md` already exists in the project: it sets the single idea, audience, arc and hero moment, and this
skill builds to it. Before delivery, run its director's review (`review/director-review.md`).

## Feedback log (the user asked me to keep learning: add every note here as a rule)

- **A word behind the head must still be readable (client testimonial, 2026-11-03):** a 300 px CONFIDENT centred behind her head read "CONF…T"; the user flagged it as hidden. Put the giant word in the open space beside the head (left/right of the hair) so the whole word reads, letting at most the last letter tuck behind the hair for depth. Check the full word is legible at the snapshot.
- **No system emoji (client testimonial, 2026-11-03):** emoji in chat bubbles, face rows and slider ends looked cheap. Draw faces, hearts and icons as simple flat SVGs in the client colour (blue circle, white eyes, a mouth that changes from flat to smile).

- **On-screen text never appears all at once (creator client, 2026-11-03):** a first pass put the hook and the offer line on screen as static boxes; the user asked for Marc kinetic motion: "the whole text should not appear at one go". Even for a text-only reel (no speech), build each line word by word with the three sizes, keywords punching in, and let the call to action arrive last. When the source has burned-in text, cover it with Marc near-black cards that are already in place on the frame the old text appears, then build the new words inside them. Built in `videos/creator-diwali`.
- **Approved: Reel-4 "One day" (coaching client, 2026-11-10, "Looks good").** First approval on a second video for the same client, so the skill now holds up beyond Reel-1. What worked: a big word above the hair in the hook, a checklist that ticks his process, ONE hero freeze with nothing else on screen, the grade wipe for "we handle everything", the orbit of his own videos, and a platform dock to end. Only two library effects, each chosen for what he says. Reference build: `videos/reel-4-marc`.
- **Caption keywords in the client's brand colour, not Marc yellow (coaching client, Reel-4, 2026-11-10):** "use the brand colors for the captions instead of the yellow". Use the client's brand colour for keyword and hero words (e.g. purple `#7C5CFF`, with a faint light edge in the text-shadow so it holds on dark footage). Change every other yellow accent to match (giant word, highlighted cell, tag pill with white text, card borders, counter, orbit-card bars), so the reel has one accent colour. `#F5E37A` is only the default when the client has no brand colour.
- **Never end on the last spoken word (Reel-4, 2026-11-10):** "The video seems to end abruptly, can you add something as the last frame, may be follow Us". When the script has no call to action, add a 2 s end card. Hold the last frame (`tpad=stop_mode=clone:stop_duration=2` plus `apad`) and dim it with a gradient. A cream profile card goes on the chest (his face still in a brand-colour ring, brand name, real domain). A cursor taps a brand-colour Follow button, which flips to a dark "✓ Following". Below it, "follow for more" builds word by word with the keyword in brand colour. Keep the last graphic (the platform dock) lit above. Never invent a social handle: use one from the client folder or site, otherwise the domain. Code: `videos/reel-4-marc` (section 8).
- **Introduce the speaker in the first seconds, with the name behind him (clinic client, 2026-11-12):** "starting few seconds, let his name card come and then go, or put his name behind him but completely visible". For an expert or doctor, open with the name on the wall behind the head: the brand line, then the name in two lines in the brand's serif, then the credentials pill. It sits in the open space above the hair, so every letter reads and the cut-out only adds depth. Each line rises out of a mask (0.1 to 0.7 s), it holds about 2.5 s, then lifts away before the hook graphic. This replaces a later lower third: introduce him once. For a 16:9 source, extend the plain backdrop upward (scale 1.2, `fillborders=mode=smear`) so there is room above the head. Code: `videos/clinic-story/public/index.html` (section 1a).
- (add notes as they come; earlier notes are already folded into the rules below)
- **The "playing small" frame (user's favourite, 2026-10-23: "learn that for our future"):** when the speaker admits smallness or a low point, the WHOLE video frame shrinks into a dark stage (scale ~0.62, rounded white edge, saturate ~0.25), shrinks further on the sharpest line (~0.4, near grey), then snaps back to full frame and colour on the turn line with rings of brand light and the music returning. Clear every other graphic around it. Code: `videos/testimonial-1/src/index.template.html`.
- **Graphics must be dynamic, not parked in one box (client testimonial, v1 note):** "it feels like it's waiting for the next one and it's all happening in just one blue box". Vary where each idea lives (behind the head with the cut-out, beside the head, orbiting, full frame), keep everything moving while on screen, and hand one idea to the next. Borrow Marc devices: orbit, giant words behind the head, floating cards, cursor clicks.
- **Rejected devices (client testimonial, v1):** a scribbled knot ("looks odd"), audio waveforms as a metaphor ("irrelevant"), a big lone "?" ("sloppy"), push/hype as small struck chips ("no proper motion"). Growth ideas ("ramp it up") show a growth curve, never a progress bar.
- **Kinetic type must look designed, not like captions (client testimonial, 2026-10-23):** the first pass (every word same size, rising in) read as captions. Use three sizes in one phrase (connectors ~46 px, words ~72 px, keywords ~118 px in the brand colour), keywords punch in from a blur with an underline sweep, words rise with a small tilt, the phrase scales up ~3.5% while on, and words fly out staggered.
- **Lists of qualities get a checklist, not an orbit (client testimonial, v2):** ONE ITEM PER ROW, stacked one below the other, never two side by side (the user, 2026-10-23: "it should be one below the other, not two in a row"). The card grows one row at a time, each box filling and ticking on its word. Never show an empty card waiting for rows.
- **A strike-through crosses the middle of the whole word** at x-height (check a full-size crop), thick, with clear space before the word.
- **Kinetic typography instead of plain captions (client testimonial, 2026-10-23):** asked for in place of captions, "keep the brand colors". Every word still shown, as phrases of up to two lines that build word by word (rise from a mask), keywords larger in the brand colour, phrase lifts away when the next starts; cleared entirely for the hero line. Built in `videos/testimonial-2`.
- **Testimonials are calm (client testimonial, 2026-10-19):** the user said a testimonial "should not have too much of things going on". One card group at a time, each arriving on the word that names it and holding for several seconds; entrances 0.55 s `expo.out`, not 0.24 s; one simple orbit (4 pieces, one lap, then they settle as chips); one depth moment on the hero line; no giant numbers or invented figures. Built in `videos/testimonial-4` (Marc + Motion-Design blend, 16:9 because the source was landscape).

## The style (measured on three of his reels)

| Thing | Rule |
|---|---|
| Speaker | On screen 100% of the time, full frame. Graphics sit over, beside or behind him; nothing replaces the footage. |
| Cards | One card or cluster per sentence, showing the thing being named as a small piece of product UI. Two skins: cream `#F6F1E7` with dark text, and near-black `#141416` with a faint white border. Radius 24, soft drop shadow, a 3D tilt of a few degrees. |
| Cards move inside | Rows tick, counters roll, bars shrink, a cursor clicks, a comment types. Something changes about every half second. |
| Card entrance | Flies in and settles in 7 frames (0.24 s, `power3.out`, from scale 0.42). Exit in 3 frames, or cut with the shot. On screen 0.2 to 0.5 s before the word that names it. |
| Depth | Giant numbers and a wall of phone cards sit behind his head and shoulders. Needs the speaker cut-out (below). Two or three depth moments per reel. |
| Captions | EVERY spoken word. Lower case, Inter Tight 800, 94 px, tracking -0.035em, white, soft dark shadow, no box. Builds one word at a time on the spoken word, 2 to 5 words on up to 2 lines, then clears. Keyword in pale yellow `#F5E37A`, about one phrase in three. One or two hero words per reel at 128 to 158 px in yellow. |
| Caption position | On the chest, below the chin in every source clip. It moves to the top of the frame only when a card takes the chest (the comment sheet). |
| Transitions | Hard cuts. At most one of each accent per reel: a blur dip into a new shot (5 frames), a white flash line (4 frames), a spotlight dim (8 frames). |
| Camera | Rare. One slow push (1.0 to 1.07) at most. No punch-in on every cut. |
| Close | Comment-keyword call to action with a typed-comment sheet. |
| Audio | About -14 LUFS. A quiet bed 15 to 19 dB under the voice that lifts on the showcase moment. Soft low hits on cuts and big numbers, soft clicks on ticks. No whooshes. |

He changes location at every sentence. A single-location clip (Reel-1) has to lean on the cards and effects instead:
say so in the report.

## Where things go in the frame (1080x1920)

Measure hair top, chin and head left/right in EVERY source clip first (gridded frames); the source re-frames at its cuts.

| Zone | Use | Reel-1 numbers |
|---|---|---|
| Top strip, above the hair | Wide cards up to 960 px: a logo row, a browser card, a site quote, a chart | y 104 to about 400 |
| Beside the head | Tall narrow cards and phone cards, 264 to 330 px wide | left x 20 to 350, right x 770 to 1060, y 480 to 1050 |
| Behind the head | Giant numbers (top edge about 215 to 240, so the hair overlaps the bottom of the digits and every digit still reads), the phone-card wall | inside `#behind` |
| Chest | Captions, top at 1172 / 1242 / 1222 for the three Reel-1 clips (always at least 70 px under the chin) | |
| Chest, call to action only | The comment sheet (y 1250 to 1550), with the captions moved to y 112 | |

Rules that came from mistakes:
- **A card never crosses the face on its way in.** Top-strip cards drop in from above (`dy: -300`), side cards come from
  the body centre outward. A card flying up from below crossed his face for 3 frames.
- **Captions never sit on the face, chin or mouth**, in any clip.
- A giant number directly behind the head loses its middle digits; keep it mostly above the hair.

## The orbit (the user's favourite Marc move: use it for logos and for a set of videos)

Pieces circle him on an ellipse, large in front of his chest and small and dimmed behind his head. The user asked for
this on Reel-1 after a static logo row and a static wall ("I want the logos to circle the character as in the marc
style reference videos"). `makeOrbit` / `paintOrbits` in `example/reel-1-index.template.html` is the working engine.

- Each piece exists twice: one copy in `#orb-back` (inside `#behind`, under the cut-out, with a 36% dark shade) and one
  in `#orb-front` (a host above the cards). Per frame, `sin(angle) > 0` shows the front copy, otherwise the back copy;
  scale runs from `sBack` (about 0.6) to `sFront` (1.0 to 1.15) with the same sine. The cut-out must be on for the
  whole orbit window.
- Positions come from a clock proxy on the timeline, not from tweens, so any seek draws the right frame.
- **Keep it off the face:** centre the ellipse at about chin height (Reel-1: logos cx 540, cy 852, rx 452, ry 292;
  phone cards cy 1012, rx 440, ry 402), so front pieces cross the collar and chest and back pieces pass behind the
  head. Pieces start at 72% of the radius and fade in over 3 frames; starting at the centre put them on his mouth.
- One lap in 2.7 to 2.9 s. Move the captions out of the way while it runs: lower (y 1278) under the logo orbit, to the
  top (y 112) under the phone-card orbit.
- No other card in the side zones during an orbit, and keep the footage scale at 1 (a zoom would split the two layers).
- **Creator Shorts for the video orbit:** when the user asks for well-known creators, list each channel's Shorts with
  `yt-dlp --flat-playlist --playlist-end 30 -j https://www.youtube.com/@<handle>/shorts`, take the most viewed, and
  fetch the vertical thumbnail `https://i.ytimg.com/vi/<id>/oar2.jpg`. Look at each one (the top Short may not show the
  creator). Put the handle on the card and list the links in SOURCES. These are other people's thumbnails, used
  without a licence: say so in the report, and that they are shown next to the client's claim.

## What to put on the cards

- **Only what he says.** Counters land on the spoken number. Cards for ideas without numbers (courses, posting, weekly
  time) show the idea with bars and skeleton lines, never an invented figure.
- **Real website screenshots** when he names or describes the product: capture at double resolution with Chrome
  (`chrome --headless=new --force-device-scale-factor=2 --window-size=1920,5400 --virtual-time-budget=12000
  --screenshot=tall.png <url>`), crop the section, show it in a browser card with the bare domain, and animate
  something on it (a cursor click, a highlighter sweep over the sentence that proves his claim).
- **Logos** when he names a brand or the user asks for them: Simple Icons (`cdn.simpleicons.org/<slug>`, or
  `cdn.jsdelivr.net/npm/simple-icons@13/icons/<slug>.svg` for marks dropped later, such as OpenAI and Canva). When he
  only says a category ("AI tools"), specific logos imply those specific brands: flag it in the report.
- **His own footage as props:** stills of him for the video wall, a short muted clip of him in a phone card for "clone".
- **Initials in a gradient circle** for a named person. Never a stock face presented as a real, named person.

## Pipeline

```bash
# 1. Folder, transcript, cuts, loudness, gridded frames per clip
mkdir -p $W/src $W/public/img && cp -r $SK/template/* $W/public/ && mv $W/public/logos $W/src/logos
ffmpeg -y -v error -i <video> -vn -acodec pcm_s16le -ar 16000 -ac 1 $W/src/audio.wav
npx hyperframes transcribe $W/src/audio.wav -d $W/src --engine parakeet --json     # word times
#    any odd word: a second opinion from faster-whisper on that 3 s window; name the doubt in the report
ffmpeg -v error -i <video> -vf "select='gt(scene,0.12)',metadata=print:file=-" -an -f null - | grep pts_time
ffmpeg -y -v error -ss <t> -i <video> -vf "scale=1080:1920,drawgrid=w=1080:h=100:t=2:c=yellow@0.6,drawgrid=w=180:h=1920:t=2:c=cyan@0.5,scale=360:640" -frames:v 1 $W/src/grid-<t>.png

# 2. Speaker video, and the cut-out of the speaker for depth (about 0.7 s a frame on this machine: run it in the background)
ffmpeg -y -v error -i <video> -map 0:v:0 -map 0:a:0 -vf "scale=1080:1920:flags=lanczos,fps=30" -c:v libx264 -crf 14 -preset slow \
  -g 30 -keyint_min 30 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -af "volume=<gain>dB" -c:a aac -b:a 256k -ar 48000 $W/public/input-video.mp4
ffmpeg -y -v error -i <video> -an -vf "fps=30" -c:v libx264 -crf 12 -g 15 $W/src/matte-src.mp4
npx hyperframes remove-background $W/src/matte-src.mp4 -o $W/public/subject-matte.webm

# 3. Storyboard: one row per sentence (time, words, card, zone, what moves inside, depth yes/no). Then assets:
#    site crops into public/img/, stills of him (ffmpeg -ss), a short muted clone clip, logos into src/logos/.

# 4. Write src/index.template.html from example/reel-1-index.template.html, then
cd $W && python ../../$SK/scripts/build.py          # injects the logo paths
npx hyperframes check public
npx hyperframes snapshot public -o snaps --no-end --describe false --at <one or two times per sentence, every clip>
#    READ the sheets. Cards readable on a phone, captions under the chin in every clip, nothing on the face.

# 5. Render, level, music, verify
PRODUCER_BROWSER_GPU_MODE=hardware NODE_OPTIONS=--max-old-space-size=4096 npx hyperframes render public --video-bitrate 18M --workers 1 -o output-raw.mp4
ffmpeg -y -v error -i output-raw.mp4 -c:v copy -af "volume=1.0dB,alimiter=limit=0.89:level=disabled" -c:a aac -b:a 256k \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +write_colr+faststart output-nomusic.mp4
ffmpeg -y -v error -i output-nomusic.mp4 -i public/music-chill-hip-hop-cc0.mp3 -filter_complex \
 "[0:a]asplit=2[voice][sc];[1:a]volume=-15dB,volume='1+1.3*(clip((t-<S0>)/0.3,0,1)-clip((t-<S1>)/0.3,0,1))':eval=frame,afade=t=in:d=0.2,afade=t=out:st=<D-0.5>:d=0.5[bed];[bed][sc]sidechaincompress=threshold=0.05:ratio=2.5:attack=20:release=300[duck];[voice][duck]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89:level=disabled[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart output-music.mp4
#    <S0>..<S1> is the showcase moment where the bed lifts. Measure both files with ebur128: about -14 LUFS.
python ../../.claude/skills/youtube-edit/scripts/verify-render.py --render output-music.mp4 --index public/index.html --res 1080x1920
#    READ rendered frames: an overview (every 38th frame), 7 frames across each source cut, 6 frames at each card
#    entrance, and one full-size frame of each depth moment (hair edge against the giant number or the wall).
```

Deliver `…-marc-style.mp4`, `…-marc-style-no-music.mp4` and `…-SOURCES.txt` to the client's `Edited` folder.

## How the page is built

- **Layer order inside `#video-zoom`:** the footage, then `#behind` (giant numbers, the wall), then the cut-out video
  `#fg-matte`. Everything else (dim, cards, captions) sits outside and above.
- **The cut-out is only switched on during depth windows** (`tl.set('#fg-matte', { opacity })`). It is a 720p cut of
  the same frames; leaving it on all the time risks a soft halo on his outline. Switch it off 0.003 s before a source cut.
- **Trim the cut-out to its depth windows when disk is low (Reel-4, 2026-11-10).** The renderer unpacks an alpha video as PNG
  frames: the full 22 s cut-out filled 1.7 GB and the render failed with ENOSPC. Cut one short webm per window
  (`ffmpeg -c:v libvpx-vp9 -ss <t0> -t <len> -i subject-matte.webm -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 30 -auto-alt-ref 0 matte-a.webm`),
  give each its own `<video class="fgm" data-start="<t0>" data-media-start="0">` inside `#video-zoom`, and render with
  `--frames-cache-dir off --video-frame-format jpg`. The renderer refuses to start under 1 GB free.
- **A second live video** (the clone phone) is its own file and a direct child of the stage with `class="clip"`, its own
  `data-start`, `data-media-start="0"` and a z-index below the card layer. Animate the element itself.
- **Cards** are `.c` elements (opacity 0) inside one host; `fly(sel, t, { dx, dy, rx, ry, rz, s })` brings them in with
  the 3D tilt, `out` removes them, `cutaway` hides them on a source cut. Repeated parts (logo tiles, wall cards, bars)
  are generated in the page script.
- **Captions** are one `div` per phrase with one `span` per word; each word fades in over 3 frames 0.03 s before its
  spoken time. Flags per word: `y` yellow, `H` hero, `h` smaller hero, `n` new line. All words are in the page from the
  start, so the block does not shift as it builds.
- **Counters and typed text** are proxy tweens on the one timeline, so any seek shows the right value.
- **Filters:** exactly one animated blur (the blur dip on the footage). No blur on cards or words; the page stays far
  under the heavy-overlay limit. The spotlight is one radial gradient.
- The render comes out about 1 dB quieter than the footage it was given: add `volume=1.0dB` in the tagging step.
- `alimiter` adds gain unless `level=disabled`.

## Report with every delivery

A table of time, spoken words and what is on screen; any caption word that was a guess; any logo that implies more than
he said; which cards carry no data; that the music was picked by measurement; that the first frame may need a
different cover. The edit is checked from stills and rendered frames, not watched or heard: say so.
