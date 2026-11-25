---
name: higgsfield-motion
description: "Make a 16:9 product ad in the user's \"Higgsfield-Motion\" style, learned from Higgsfield's ad for its ChatGPT extension (Instagram Dd66aLqCbO6, 75.5 s). A hybrid of a code-built desktop (chat app, plugin search, Finder, video editor, export window, usage menu on a pink macOS desktop) driven by a glowing AI-agent cursor, cut with Higgsfield-generated live-action of one person who asks for the work out loud and reacts at the end. Typed prompts, dark chat beats with an icon and a lime keyword, a lime scan-bar cleanup wipe, an end caption over a slow pull-back. Ships a ready template (motion engine, UI kit, scenes, render / sound / assemble scripts, Windows-ready) and a starter script. Use whenever the user says \"Higgsfield-Motion style\", \"Higgsfield Motion style\", \"Agent Ad\", \"like the Higgsfield ChatGPT ad\" or \"the pink desktop ad\". This is the user's named style, not the general anthropic-skills:higgsfield-motion toolkit; use that one only for generic motion-design frames or launch films that are not this ad's look."
---

# Higgsfield-Motion

The user's named style (named 2026-10-17), learned from `Reference-Videos/Higgsfield-ChatGPT-Extension-ad-Dd66aLqCbO6.mp4`
(1916x1078, 24 fps, 75.5 s, -14.1 LUFS integrated, -2.2 dBTP). First built in `videos/agent-ad-higgsfield`
(delivered 2026-10-17). `example/` has half-second contact sheets of the reference with timecodes, full-size frames,
key frames of the delivered film, a reference-vs-ours comparison sheet and the worked project's config, EDL and
Higgsfield job list. Look at them before designing.

**Not the anthropic-skills:higgsfield-motion toolkit.** That installed skill is a general motion-design kit. This skill is
the user's ad style; it reuses the motion engine from anthropic-skills:higgsfield-motion-saas, already patched for Windows.

## Start a new ad

```bash
python .claude/skills/higgsfield-motion/scripts/new_project.py videos/<name>
```
This copies `template/` (film engine, UI kit, the 28-shot scene files, config, EDL, build scripts with their own copy of
sound_kit) into a new project with empty asset folders. Then:

1. Plan: keep the story beats below; adapt the copy, the product, the files and folders the agent touches, and the shot list.
2. Live-action in Higgsfield (connector must be connected; check `balance`, quote costs with `get_cost` and get the user's
   approval of a credit budget before spending): sheets first, then clips, then the cleanup `video_edit` (rules below).
   Record every prompt and job id in `prompts/`.
3. Fill `film/config.js` (every word, name, time, caption word timings) and `edl.json` (clip and in-point per live slot).
   Put the brand's logo in `film/brand/` (vector, from the brand's own site; never redrawn from a video frame).
4. Build: `python scripts/extract_media.py` → stills check (`node scripts/capture.mjs film/index.html review/stills --stills 1.5,4.2,…`)
   → `python scripts/render.py` → `node scripts/capture.mjs film/index.html review --cues audio/cues.json` →
   `python scripts/sound.py` → `python scripts/assemble.py` → `deliver/<name>.mp4` + `_nosound.mp4` + stems.
5. QA: build reference-vs-ours sheets at the same timecodes (see `example/compare-ref-vs-ours-0-12s.jpg`), check text fits,
   logo legible, captions under the chin, loudness -14 LUFS, true peak ≤ -1.5 dBTP, no level jumps at cuts. Fix, patch-render
   (`python scripts/render.py s18 s22`), re-assemble.

The template's config holds the worked Higgsfield values so it renders out of the box; replace them for a new product.

**Effects library.** Extra tested moves for this style live in `.claude/skills/effects-library` (over-the-shoulder BEFORE/AFTER, tier list, sticker freeze, grade wipe, chat intro, lower third, transitions, safe-zone check). Load that skill when the brief or the user names one; this style's look, captions and sound rules still win. Run its safe-zone check on the snapshots of every reel.

**Creative direction first.** Before building a new video, run the `creative-direction` skill unless an approved
`creative-brief.md` already exists in the project: it sets the single idea, audience, arc and hero moment, and this
skill builds to it. Before delivery, run its director's review (`review/director-review.md`).

The worked brief for the first build is `.claude/skills/creative-direction/example/higgsfield-chatgpt-ad-brief.md`
(single idea: "Say what you want, go make coffee, come back to a finished commercial"; hero moment: the cursor becoming
the agent). For a new product, keep the arc (ask → hand over → it works while you don't → found and fixed → done →
delight + wink) and rewrite the insight, idea, words and proof steps for that product.

## Feedback log (the user asked me to keep learning: add every note here as a rule)

- (no user notes yet; the lessons below came from comparing the first build with the reference)

