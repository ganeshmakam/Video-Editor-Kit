---
name: motion-design
description: "Edit a short vertical talking-head reel in the \"Motion-Design\" style, the user's own named look first built for Reel-2. The client's brand gradient on dark glass cards; depth with a cut-out of the speaker (a ring that fills behind the head and shatters on the setback, with the footage draining to grey); a hologram-clone reveal with a scan line; then one animated proof card per claim (a calendar that counts, a posting timeline, a self-drawing growth chart, closed-deal cards, a typed comment); every word captioned. Hand-built and rendered 1080x1920 locally with HyperFrames. Use whenever the user says \"Motion-Design style\", \"motion design style\", \"like Reel-2\" or \"the clone story look\". This is a style name, not the Motion (motion.so) connector: use the connector only when the user names motion.so or the Motion app."
---

# Motion-Design edit

Named by the user ("Motion-Design") after the Reel-2 edit (`videos/reel-2-motion`), built when they asked to "go all
out" as a motion designer. It is not a copy of a creator; it is a story structure with one motion device per sentence.
`example/` has the Reel-2 page and two frame strips of the render: look at them before designing.

**Not the Motion connector.** "Motion-Design" is this hand-built style. The motion.so connector (`mcp__claude_ai_Motion__*`)
makes videos from a brief and spends the user's Motion credits; use it only when the user names motion.so or Motion.

Commands run in Git Bash from the project root. `python` for Python, `SK=.claude/skills/motion-design`,
`W=videos/<name>-motion`. Check free disk first (`df -h /c`).


**Effects library.** Extra tested moves for this style live in `.claude/skills/effects-library` (over-the-shoulder BEFORE/AFTER, tier list, sticker freeze, grade wipe, chat intro, lower third, transitions, safe-zone check). Load that skill when the brief or the user names one; this style's look, captions and sound rules still win. Run its safe-zone check on the snapshots of every reel.

**Creative direction first.** Before building a new video, run the `creative-direction` skill unless an approved
`creative-brief.md` already exists in the project: it sets the single idea, audience, arc and hero moment, and this
skill builds to it. Before delivery, run its director's review (`review/director-review.md`).

## Feedback log (the user asked me to keep learning: add every note here as a rule)

