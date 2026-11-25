# Reference reading · "Claude Motion launch" (Anthropic, Claude Dashboards + Claude Motion beta)

**2026-10-27** · https://x.com/claudeai/status/2108271552991252810 · 81.6 s · 16:9 1920×1080 · 24 fps ·
Video: `Reference-Videos/Claude-Dashboards-Motion-launch-2108271552991252810.mp4`.
Frame sheets: `creator-teardowns/claude-motion-launch/` (`s0/s20/s40/s60.jpg` = 2 fps over each 20 s;
`a`–`f.jpg` = 12 fps strips of the key transitions, see the table at the bottom).
The user called the animation "beautiful" and asked how to make "this kind of smooth and premium animation".

## The one idea that makes it premium

**It never cuts. Each shot grows out of the one before.** Across 81 s there are almost no hard cuts. The full-screen map
shrinks into a video player. The player squashes into a bar, the bar becomes the Export button, and logos burst out of
the button. The dots of a 2D chart become the dots of a 3D city. A sentence shrinks to a dot, and the dot grows into the
Claude logo. The viewer's eye never has to find its place again, and that is what reads as "smooth". Smoothness here
comes from **continuity of objects**, not from the easing.

## Direction

- **Insight:** a dashboard tells you what happened, but people only get on board when they see it as a story.
- **Single idea:** *Claude makes it. You steer it.* (said in the end type, word for word).
- **Hook:** it opens on the finished product, a 3D city at dawn with bike docks emptying. The frame pulls back into a
  player, and a cursor drags the scrubber **backwards** ("It started as a dashboard"), so you watch the result
  rewind to where it began. You see the result first, then how it was made.
- **Narrator:** the cursor. Every change is set off by a cursor: it drags the scrubber, clicks a chart, drops a comment
  pin, selects text, clicks Export. Nothing moves without a reason.
- **Humour:** a "# Demos recorded 11 → 17" counter next to the presenter's name. A comment on his video asks
  "@Claude did Nate change outfits here?", Claude answers "Yes, at 0:14 he switches to an orange shirt", and he replies
  "I'm method acting!". This turns a continuity slip into a demo of the feature.
- **Tone:** calm, warm, confident. No hype words and no whooshes. Voice and music run under the whole film, compressed
  (−15.9 LUFS, loudness range 3.7 LU).

## Beat map (VO from a whisper transcript)

