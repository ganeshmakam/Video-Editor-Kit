---
name: effects-library
description: "A shared library of eight ready, tested effects for any vertical HyperFrames reel, usable inside every style skill (Marc, Motion-Design, Vox, Warikoo, Whiteboard, Higgsfield-Motion, YouTube edit): over-the-shoulder push with BEFORE/AFTER cards behind the speaker, tier list, sticker freeze-frame with name tag, colour-grade wipe, chat-style command intro, lower third, a reel transition set (whip pan, flash, circle wipe, light leak, stutter, RGB split) and the platform safe-zone check, plus a 16-effect HUD pack learned from the Arcads MCP Short (type stack, strike-out logos, node connect, command-to-applied chip, magazine cover, white stage, energy mode, audio timeline, storyboard grid, auto-cut strip, caption takeover, odometer offer, comment-to-DM CTA and more; recipes in recipes/hud-pack.md). One JS file (fx-library.js) adds each effect to the page's timeline with one call; fx_prep.py makes the stills and clips they need. Use when the user names one of these effects (\"over the shoulder\", \"tier list\", \"freeze frame with name\", \"sticker freeze\", \"before and after grade\", \"chat intro\", \"typing command intro\", \"lower third\", \"name bar\", \"whip pan\", \"circle wipe\", \"light leak\", \"glitch cut\", \"RGB split\", \"stutter\", \"safe zone\", \"HUD pack\", \"Arcads style\", \"magazine cover\", \"storyboard grid\", \"auto-cut strip\", \"odometer\", \"comment to DM\", \"the edit obeys the words\"), asks for \"an effect from the library\", or when a creative brief calls for one of them."
---

# Effects library

Eight effects, rewritten for our HyperFrames pipeline from the timing recipes in the AlgoVault "claude-video-edits"
pack (MIT, audited 2026-11-04: no code was taken, only the frame timings). Each one is a single function call
on the page's timeline. Tested together on Reel-1 footage in `videos/_effects-demo` (`example/effects-demo.html` is
that page; `example/stills/` holds the checked frames). Look at the stills before using an effect.

**This library does not replace a style.** The style skill (Marc, Warikoo, Vox...) still decides the look, the
captions, the sound and the pacing. The library gives it extra moves. **Creative direction first:** an effect goes
in only if the brief has a reason for it (graphics must tell the story). One showcase effect per reel is usually
right; two at most. Never stack them to fill time.

## The eight

| # | Effect | Call | Needs cut-out | Use it when the speaker... | Recipe |
|---|---|---|---|---|---|
| 1 | Over the shoulder | `FX.overShoulder` | yes | compares a before and an after number | `recipes/over-the-shoulder.md` |
| 2 | Tier list | `FX.tierList` | no | ranks a set of tools, habits, options | `recipes/tier-list.md` |
| 3 | Sticker freeze | `FX.stickerFreeze` | yes (stills) | introduces themselves or a person in frame | `recipes/sticker-freeze.md` |
| 4 | Grade wipe | `FX.gradeWipe` | no | talks about a transformation, a glow-up, editing | `recipes/grade-wipe.md` |
| 5 | Chat intro | `FX.chatIntro` | no | ad / "I made this with AI" reel; agent ads | `recipes/chat-intro.md` |
| 6 | Lower third | `FX.lowerThird` | no | first appears and the viewer needs a name + role | `recipes/lower-third.md` |
| 7 | Transitions | `FX.whip` `FX.flash` `FX.circleWipe` `FX.lightLeak` `FX.stutter`, RGB split in ffmpeg | no | changes topic at a source cut | `recipes/transitions.md` |
| 8 | Safe zone | `fx_prep.py safe` | - | always: run on the snapshots of every reel | `recipes/safe-zone.md` |

### HUD pack (#9–#24, recipes only: build in the page first, then move the tested function into fx-library.js)

Learned 2026-11-18 from the Arcads MCP Short (5.15M views; teardown in `creator-teardowns/dkw7jqzknqw/`). One idea
ties them: **the edit obeys the words** (the speaker names a change, the video makes it within ~0.5 s). All in
`recipes/hud-pack.md`, with the shared HUD look (mono micro-labels, status chips, panels in the top third).