## The story (why it works)

One person asks an AI for real work out loud, then the agent does it on screen while she gets on with her morning:

1. **Title** (0-2.7 s): the product line on a black label over a soft white/lime blur, then a needle zoom through it.
2. **Find it** (2.7-10.7): chat sidebar -> Plugins -> type the product name -> result row -> the app's own page scrolls.
3. **The ask** (10.7-18.2): live-action. A drive is plugged in; she dictates the request; every word is captioned with a mic glyph.
4. **The prompt** (18.2-21.2): the same request as a typed prompt in the dark chat box; click send.
5. **The agent works** (21.2-39.2): the system cursor turns into the glowing agent cursor and a "Locating footage..." pill; Finder, the editor bin, the timeline assemble. Live-action cutaways (coffee machine) show she is not at the desk.
6. **Problems found and fixed** (39.2-61.7): dark chat beats ("Found a continuity error." / "Let's patch it with some aerial footage."), a "Generating" pill, the new clip dropped in its folder; "Some shots need cleanup." / "Using <product> for a hybrid production workflow", then one continuous shot cleaned by a lime scan bar.
7. **Done** (61.7-70.5): export window, click Export, the file icon lands with a "Done." bubble; live-action delight, then "OH... MY CREDITS".
8. **Payoff** (70.5-75.5): usage menu, "100% left" zooms to "91% left"; end caption over a slow pull-back of the kitchen.

## Shot list of the reference (absolute times, 24 fps; the template's scene files follow it)

| # | In-Out (s) | Shot | Kind |
|---|---|---|---|
| 1 | 0.00-2.75 | Pink pill → black two-line label "Higgsfield Extension / » in ChatGPT «", white bg with lime + green blur, thin down arrow right, two small squares bottom-left; 2.0-2.75 coloured dots fly in, needle zoom through the label | code |
| 2 | 2.75-5.10 | White chat sidebar (New chat, Pull requests, Scheduled, Plugins, Explore); push in; Plugins row highlights with a blue dot at 4.0 | code |
| 3 | 5.10-7.17 | "Plugins / Work with ChatGPT across your favorite tools", search types the product name, result row with logo and "Open plugin" | code |
| 4 | 7.17-8.25 | Pink desktop left, dark sidebar right: "Code Review" row, then the logo tile + product name; vertical drift | code |
| 5 | 8.25-10.71 | The app window on pink: hero line, then scrolls through All generations and Explore usecases | code |
| 6 | 10.71-11.96 | Hand plugs a "CAM_001" taped SSD into a laptop | live |
| 7 | 11.96-12.67 | Wide: woman at round marble table, laptop, red-flower vase; caption "Please" | live |
| 8 | 12.67-15.17 | Profile close-up; captions build "edit the commercial video for my client" (first build: to 15.52 so "client." is not clipped) | live |
| 9 | 15.17-18.17 | Medium, typing; captions "And fix all possible issues" | live |
| 10 | 18.17-20.12 | Dark chat app on pink: use-case cards slide by, the prompt types, chips (paid-ads, Marketing, Computer use) | code |
| 11 | 20.12-21.17 | Push in to the model name + send button; it turns blue on click; needle into the button | code |
| 12 | 21.17-24.96 | Dark blurred app; white cursor morphs into the glowing blue agent arrow; blob grows into the "Locating footage..." pill | code |
| 13 | 24.96-27.58 | Finder "CAR_FOOTAGE": starts close, pulls back to a 5x5 grid; agent drag-selects; files blur off | code |
| 14 | 27.58-29.96 | Editor ("STILL") bin: clips arrive, sort themselves into folders 01_tracking_shots … 07_clean_plates | code |
| 15 | 29.96-33.62 | Coffee machine: takes the glass pot, puts it back, presses the button | live |
| 16 | 33.62-35.04 | Editor bin again; clips fan down into the timeline | code |
| 17 | 35.04-39.21 | Timeline close-up → full editor, footage in the viewer, clips assemble; two red continuity flags | code |
| 18 | 39.21-44.00 | Dark: chat icon + "Found a continuity error." (types big, settles), then logo + "Let's patch it with some aerial footage." (lime tail) | code |
| 19 | 44.00-45.79 | "Generating" pill, lime pixel shimmer dissolves into the generated aerial clip; carried off | code + footage |
| 20 | 45.79-47.25 | Folder view; "Aerial_1.mp4" chip carried by the agent into 08_aerial | code |
| 21 | 47.25-49.21 | She pours coffee into a mug held in the other hand | live |
| 22 | 49.21-55.83 | "Some shots need cleanup." / "Using Higgsfield Genjutsu for a hybrid production workflow", a tail smear, then a car card that grows to full frame | code |
| 23 | 55.83-59.92 | One continuous car shot; a lime scan bar sweeps left→right and the van is gone behind it | footage + code wipe |
| 24 | 59.92-61.67 | Export panel on pink (brand mark, Fit, 1920 × 1080, Master, L R meters); agent clicks "Export"; panel thrown off | code |
| 25 | 61.67-65.00 | File icon "Car_commercial_final.mp4" pops in; blue "Done." bubble; the system cursor returns | code |
| 26 | 65.00-70.46 | Delight with the mug, hands to cheeks; captions "OH", "MY CREDITS" | live |
| 27 | 70.46-73.00 | Usage menu; needle into "100% left" → "91% left" | code |
| 28 | 73.00-75.50 | Wide pull-back; small caps end caption mid-frame | live |