| Time | VO | What moves |
|---|---|---|
| 0–2.5 | "This is a short animation about empty bike docks." | Full-bleed 3D isometric city. A clock badge ticks 6:05 → 6:40, the "Fernhill 21 bikes" label counts down, teal routes draw along the streets |
| 2.5–5.5 | "It started as a dashboard." | The full frame **shrinks into a player window** on warm paper, with a mono filename label and a scrub bar. The cursor drags the scrubber back (⏪): map → comment → dashboard → presenter |
| 5.5–10 | "Two new artifact types…" | Presenter in the player. Pastel serif name pills slide in from the left (Name Nate / Team Design / # Demos 11→17) |
| 10.5–14 | "Claude Dashboards and Claude Motion" | Pink title panel. A text-selection highlight sweeps across each product name. A small line-drawn bike rides a baseline, and mini chart cards (bars, line, pie filling) pop into a column at the side. The panel **wipes up** to show the next presenter |
| 14.5–23 | "I run the ops team at a bike share…" | Comment pin pops on the video, then the thread unfolds one message at a time (the outfit joke) |
| 23–29 | "Pull a year of ride data from our data warehouse" | Player falls away. A row of 6 outlined data-source logo tiles. The Claude ✳ flies in on a **curved trailing line** and visits each tile in turn; each turns solid terracotta for a moment, then keeps a red outline (visited) |
| 29–38 | "Lay it out as a nice dashboard… a story takes shape" | Claude chat app: the prompt on the left, the dashboard **building itself** on the right (KPI row, terracotta skeleton blocks then charts). The camera pushes past the app chrome into the dashboard and pans down slowly. A cursor hover sets off a tooltip that follows the line |
| 38–42 | "Turn this dashboard into an animation" | The map card gets a blue selection outline, an "N" avatar pin and a comment box; the request types out; Send |
| 42–47 | (Claude Motion working) | All the UI dissolves; **only the chart's dots stay**, floating on white. Status line "✳ Projecting dashboard coordinates into a 3D city grid" reveals with a **shimmer sweep**. Then "Tracing every morning ride from the hilltop to downtown" is set **on a curved path shaped like the hill**, with a line-drawn bike riding the path and ghost copies trailing behind it |
| 47–56 | "Claude turns it into an animated narrative" | Back in the app, the chart card zooms to full screen, tints night blue, and the **same dots become stations on a 3D city** as the camera tilts from top-down to isometric. The light grades from night (5:30) to dawn (6:00), then the time-lapse, then a dolly down to street level at the empty dock |
| 56–65 | "Steer it with comments… colleagues comment too" | A comment is pinned on the frame at a timestamp ("Hold on the empty dock a beat longer so it lands"). Chat shows "Thinking" → "Updating artifact 5s". The "All comments" panel slides in (Sam, Dev, Nate) |
| 65–67 | "Build the story together" | Player again: gold ellipse ring on the map, a big number card "4,200 times a rider found an empty dock", a 71% bar fills |
| 67–72 | "Export it straight into their design tools" | The **player squashes into a terracotta bar, which shrinks into the Export button**. An outlined cartoon hand comes in, hovers and clicks. Design-tool logos **burst out in a ring** and drift |
| 72–77 | "That's Claude Dashboards and Claude Motion" | Ghost italic "Claude" settles into "Claude makes it." The cursor selects it (text box with handles and a format toolbar) and types "You steer it." It deselects. The cursor turns round and sweeps left, and the **words fade out one by one** behind it |
| 77–81.6 | "Try them out today" | A single orange dot grows and spins into the ✳; the "Claude" wordmark types in letter by letter. Hold, then out |

## Design system (what to copy)

- **Paper, not black:** warm off-white ground (about `#F3F1EC`), lots of empty space, small objects in the middle of a
  large page. The calm comes from the space.
- **Ink outlines:** 1.5–2 px near-black strokes on tiles, buttons, cards and the hand cursor; radius 8–12 px. It looks
  drawn rather than "app UI".
- **Palette:** one accent (Claude terracotta, about `#D97757`) plus pastel pills (pink, sage, peach) and two data colours
  (teal, mustard). Never more than one loud colour on screen.
- **Type:** a serif for statements (the end line, the title, the name pills), a clean sans for UI, a mono for labels
  such as the filename above the player.
- **Real product, not icons:** every screen is the real interface or real data. Fake icon diagrams would break the spell.

## Motion craft (read off the 12 fps strips)

1. **Container morphs (the frame is a character).** Full frame → player → bar → button. Animate width, height, radius
   and fill together so it reads as one object changing shape. In GSAP use **Flip** or tween all four props on one
   timeline. Never fade one box out and another in.
2. **Persistent elements across scenes.** The chart dots outlive the dashboard and become the city. Keep the element
   (same DOM node or a same-position replacement) and swap everything around it.
3. **Entries ease out hard, then settle.** UI pops (pins, tiles, comment cards, the logo burst) arrive fast and slow down
   for a long time: `expo.out` / `power4.out`, about 0.5–0.7 s, a small `back.out(1.4)` on pops only. Leaving is quicker
   and quieter than arriving (about 0.3 s, `power2.in`, often only opacity and a little blur).
4. **Camera never stops.** Every UI hold has a slow push-in or pan (scale 1.00 → 1.06 over 3–4 s, `sine.inOut`). Bigger
   moves (pushing into the dashboard, the top-down → isometric tilt) use `power3.inOut` over 1.5–2.5 s.
5. **Stagger everything that comes in a group.** KPI numbers, chart bars, logo tiles, the thread messages: 60–120 ms
   apart, never all at once.
6. **Type is animated as type.** Text-selection highlight sweeps, a shimmer on the status line, text on an SVG path,
   per-word fade with blur on exit, a wordmark typing letter by letter. Words behave like objects.
7. **One thing moves at a time.** Each beat has one main move; the rest is still or drifting slowly. Busy here means
   one main move plus a slow drift.
8. **Pacing:** a new beat every 1.5–3 s, each held long enough to read. 24 fps gives it a film feel.
9. **Hand-made touches:** the outlined cartoon hand cursor with its cuff, the line-drawn bike with ghost trails, the
   curved trail behind the ✳. A small drawn detail inside clean UI is what lifts it from template to crafted.

## How we build it here (HyperFrames + GSAP, rendered locally)

| Effect | Recipe |
|---|---|
| Full frame shrinks into a player | One `.stage` div: tween `width/height/left/top/borderRadius` from full-bleed to the player rect, `power3.inOut` 1.2 s; fade in the scrub bar and filename label 0.2 s after it lands |
| Player → bar → button | Same element: squash `height` to a bar (`power2.inOut` 0.5 s), swap its fill to the accent, then shrink to button size and fade the "Export" label in |
| Logo burst | Logos start stacked at the button centre at scale 0; tween to points on a ring (`x = r·cosθ`, `y = r·sinθ`), `back.out(1.5)`, stagger 0.05; then a slow `sine.inOut` drift of ±6 px forever |
| Agent ✳ on a curved trail | GSAP `MotionPathPlugin` along an SVG path; draw the trail with `strokeDashoffset` slightly behind the star; each tile flashes accent fill for 0.25 s on contact |
| Dashboard builds itself | Skeleton blocks in the accent at 30% opacity, then each chart fades in over its block; KPI numbers roll with a counter tween; line paths draw with `strokeDashoffset` |
| Shimmer status line | Text with a `linear-gradient` background clipped to it (`background-clip:text`); tween `background-position` across over 1.2 s, then hold solid |
| Text on a hill path | SVG `<textPath>`: tween `startOffset` and reveal word by word; the bike follows the same path with `MotionPathPlugin` and leaves 3 ghost copies at 30/20/10% opacity |
| 2D chart → 3D city | Easiest: keep the dots in HTML and cross-fade the background to a 3D city clip (Higgsfield or a Three.js render) whose stations line up with the dots, then tween the dots' container with `rotateX` (0 → 55°) under `perspective` while the clip tilts. Full real-time 3D needs Three.js |
| Text select → retype → words fade out | A highlight `div` grows its width behind the words; type new words letter by letter; on exit each word gets `opacity 0, filter blur(4px), x −8` with stagger 0.08 from the right |
| End mark | A 6 px dot scales up with rotation into the logo (`back.out`), then the wordmark letters reveal with a 0.04 stagger |

**Format note:** the reference is 16:9. For 9:16 reels keep the same devices; the player window and logo row stack
vertically and the paper margins shrink to about 60 px.

## What to keep and what to adapt for a client

- **Keep:** no cuts (morph each scene into the next), the cursor as narrator, paper ground and ink outlines, one accent
  colour, the result-first rewind hook, text treated as an object, a still end mark.
- **Adapt:** swap terracotta for the client's brand colour. Use the client's real screens and data, never stock icons.
  The 3D city is a showpiece: replace it with whatever "comes to life" for that client's story (see
  [graphics-must-tell-the-story]).

## Key-transition strips in `creator-teardowns/claude-motion-launch/`

| File | Window | Shows |
|---|---|---|
| `a.jpg` | 2.0–4.5 s | Full-bleed map shrinks into the player, scrubber rewind |
| `b.jpg` | 23.0–25.5 s | Player exits, logo row, ✳ flies in on its trail and visits tiles |
| `c.jpg` | 41.8–44.3 s | UI dissolves to dots, shimmer status line, text on the hill path with the bike |
| `d.jpg` | 46.5–49.0 s | Chart card zooms to full, dots persist into the 3D city, night → dawn |
| `e.jpg` | 67.2–69.7 s | Player → bar → Export button, hand cursor click, logo burst |
| `f.jpg` | 75.5–78.0 s | Selected text, deselect, words fade out behind the cursor, dot → ✳ → wordmark |