| # | Effect | Needs cut-out | Use it when the speaker... |
|---|---|---|---|
| 9 | Type stack | no | opens with a bold claim (sans caps + italic serif, accent keyword, blur-in per word) |
| 10 | Strike-out logos | no | says "no X, no Y, no Z" (icons pop, red X draws, zero chip) |
| 11 | Node connect | no | connects one tool to another (dotted path, chip rides it, CONNECTED toggle) |
| 12 | File card with stamps | no | drops in raw material (file card, BAD TAKE stamps, duration chip) |
| 13 | Viewfinder + clock | no | says "minutes later" / "what you're seeing now" (clock chip, REC brackets) |
| 14 | Meters to zero | no | claims zero skill or zero effort (bars at 0 %, LVL 0) |
| 15 | Command → applied | no | gives a command to a tool (prompt bar types, ✓ APPLIED chip, footage changes) |
| 16 | Magazine cover | yes | says "looks like a magazine / cover / premium" (masthead behind the head, border, barcode) |
| 17 | White stage | yes | says "clean, minimal, black and white, Apple-style" |
| 18 | Energy mode | no | says "energetic, faster, more hype" (meter, punch per word, one giant word per word) |
| 19 | Audio timeline | no | talks about sound, music, SFX, mixing |
| 20 | Storyboard grid | no | talks about planning, shots, approval before render |
| 21 | Auto-cut strip | no | talks about cutting silences, mistakes, repeats |
| 22 | Caption takeover | no | names a caption change; the captions change on that word |
| 23 | Odometer offer | no | states an offer number the client has confirmed |
| 24 | Comment-to-DM CTA | no | closes with "comment KEYWORD and I'll send it" |

## Setup in any project (once)

```bash
FXK=.claude/skills/effects-library
cp $FXK/template/fx-library.js $W/public/
```
In `src/index.template.html`, after `gsap.min.js`:
```html
<script src="fx-library.js"></script>
```
Set the client colour once: `:root { --fx-brand: #00ADEC; }` (a client blue), `#E86E25` (a client orange), `#F5E37A` (Marc yellow).
Then, inside the page script where `tl` exists, call the effect, e.g.
`FX.lowerThird(tl, { host: '#h-cards', t: 0.4, dur: 3, name: 'Ali Khan', role: 'Founder', y: chin + 70 });`

