---
name: script-to-video
description: "Make a complete video from a script, with no camera footage: a voice-over (AI voice in English, Hindi or another language, or the client's own recording), animated visuals built in code with the huashu-art-motion engine (optionally with AI stills or AI clips), kinetic headlines or captions, music, sound effects and a branded end card, rendered 1080x1920 or 1920x1080 locally. Eight proven looks: flat explainer, kinetic type with illustrated objects, cinematic AI stills animated in code, character animation, Pixar-style 3D, brand data explainer, clay stop-motion story, and art-history styles. Use whenever the user gives a script or topic and says 'make a video', 'explainer', 'animated reel', 'health tip video', 'like the Health Channel videos', 'like Fruit vs Juice / Monkey Trap / Walking / Fatty Liver', 'like the CoinLend video', 'clay story', 'Pixar style', 'no footage', or asks for a video in Hindi with an AI voice. Not for editing talking-head footage (use the style skills for that)."
---

# Script to video

A script in; a finished, branded, voiced animated video out. Built for a health-tips series (Insulin Resistance,
Fruit vs Juice, Monkey Trap, Walking, Fatty Liver), the CoinLend Bitcoin-loan explainer and the Clay Story. Each of
those is kept in `routes/<route>/` as a worked example: its creative brief, shot list (`镜头表.md`), script
(`文稿.txt`), the scene code it added to the engine, its audio scripts and its director's review. Read the route
folder before building in that look. Copy the method, never the content: compositions, characters and copy are
designed fresh for every client.

**The engine is `huashu-art-motion`.** Load that skill too: its `scripts/engine/` is the renderer, its grammar cards
(`references/动画语法/`) and style cards (`references/风格配方/`) are the building blocks, and its `qa.py` and
`deliver.py` are the quality gates. Its docs are in Chinese; read them anyway, the code and numbers are what matter.

