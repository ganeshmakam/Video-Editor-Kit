# 9–24. HUD pack (learned from the Arcads MCP Short)

Sixteen effects measured off a 5,152,456-view sponsored Short (Yann Le Mad for Arcads, 2026-10-27,
https://www.youtube.com/shorts/Dkw7jQZkNqw). Teardown, contact sheets and the full mapping:
`creator-teardowns/dkw7jqzknqw/` (`teardown.md`, `effect-map.md`, `sheets/Dkw7jQZkNqw-01..08.jpg`).
**Look at the sheet tile named in each recipe before building it.** No code or art was taken; these are
timings and layouts, rebuilt in our own HTML/GSAP.

**Status: recipes only, not yet in `fx-library.js`.** Build each one in the page the first time it is used,
then move the tested function into `fx-library.js` as `FX.<name>` and tick it here. Same rules as #1–#8
(measure the head, nothing on the face, 28 px minimum, captions keep running, no emoji, real numbers only).

## The idea that ties the pack together: the edit obeys the words

Every claim is proven on screen within ~0.5 s of being said: "make it black and white" → the video turns black
and white; "bigger captions" → the captions get bigger. Use these effects when the speaker **describes an action
or a change**; the effect is that action happening. If nothing in the script names a change, most of this pack
does not belong in the reel (graphics must tell the story).

## Shared HUD look

- Panels: off-white `#F4F3EF` cards, radius 18 px, soft shadow; or dark glass `rgba(15,18,24,.78)` on bright footage.
- Micro-label above every panel: mono caps, letter-spacing .18em, 28 px min on our builds (theirs are smaller),
  e.g. `MODEL CONTEXT PROTOCOL`, `SKILL REQUIRED`, `ENERGY`, `CURRENT OFFER`. Font: JetBrains Mono / IBM Plex Mono.
- Accent: one blue (theirs `#4FB3F5`). **Swap for the client colour** (`--fx-brand`), never their blue on a client.
- Status chips: pill, mono caps, a ✓ or ■ drawn in SVG: `✓ AESTHETIC LOOK APPLIED`, `■ NOTHING RENDERS YET`.
- Placement: top third (y 80–700) for panels; chips sit just under the chin + 70; captions stay on the chest.
- Rhythm: something new lands every ~1.2 s. Do not hold a panel still for more than 2 s; add a chip or a state change.
- Sound: soft UI ticks per state change (`sfx/click.mp3` ~0.15), a pop on chips, one low hit on a mode switch.

---

## 9. Type stack (sheet 01, 0.0–1.5 s; 02, 13.0–14.5 s)
Headline built word by word in the top third, mixing **heavy sans caps** (Archivo Black / Inter Black, white) with a
**small italic serif** connector word (Instrument Serif), the key word in the accent colour, e.g.
`I DIDN'T / edit / A SINGLE / SECOND`. Each word: blur 12 px → 0, y +18 → 0, opacity 0 → 1 in 0.18 s, on its spoken
word time. One word per reel may focus-pull larger (the reveal word, "Arcads", 2.0 s: blur 20 → 0 over 0.35 s).
Exit: all words blur out together in 0.15 s on the next sentence. Also the caps stack `EVERY. / SINGLE. / TIME.`
(sheet 04, 37.0–38.0) — one word per line, last word in accent.

## 10. Strike-out logos (sheet 01, 4.5–7.0; 05, 45.0)
For "no X, no Y, no Z": each app icon (64–80 px rounded tile + 28 px label) pops in at its word (scale .6 → 1,
back.out, 0.2 s) in a row across the top; on the same word +0.15 s a red X (two strokes, stroke-dasharray draw,
0.12 s each) crosses it. After the last one, a chip slides in under the row: `0 SOFTWARE OPENED`. Variant (45.0): two
icons with a red `NEVER` sticker between them. Use generic drawn icons or the client's own; for third-party logos use
the official mark only when the script names the product.

## 11. Node connect (sheet 01, 7.5–9.0)
"I connected A to B": logo A left, logo B right (top third), a curved dotted path draws between them (0.4 s), a small
`MCP` (or any) chip rides along it to the middle, B's tile gets a glowing ring, then a toggle switch under it slides
on and turns accent with `✓ CONNECTED`. Micro-label above: what the link is (`MODEL CONTEXT PROTOCOL`).

## 12. File card with stamps (sheet 01, 9.5 → 02, 11.0)
"my raw footage with my bad takes": left, a two-line title (`drop in my` italic serif / `RAW FOOTAGE` caps, accent on
FOOTAGE); right, a portrait card (~190×300) playing a frame of the raw clip, filename micro-label above
(`RAW_FOOTAGE.MOV`). On "bad takes" red `BAD TAKE` stamps slam onto the card (scale 1.6 → 1, rotate ±8°, 0.12 s each,
2 stamps 0.2 s apart). A duration chip below: `3:29 OF RAW FOOTAGE` (use the real length).

## 13. Viewfinder + clock (sheet 02, 11.5–13.0)
"a few minutes later": a dark clock chip `IN A FEW MINUTES` with mono digits counting (real elapsed time, e.g.
02:52) for 0.5 s. Then "what you're seeing right now": the whole frame gets camera-viewfinder corners (4 L-brackets,
inset 24 px, draw in 0.2 s), a red REC dot + timecode top left, `FINAL VERSION` top right. Holds 1–1.5 s.

## 14. Meters to zero (sheet 02, 14.5–17.5)
"I know nothing about A or B": the giant word (`NOTHING`) on top, then labelled progress bars appear under it one
per skill (`VIDEO EDITING ……… 0%`), each bar empty and its fill twitching to 2 % and back. Then they collapse into
`SKILL REQUIRED` + `LVL 0` (0 in accent). Use only with a real "none/zero" claim.

## 15. Command → applied (sheet 03, 20.5–22.5, 25.5, 29.0; 05, 47.5)
The heart of the pack. A slim prompt bar (off-white, radius 14, full width minus 48 px, top y ~60) slides down with a
mono micro-label (`CLAUDE · ARCADS CONNECTED` → use the client's tool). The command types at speech pace (one char
per ~35 ms) in sync with the voice; an orange/accent send button pulses; on "send", a chip drops under it:
`✓ <LOOK> APPLIED`; **0.2–0.4 s later the footage itself changes** (grade, crop, B&W, captions…). The bar returns for
each new command with `Reply to …` placeholder first. Pair with #4 grade wipe, #17, #18 or #22.

## 16. Magazine cover (sheet 03, 24.0–25.5)
"titles look like a magazine cover": a thin white border (inset 20 px) frames the whole video; a huge serif masthead
(the brand name, Playfair Display Black / DM Serif Display, full width, top) drops in behind the speaker's head
(use the cut-out, #fg-matte, so the head overlaps the masthead); an italic cover line left (`The video that edited
itself`), a small mono stack right (`ONE SENTENCE / ZERO TIMELINES / NO EDITOR`), issue line top
(`OCT 2026 · EDITED BY …`), barcode bottom left. 1.5 s.

## 17. White stage (sheet 03, 26.5–28.0)
"make it black and white, clean, minimalist": hard cut to the speaker cut-out in greyscale on a pure white stage
(`#F7F7F5`), shadow-free; thin sans words (Inter Light, 64 px, black) appear one per beat top centre: `Clean.` /
`Minimalist.`; captions switch to small black sans. Micro-label `BLACK & WHITE · APPLIED`. Needs a clean cut-out of
every frame in the window (check both ears, as in the sticker-freeze rule). 1.5–2 s, then a hard cut back.

## 18. Energy mode (sheet 03, 29.5 → 04, 32.0)
"make it more energetic": a segmented `ENERGY` meter top left fills block by block (8 blocks, 0.05 s each); the camera
punches in ×1.15 → ×1.3 on every word; one giant caps word per spoken word top centre (`NOW` / `ZOOMS` / `CUTS` /
`FAST` / `MOTION`), alternating white and accent, each with a short horizontal line wiping through; captions hide in
this window (the giant words carry the words). 2–3 s. Sound: a hit per word. Then calm.

## 19. Audio timeline (sheet 04, 32.5–36.0)
"it adds its own sound effects, perfectly timed": a dark timeline panel top (micro-label `AUDIO · AUTO-MIXED BY …`),
a `VOICE` track with a waveform and an `SFX` track; a playhead sweeps; each SFX chip (`WHOOSH`, `POP`, `HIT`, `DING`,
`CLICK`, `RISE`) lands on the SFX track as its sound actually plays. Close with a chip `✕ 0 AUDIO TRACKS TOUCHED`.
The chip names must be the real sounds used in that window.

## 20. Storyboard grid (sheet 04, 38.5 → 05, 43.5)
"it gives me a complete storyboard before it renders": an off-white sheet slides down top (header micro-labels
`STORYBOARD · SHOTS · BEFORE RENDER` and an `APPROVE & RENDER` button), fills with a 3×2 grid of real stills from
this reel, each labelled `SHOT 0N` (accent mono) + `Name · note` (e.g. `Aesthetic · warm film grade`). The camera
then pushes into two shots (scale 2.2, 0.5 s), pulls back, and the button turns accent on "final video". Chip under
the chin: `■ NOTHING RENDERS YET`. Stills must be frames that really appear later/earlier in the same reel.

## 21. Auto-cut strip (sheet 06, 50.0–55.0)
"it cuts every silence, every bad take, every repetition": a dark strip top (micro-label `AUTO-CUT`, counter
`0 CUTS MADE` right) of 8–10 clip blocks. On each named word one block turns red with its label (`SILENCE`,
`BAD TAKE`, `REPEAT`), then collapses (width → 0, 0.2 s) and the rest close the gap; the counter ticks up. End chip:
`✕ TIMELINE TOUCHED: NEVER`.

## 22. Caption takeover (sheet 05, 47.5–49.5)
When the words name a caption change ("bigger captions"), the caption style itself changes on that word: from the
small boxed captions to heavy caps at ~2.5× size on the chest (`BIGGER / CAPTIONS,` with accent on the first line),
holds for the next sentence (`THAT'S ONE / SENTENCE.`), then returns. A `+1 SENTENCE` chip pops above the head line
(never on the face). Generalise: "slower" → slow the zoom, "louder" → raise the music, etc.

## 23. Odometer offer (sheet 07, 69.5 → 08, 72.0)
An offer number top centre in heavy sans (~220 px): digits roll with vertical motion blur (blur 10 px while rolling)
through 2–3 visible stops (81 → 997 → 1,000) in 0.8 s and settle with a small overshoot; an accent chip pops under it
(`+ FREE CREDITS`), micro-label above (`CURRENT OFFER`). **Only a number the client has confirmed.**

## 24. Comment-to-DM CTA (sheet 08, 72.5–73.5)
"comment KEYWORD and I'll send you a link": an Instagram-neutral comment box (white, avatar dot, `Add a comment…`)
slides down top; the keyword types in caps, letter per ~70 ms, in sync with the voice; a DM-style notification drops
under it (brand mark + `<brand> sent you a link · <what>`). Generic UI, no real app branding. Keyword and handle must
be real (see "Reels need an end card": no invented handles); follow with the usual end card.

## Lessons from the first build (16:9 launch film, 2026-11-18)
The first build used #9–#24 as page code on a 16:9 desk shot, with the speaker centred (head x 830–1130,
y 110–460). Lessons from its snapshot passes:
- **Measure every big word against the head before placing it.** Archivo Black caps run about 0.8× the font size per
  letter; italic serif about 0.42×. Three lines ("one sentence.", "raw footage", "here's the thing.") first ran onto
  his face at 120 px. Wrap to two lines or shrink until the right edge clears the head by 40 px.
- **16:9 zones:** left x 90–800 and right x 1180–1860 for panels and big type; the prompt bar fits above the head
  (y 16–100) only when the camera zoom pivots at the hair top (`transform-origin: 980px 112px`), so jump-cut punch-ins
  never push the head into the bar. Status chips go on the open side, never under the bar's centre.
- **A zoom into a panel stays inside the panel** (#20): scale the grid inside an `overflow:hidden` panel; scaling the
  panel itself grew it across his face.
- **Labels inside the prompt bar, not above it:** a micro-label above a bar at y 16 runs off the top of the canvas.
- **Auto-cut flagged blocks** need `zIndex` above their neighbours, or later blocks cover the label.
- **The real product UI earns the second half:** for "pick from a visual menu" and "paste a script", the speaker
  frame shrinks to a window on the left (scale .448) and real Studio footage plays in a window on the right, with
  section pills lighting on each named word. Reads far better than a drawn mock-up.
- **Looks as CSS filters** (`sepia saturate contrast brightness grayscale`, same function list in every state) on the
  footage and the cut-out together keep the head and the masthead behind it the same colour.

## Feedback log
(add every note about #9–#24 here as a rule)