`host` is any full-frame `.card-host` div that already exists on the page (the style's card layer, under the captions).
Effects that move the camera (`overShoulder`, `whip`) act on `#video-zoom`; effects behind the head use `#behind`
and `#fg-matte`, the same element names every style page already uses.

## Rules for every effect (they come from the user's notes)

- **Measure the head in every source clip first** (gridded frames, as in the style skills): hair top, chin, head
  left/right. Every recipe gives positions as "chin + N" or "beside the head", never fixed numbers.
- **Nothing on the face.** Panels, tags and lower thirds start at least 70 px under the chin. Check it with the
  safe-zone overlay and a `--face` box (recipe 8).
- **Captions keep running** (every word captioned in the styles that caption). When an effect takes the chest
  (tier list, lower third, freeze tag), move the captions to the top of the frame (y 112 to 240) or down below the
  panel for that window, as Marc does for the comment sheet. Never drop words.
- **Text fits its container.** The library shrinks names, values and chips to fit (`FX.fit`); still check a full-size
  crop of the longest label.
- **28 px minimum** for anything meant to be read (the HyperFrames phone floor). All library labels are 28 px or more.
- **No emoji.** Every icon in the library is a drawn SVG.
- **Real numbers only.** BEFORE/AFTER values, tier rankings and names come from what the speaker says or the client
  gives. Never invent results.
- **One animated blur per reel** (the Marc rule). `overShoulder` and `whip` each use it: if a reel uses one of them,
  drop the style's blur dip, or pass `blur: false`.
- **The cut-out is only on during depth windows.** `overShoulder` switches `#fg-matte` on and off itself; keep other
  depth windows from overlapping it, and keep them all 0.003 s clear of a source cut.
- **Sound follows the style skill** (Marc: no whooshes; use a soft low hit instead). Suggested hits are in each recipe.

## Check before render (every time)

```bash
npx hyperframes check public                  # 0 errors; read every warning (flash frames, unread lines, small type)
npx hyperframes snapshot public -o snaps --no-end --describe false --at <start+0.1, middle, end-0.1 of each effect>
python $FXK/scripts/fx_prep.py safe snaps/frame-*.png --face <x0,y0,x1,y1 of the head in that clip>
```
Read the `*-safe.png` frames: text inside the red box, nothing inside the cyan face box.

## Lessons from the test build (2026-11-04)

- A plate that is revealed by a clip-path showed fully for 2 frames before its wipe started: set every start state
  with `tl.set` at the effect's first frame. The library does this; do the same for anything added around it.
- With the camera held over the right shoulder, the BEFORE card sat half off the frame edge ("04"): the card that is
  not in focus fades out and comes back for the settle.
- A blocky `display:block` label measured as its box, not its text, and was shrunk to 18 px: fit only `max-content`
  or inline text.
- A light leak inside a card host does not blend with the footage (the host is its own stacking context): it sits on
  `#stage` with `mix-blend-mode: screen`.
- A second graded clip on top of the footage hid later baked effects: bake the grade into `input-video.mp4` instead.

## Feedback log (add every note about these effects here as a rule)

- **Choose by the script, not by the menu (creator client, Reel-1, 2026-11-04):** the user asked "don't just add all the effects... read the emotions, the pacing". Write each effect's yes/no and the reason into the brief. That reel used ONE library effect (grade wipe on the turn word "Diwali") and rejected the rest for stated reasons.
- **Sticker freeze + grade wipe as one story (coaching client, Reel-4, 2026-11-10):** freeze on "That's it." (his part is over), then on release the flat clip shows and the wipe lands on "everything" (the team takes over). Bake the grade into the footage from the freeze release, and make the cut-out from the same graded footage so depth shots match. **The cut-out picks up props next to the head (a globe), and the whole face and both ears must stay (user, 2026-11-11: "make the cutout effect where his complete face is left and right ear also").** A wide rectangle blanked over the globe sliced his ear and cheek off in a straight line. Correct method (`videos/reel-4-marc/src/freeze_clean.py`): measure where the prop meets the head on a gridded full-size crop; blank only the prop's band, stopping a few px short of the head edge; then keep only the connected body (flood-fill from a point on the face, then MaxFilter(9) so soft edges survive). PIL gotcha: copy an image made with `Image.fromarray` before `ImageDraw.floodfill`, or the fill silently does nothing. Check the composite at full size for both ears before rendering. **Then the user still saw one ear missing: his head was turned, so the far ear was not in the footage at all, and the freeze was removed ("if you don't have that frame, remove the cutout effect").** Rule: before choosing a sticker freeze, check the SOURCE frame (not the matte) shows the whole face and both ears; if the head is turned, pick another frame within the word or skip the effect, and caption the words it carried. Hold of 0.5 s when a caption follows within 0.7 s, so the tag clears first.
- **A silent clip + a script = a text reel with B-roll (creator client, Reel-2, 2026-11-08):** asked how to use a script on a 10 s silent smile clip, the user chose "the whole script on the screen part by part, extend the script, add B-rolls if needed". Pain lines go on B-roll (her smiling face fights painful words); her own shots carry the intro, the reassurance and the call to action. 720p stock looks soft cropped to vertical: show it as a sharp square card over a blurred fill of the same shot. Build the footage as two pre-cut tracks (base + card); re-join segments with the concat FILTER plus `setsar=1` (stream-copy concat of mixed sources broke the timing). Built in `videos/creator-reel-2`.
- **HUD pack learned from a reference (2026-11-18):** the user asked to break down the Arcads MCP Short, map its effects against this library and add the new ones. 7 of its 26 effects were already here (grade wipe, light leak, floating cards, giant words, punch zooms, logo pills, chat bubble), 3 partly, 16 new → `recipes/hud-pack.md`. Swap the reference's blue for the client colour; only use the pack where the script names an action or a change.
- **Over the shoulder needs open wall beside the shoulders:** in a tight selfie where the hair fills the frame edge to edge, cards in `#behind` vanish under the cut-out. Check the gridded frames for visible background at neck height before choosing it.
- **Grade wipe + playing-small frame pair well:** for a heavy-to-light story, put the flat clip INSIDE `#video-zoom` (not on the stage) so the shrink moves both layers; make the "flat" a heavy grey (hue=s=0.12, darker, cool) instead of the log look; hide the BEFORE/AFTER pills (`.fx-gw-pill{display:none}`) when the change is an emotion, not an editing claim. Shrink from a high origin (540px 420px) so the frame's edge stays clear of the chest captions. Built in `videos/creator-reel-1`.