**Creative direction first.** Run the `creative-direction` skill before building: the brief sets the insight, the
single idea, the proof device (one concrete object that carries the idea), the arc, the hero moment, and offers
three routes with different compositions (huashu's "three directions" gate). Wait for the user's OK.

## Inputs to collect (ask only for what is missing)

| Input | Notes |
|---|---|
| Script | Verbatim. The voice reads it exactly. On-screen numbers must match the spoken ones |
| Language | English, Hindi or other. Hindi on screen uses Devanagari headlines or small labels |
| Voice | AI voice (Higgsfield TTS or ElevenLabs connector), free voice (edge-tts), or the client's own recording |
| Look | One of the routes below, or "recommend" |
| Format and length | 9:16 1080x1920 (default) or 16:9. Length follows the script: about 150 words a minute |
| On-screen words | Captions (every word), kinetic headlines only (the Health Channel default), or both |
| Brand | Colours, logo file, font if any, end card lines (follow line, links, disclaimer) from `Client/<Name>/` |
| Music and sound | Quiet bed and soft effects by default. Always deliver a with-music and a no-music version |

## The routes (looks)

| Route folder | Look | Use it for | Needs |
|---|---|---|---|
| `flat-explainer` | Kurzgesagt-style flat world, one metaphor (lock and key), camera travels through it | Explaining a mechanism simply (health, science) | Code only |
| `kinetic-objects` | Kinetic headlines that become the object, over 2.5D illustrated evidence objects | Comparisons and myths ("juice vs fruit") | Code only |
| `cinematic-ai-stills` | Photoreal AI stills (characters on green screen, keyed), animated and composited in code, a few AI clips | Parables, emotional stories, mindset | AI image generation (Higgsfield / Nano Banana / GPT image), optional Kling clips |
| `character-walk` | A character animated from an AI-generated 8-frame cycle over panorama plates, x-ray scan reveal into a code-built body world | Body and fitness explainers with a person doing the thing | AI image generation (one character sheet + cycle) |
| `pixar-3d` | Pixar-style 3D stills with motion from objects in code (droplets, keys, gauges) | Warm, family-friendly health or education stories | AI image generation (character sheet + props) |
| `brand-data` | The brand mark becomes the metaphor; 2.5D coins, gauges, charts, mono labels, captions in the brand colour | Finance, SaaS, product explainers with numbers | Code only |
| `clay-story` | Claymation stills (Aardman look) animated with image-to-video, HTML overlays | Story-led brand ads, humour | AI images + AI video (Kling via Higgsfield) |
| huashu art styles | 36 art styles (`references/风格配方/INDEX.md`, overview in `assets/全风格总览.jpg`): cave painting to Bauhaus, Ghibli, 8-bit, vaporwave | Art-led reels, "through the eras" films | Code only |

The huashu explainer grammars can also lead a film: 3b1b math, keynote UI, finance chart, Kurzgesagt, Vox
investigation board, whiteboard, storytime, kinetic type, presenter explainer (`references/09-视频动画语法.md`).

## Pipeline

```bash
SK=.claude/skills/script-to-video; HU=.claude/skills/huashu-art-motion
W=videos/<project>; mkdir -p $W/audio $W/art $W/review $W/qa $W/output
cp -r $HU/scripts/engine $W/engine            # a fresh engine per film
```

1. **Brief and shot list.** creative-direction brief (approved), then `$W/镜头表.md` from huashu's
   `references/镜头表模板.md`: one row per beat with the concrete object and what it does, the on-screen words, the
   time. Lint it: `uv run $HU/scripts/storyboard_lint.py $W/镜头表.md --script $W/文稿.txt`.
2. **Voice first.** Every cut is timed to the words, so the voice comes before any animation.
   - Higgsfield connector: text-to-speech with the chosen voice (Health Channel used "Anika", Hindi and English; CoinLend an
     Indian-English ElevenLabs voice through Higgsfield, about 1.5 credits per 30 s). Save `$W/audio/vo_raw.mp3`.
   - ElevenLabs connector, if connected: same idea.
   - Free: `edge-tts --voice en-US-AndrewNeural --rate=-8% -f script.txt --write-media $W/audio/vo_raw.mp3`
     (Hindi: `hi-IN-SwaraNeural` or `hi-IN-MadhurNeural`). Check Microsoft's terms before commercial use.
   - Client recording: drop it in `inbox/`, clean it with ffmpeg (`highpass=80,afftdn,loudnorm`).
   Trim long pauses, keep 0.3 s of air at the start, save `$W/audio/vo.wav`.
3. **Word timings.** `$VPY $SK/scripts/transcribe.py $W/audio/vo.wav $W/audio/words.json --lang hi` (or `en`).
   For Hindi, check the words against the script and fix spellings in the JSON; the script is the truth.
4. **Art (AI routes only).** One character sheet per character first, then every pose with the sheet as reference,
   on green `#00B140` when it will be keyed; background plates with no characters; props as sheets split into
   sprites. Prompts in `$W/art/prompts.md`. People are generated, organs and objects never get faces. Keep every
   generation's job id in `SOURCES.txt`.
5. **Build.** Write the film as scenes in `$W/engine/eras_<project>.js` plus a scene library folder, exactly as
   the route example does (`window.FILM_SIZE`, `window.ERAS` with a `dur` per beat, `SCENE_LIBS`). Beats of 2 to 8
   s, hard cuts or one of huashu's transitions, the camera rules in huashu's `镜头语言.md` (push in, then pull out
   or glide; fast moves only for reveals). Stills check per beat:
   `uv run --with playwright python $W/engine/render.py --solo <id> --stills 0.5,2 --out $W/stills/<id>`.
6. **Render.** `uv run --with playwright python $W/engine/render.py --out $W/render/film.mp4`. Count the frames
   against the voice length before mixing.
7. **Mix.** Copy `$SK/scripts/mix.py`, set the duration and the cue list (sound effects from `videos/_shared/sfx/`
   at -15 to -20 dB on the beats they belong to), music bed at about -23 dB with 1.5 s fade in and 3 s fade out,
   loudness -14 LUFS, true peak -1.5. It writes `<project>_music.mp4` and `<project>_nomusic.mp4`.
8. **Check.** huashu `qa.py` then `deliver.py` (red light means fix and re-render), an independent review by a
   fresh agent that only watches the film (write it to `$W/审片/review-1.md`), and the director's review from
   creative-direction (`$W/review/director-review.md`). Deliver both files from `$W/output/`.

## Rules learned on the Health Channel and CoinLend films

- **The voice comes first; its word times drive every cue.** Never animate to a guessed timing.
- **One look, one palette, to the last frame.** No blue-purple gradients or starfields (the "AI look"). Use the
  client's colours (Health Channel: green `#72B831`, blue `#016195`).
- **Every beat shows a concrete object doing something.** Abstract ideas get a proof device (a key that fails in a
  lock, a fist that will not leave a pot, GLUT4 doors that open). If a row of the shot list has no object, it is not
  ready.
- **Headlines act out what they say** (kinetic-objects route): they slam, rise from a slot, get struck through,
  settle into the end card. Small Hindi labels name things; no subtitles unless asked.
- **Frame-shrink device for the low point** (user favourite): the whole frame shrinks and greys on the heaviest
  line, then snaps back to full frame and colour on the release, with the music returning.
- **Health content:** keep a gentle, hopeful tone, add the condition the script states ("if your doctor allows"),
  and put "Educational content, not medical advice." on the end card.
- **Motion gate:** huashu's `deliver.py` flags films that feel like slides (too few in-shot moves). Fix with real
  moves in the scene, not with a push-in on every beat (a push every 2 s was rejected as "too many, too fast").
- **Pixar route:** people appear in held moments; the motion comes from objects (droplets, food, the key,
  glucose, gauge, scale needle). The user preferred this to AI video for that film.
- **Same end card across a series.** Build it once per client and reuse the scene.
- **Two deliverables every time:** with music and without music.

## Report with every delivery

Length, look, voice used (and credits if paid), every AI generation used with its source, music and sound
sources with licences, anything in the script that could not be shown literally and what was shown instead.

## Feedback log (add every note from the user here as a rule, with the date)

- (empty: add notes as they come)
