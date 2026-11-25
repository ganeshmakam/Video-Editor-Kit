# 4. Grade wipe (before / after colour)

The shot starts flat and washed out like ungraded log footage; a thin bright line of light wipes left to right and
leaves a rich cinematic grade behind it (warm highlights, slightly teal shadows, soft vignette, natural skin).
BEFORE and AFTER pills sit near the top; once the wipe finishes only AFTER stays.
Stills: `example/stills/grade-wipe-*.png`.

**Use when** the story is a transformation: "this is what editing does", a glow-up, a brand refresh. The flat look is
made, not the client's real raw footage: never present it as their actual "before".

## How it is built (no CSS filters on video)

The graded footage is the main video. A short muted **flat** clip of the same frames sits on top of it, and the line
clips it away (`clip-path`). Both looks are made with ffmpeg before the build.

```bash
# a) grade the footage itself from the wipe onward (or the whole reel): add to the step-2 ffmpeg -vf of the style
#    eq=contrast=1.07:saturation=1.07:enable='gte(t,T0)',colorbalance=rs=-0.04:gs=0.01:bs=0.05:rh=0.04:gh=0.01:bh=-0.03:enable='gte(t,T0)',vignette=angle=PI/5:enable='gte(t,T0)'
#    (T0 = a source cut, so the look changes on a cut; drop the enable= parts to grade the whole reel)
# b) the flat clip, from T0 for as long as BEFORE should show (about 0.7 s before the wipe + the wipe)
python $FXK/scripts/fx_prep.py flat --video <ungraded source> --t 15.3 --dur 1.6 --out $W/public/fx-flat.mp4
```
`fx_prep.py graded` makes a separate graded clip instead of baking, only if the reel's footage must stay ungraded;
it then covers later effects, so prefer baking.

```html
<!-- a direct child of #stage, above #video-wrap, below the card hosts -->
<video id="flat-vid" class="clip clipvid" src="fx-flat.mp4" playsinline muted
       data-start="<T0>" data-duration="1.6" data-media-start="0" data-track-index="5" style="z-index:3;"></video>
```
```js
FX.gradeWipe(tl, { host: '#h-cards', flat: '#flat-vid', t: 16.0, wipe: 0.67, from: 15.3, end: 17.6, y: 240 });
```

- `t` lands on the word that names the change ("...and then I graded it").
- Pills at `y` 240, x 120 / right 120: above the hair in most clips; move lower if the hair is above 300.
- Do not zoom `#video-zoom` while the flat clip is on (the clip is outside it and would split).
- A flash on the cut into the flat shot reads well (`FX.flash`).
Sound: a soft riser through the wipe (`sfx/riser.mp3`, low) if the style allows.