## The look

| Thing | Rule |
|---|---|
| Format | 1920x1080, 24 fps. Hard cuts between code and live-action; motion transitions only inside the code world. |
| Desktop | Pink wallpaper with soft diagonal folds: `#DB5085`, `#EA719F`, `#F383AD`. Windows float with big soft shadows. |
| App chrome | Dark `#272428` / `#1D1B1F` panels, `#1C1B20` chat background, 1 px borders at 8% white, radius 18-30. Light sidebar white with `#111` text and a `#DFE7F5` selected row. |
| Brand | Lime `#D1FE17` tile with the black squiggle (vector from higgsfield.ai's header `hf-logo__glyph`, tile radius 32/192). Lime for chat keywords, the Generating pill and the scan bar. Never stretched. |
| Agent | White system arrow; the agent arrow is a filled blue gradient (`#8FD3FF`→`#2F7BFF`→`#1A4FD8`) with a cyan glow; its pills are blue gradient capsules with white text. |
| Type | Inter 400-800 (SF Pro stand-in). Chat beats type at 110 px and rest at ~68 px with the icon at cap height. |
| Captions on live-action | White sentence case ~70 px, building word by word with the newest word ghosted, a blue mic disc above; under the chin, never on the face. End caption small caps ~38 px, mid-frame. |
| Motion | Push in on every UI beat; needle zooms with blur into the next beat; directional blur whips; a big line shrinks to its resting size as the next line types under it; typing at a human cadence with a caret. Nothing important appears by opacity alone. |
| Sound | Synthesised music bed (110 BPM, pads, plucks, soft bass and drums by section), clicks / pops / key taps on their frames, soft swells into needle zooms, her voice from the clips; music ducks under live action and deeper under speech. No whooshes. Mix -14 LUFS, true peak -1.5 dBTP. |

## Live-action rules (Higgsfield)

- Reference sheets first, all on neutral grey: the character (turnaround + expressions), props, the product/vehicle in
  Seedream 4.5 (`quality: high`); empty location plates in Soul Cinema at a three-quarter angle. Reuse them for every shot.
- Clips: Seedance 2.5 `omni_reference`, 16:9, 720p, `generate_audio: true` (free); dialogue in the prompt in quotes.
  End every prompt with "Opens directly mid-scene; never show a grey reference sheet or split panels." and say who may be in frame.
- Continuity on every cut: laptop open at the table, the mug in the hand opposite the pot, the same outfit and flowers,
  nobody else in frame, the product unchanged.
- The cleanup shot is one take: generate it with the thing to remove, then a Seedance `video_edit` of that same take
  removes it; the two line up frame for frame and the code wipe switches between them.
- Captions are an overlay layer from the motion project (`?overlay=1`), so a clip can be swapped without touching text.

## Lessons from the first build (2026-10-17)

- **Push in tight.** The reference frames every UI beat close: sidebar items ~60 px, the plugins title ~85 px, chat beats
  resting ~68 px, "Export" ~75 px. A first pass at natural UI size read half as big. Compare at the same timecodes early.
- **Long chat lines must fit whole**: scale the resting pair down until the longest line clears the frame under the push.
- **Keep the brand mark in frame through every push**; choose the push pivot so the mark and the clicked button both stay visible.
- **The brand site's small PNG may squash the glyph**; trust the vector.
- **Higgsfield**: sheets ~1 credit each; Seedance 2.5 720p is 7 credits/s; 4 jobs run at once (the 5th returns 429); some
  prompts come back with a preset suggestion instead of a job: resubmit with `declined_preset_id` (nothing is charged).
- **Check generated designs against real products** (the first car looked like a real model) and name objects precisely
  (the first props sheet gave a French press): pass the location plate as a reference for props.
- **Windows**: the template's `capture.mjs` finds Chrome/Edge and uses `file:///` URLs; the caption layer needs the `html`
  background cleared (`html.overlay`); `timeout` in Git Bash is GNU and kills long jobs silently; render frames as JPG
  (disk is tight); `sound.py` steps bars with an epsilon or float rounding loops forever.