- (add notes as they come; earlier notes are already folded into the rules below)
- **The "playing small" frame (user's favourite, 2026-10-23: "learn that for our future"):** when the speaker admits smallness or a low point, the WHOLE video frame shrinks into a dark stage (scale ~0.62, rounded white edge, saturate ~0.25), shrinks further on the sharpest line (~0.4, near grey), then snaps back to full frame and colour on the turn line with rings of brand light and the music returning. Clear every other graphic around it. Code: `videos/testimonial-1/src/index.template.html`.
- **Graphics must be dynamic, not parked in one box (client testimonial, v1 note):** "it feels like it's waiting for the next one and it's all happening in just one blue box". Vary where each idea lives (behind the head with the cut-out, beside the head, orbiting, full frame), keep everything moving while on screen, and hand one idea to the next. Borrow Marc devices: orbit, giant words behind the head, floating cards, cursor clicks.
- **Rejected devices (client testimonial, v1):** a scribbled knot ("looks odd"), audio waveforms as a metaphor ("irrelevant"), a big lone "?" ("sloppy"), push/hype as small struck chips ("no proper motion"). Growth ideas ("ramp it up") show a growth curve, never a progress bar.
- **Kinetic type must look designed, not like captions (client testimonial, 2026-10-23):** the first pass (every word same size, rising in) read as captions. Use three sizes in one phrase (connectors ~46 px, words ~72 px, keywords ~118 px in the brand colour), keywords punch in from a blur with an underline sweep, words rise with a small tilt, the phrase scales up ~3.5% while on, and words fly out staggered.
- **Lists of qualities get a checklist, not an orbit (client testimonial, v2):** ONE ITEM PER ROW, stacked one below the other, never two side by side (the user, 2026-10-23: "it should be one below the other, not two in a row"). The card grows one row at a time, each box filling and ticking on its word. Never show an empty card waiting for rows.
- **A strike-through crosses the middle of the whole word** at x-height (check a full-size crop), thick, with clear space before the word.
- **Kinetic typography instead of plain captions (client testimonial, 2026-10-23):** asked for in place of captions, "keep the brand colors". Every word still shown, as phrases of up to two lines that build word by word (rise from a mask), keywords larger in the brand colour, phrase lifts away when the next starts; cleared entirely for the hero line. Built in `videos/testimonial-2`.
- **Testimonials are calm (client testimonial, 2026-10-19):** the user said a testimonial "should not have too much of things going on". One card group at a time, each arriving on the word that names it and holding for several seconds; entrances 0.55 s `expo.out`, not 0.24 s; one simple orbit (4 pieces, one lap, then they settle as chips); one depth moment on the hero line; no giant numbers or invented figures. Built in `videos/testimonial-4` (Marc + Motion-Design blend, 16:9 because the source was landscape).

## The look

| Thing | Rule |
|---|---|
| Colour | The client's brand gradient. For example: light violet `#B9A6FF` to purple `#7C5CFF` to magenta `#E43BD0`. Green `#2BD47D` for done or closed, red `#FF5A4E` for the setback. Nothing else. |
| Cards | Dark glass `rgba(16,14,24,.86)`, 1.5 px white border at 14%, radius 28, deep shadow. Labels in spaced caps at 22 px, headings Plus Jakarta Sans 800, numbers tabular. |
| Type | Plus Jakarta Sans 500 / 700 / 800, JetBrains Mono 700 for counters on small chips. Gradient text for the hero words. |
| Captions | Every spoken word, Plus Jakarta Sans 800, 78 px, lower case, white, keyword `#C7B6FF`, each word rising in over 4 frames. Under the chin (top about 1146) while graphics use the top band and the sides; at the top (about 170) once cards take the lower band. Never on the face. |
| Motion | Cards arrive with `expo.out` in 0.34 s from 60% scale with a slight tilt; leave in 0.16 s. Counters roll on a clock. Pins and stamps may use one small overshoot (`back.out(2)`). |
| Sound | Quiet bed about 15 dB under the voice, lifting on the turn; low hits on big numbers and the cut; soft pops and clicks as things land; one sparkle on the clone; typing on the comment. No whooshes. |

## The structure (the reason it works)

A client story told as setup, collapse, turn, proof:

1. **Who** (first 1.5 s): a profile chip with the client's first name and role, and the hook word ("6-FIGURE") sliding up
   from a mask in the top band.
2. **The cost** (setup): what they spent, shown big. Reel-2: a 24-segment ring around the head filling clockwise on "two
   full years" (behind him, so his shoulders hide the bottom of it), a months chip, and "$15,000" counting up above his
   hair. What they tried: small cards beside the head with stalled progress bars.
3. **The collapse** (the setback line, "none of it stuck"): a red strike through the number, the footage desaturates to
   about 18%, the ring segments and cards fall with gravity and spin, staggered. Everything is gone before the cut.
4. **The turn** (the offer line, "we built her an AI clone"): colour snaps back on the cut. A scan line sweeps down over
   him, a soft brand-coloured edge glow, tracking brackets close around his face, and **two hologram clones** of him slide
   out to either side (purple, scan-lined, one mirrored), behind his real body. The hero word ("AI CLONE") lands in the
   top band with three trait pills.
5. **The proof**, one card per claim in the lower band, each built from his exact numbers:
   a calendar that fills day by day to the exact count, a 24-hour posting timeline with pins, a growth chart that draws
   itself with a dot on its head while the percentage counts, closed-client cards (a dashed "+1" for a range like
   "two to three"), a recurrence badge.
6. **The ask**: a comment sheet where the keyword is typed and posted.

Only what he says becomes a number. Any detail that is illustration (times of day, how a total is spread over days,
trait names from the website) is named in the report.

## Pipeline

```bash
# 1. Folder, transcript, cuts, loudness, gridded frames per clip (head top and chin in every clip)
mkdir -p $W/src $W/public/img && cp -r $SK/template/* $W/public/
ffmpeg -y -v error -i <video> -vn -acodec pcm_s16le -ar 16000 -ac 1 $W/src/audio.wav
npx hyperframes transcribe $W/src/audio.wav -d $W/src --engine parakeet --json
ffmpeg -v error -i <video> -vf "select='gt(scene,0.12)',metadata=print:file=-" -an -f null - | grep pts_time

# 2. Speaker video, voice to about -14 LUFS, and the cut-out (about 1 s a frame here: run it in the background)
ffmpeg -y -v error -i <video> -map 0:v:0 -map 0:a:0 -vf "scale=1080:1920:flags=lanczos,fps=30" -c:v libx264 -crf 14 -preset slow \
  -g 30 -keyint_min 30 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -af "volume=<gain>dB" -c:a aac -b:a 256k -ar 48000 $W/public/input-video.mp4
ffmpeg -y -v error -i <video> -an -vf "fps=30" -c:v libx264 -crf 12 -g 15 $W/src/matte-src.mp4
npx hyperframes remove-background $W/src/matte-src.mp4 -o $W/public/subject-matte.webm
#    stills for thumbnails and avatars: ffmpeg -ss <t> -i <video> -vf "crop=600:600:60:180,scale=200:200" public/img/t<i>.jpg

# 3. The hologram clones: edit the -ss / -t window in scripts/holo.sh to the turn line, then
cd $W && bash ../../$SK/scripts/holo.sh        # public/holo-l.webm and holo-r.webm (two files: one video file cannot paint twice)

# 4. Write src/index.template.html from example/reel-2-index.template.html (new beats, same machinery), then
python ../../$SK/scripts/build.py
npx hyperframes check public
npx hyperframes snapshot public -o snaps --no-end --describe false --at <one or two times per beat, every source clip>

# 5. Render, level, music, verify: as in the marc-style skill (render, +1 dB with alimiter level=disabled, ducked bed
#    with a lift on the turn, verify-render.py), then READ frames from the render: an overview, and the collapse and
#    clone frame by frame.
```

Deliver `…-motion-design.mp4` and `…-motion-design-no-music.mp4` to the client's `Edited` folder.

## How the page is built (each of these was a bug once)

- **One clock paints everything that is a function of time** (counters, the calendar count, the chart line and its
  dot, typed text) from a single proxy tween's `onUpdate`. Any seek shows the right frame.
- **The chart line is rebuilt from points each frame**, not drawn with `stroke-dashoffset`: the dash method ran ahead of
  the dot. The area under it uses the same partial path.
- **Hidden elements start hidden in CSS** (`opacity:0`), not only in the timeline: the strike-through line showed from
  frame one until it was.
- Moving things use `x` / `y`, never `left` (the linter flags it and it stutters on frame seeks).
- A variable named `THREE` makes the linter think the page uses Three.js. Avoid the name.
- Layer order inside `#video-zoom`: footage, `#behind` (the ring), the hologram videos, then the cut-out `#fg-matte`,
  switched on only while something is behind him and off 0.1 s around the cut.
- The cut-out does not fully separate a dark shirt from a dark room, so falling debris can show across the chest. It
  reads as debris; mention it.
- Desaturation is one `filter: saturate()` on `#video-zoom`, reset on the cut frame. It is the only filter besides none.

## Report with every delivery

A table of time, spoken words and what is on screen; every illustrative detail and assumed name; the music note; the
source resolution. The edit is checked from stills and rendered frames, not watched or heard: say so.
