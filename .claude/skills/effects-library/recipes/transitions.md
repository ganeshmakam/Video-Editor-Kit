# 7. Reel transitions

Five page transitions and one baked one, for a **source cut** (or a jump cut in one long take). The default is
still the hard cut: use a transition only where the topic turns, one or two per reel, never the same one twice in a
row. Stills: `example/stills/transitions-*.png`.

| Transition | Call | Feel | Good for |
|---|---|---|---|
| Whip pan | `FX.whip(tl, { t: CUT, dir: 1 })` | fast sideways blur swipe through the cut | energy, "next" |
| Flash | `FX.flash(tl, { host, t: CUT })` | 4-frame white punch | a reveal, into a new look |
| Circle wipe | `FX.circleWipe(tl, { host, t: CUT, still, cx, cy })` | a brand ring opens the next shot from the face | a new chapter |
| Light leak | `FX.lightLeak(tl, { t, dur: 0.8 })` | warm film leak sweeps across | warm, emotional turn |
| Stutter | `FX.stutter(tl, { host, t, stills })` | the picture steps back and forth 6 times | a beat drop, "wait..." |
| RGB split | ffmpeg `rgbashift` in step 2 | chromatic split on 5 frames | glitchy, tech topics |

## Notes per transition

- **Whip:** 0.12 s out (to x -240, scale 1.45, blur 16) + 0.16 s in. The sideways move never exceeds
  `540*(scale-1)`, so no black edge. It uses the reel's one animated blur. Cut-out off around it.
- **Flash:** put it on the cut frame; `peak` 0.85 by default.
- **Circle wipe:** needs a still of the outgoing shot one frame before the cut:
  `python $FXK/scripts/fx_prep.py still --video $W/public/input-video.mp4 --t <CUT - 0.033> --out $W/public/img/fx-cut-a.jpg`.
  `cx, cy` = the centre of the new shot's face, so the circle opens on him. 0.4 s, ring in `--fx-brand`.
- **Light leak:** screen-blended, sits on `#stage` (`stage` option) with `z` 8 (above video, under cards and
  captions). Centre it on the cut (`t = CUT - dur/2`) to hide it.
- **Stutter:** three stills 0, 2 and 4 frames back from `t`:
  `python $FXK/scripts/fx_prep.py stutter --video $W/public/input-video.mp4 --t <source t> --out $W/public/img`.
  Take the stills from the footage as it looks in the reel (graded if it is graded). The voice runs on.
- **RGB split:** bake it into `input-video.mp4` in the style's step-2 ffmpeg, two steps around the cut:
  `rgbashift=rh=-16:bh=16:enable='between(t,CUT-0.067,CUT+0.033)',rgbashift=rh=-7:bh=7:enable='between(t,CUT+0.033,CUT+0.1)'`.
  It costs nothing in the page.

Sound follows the style: Marc has no whooshes (use `sfx/impact-bass-1.mp3` low); the YouTube skill allows
`sfx/whoosh-short.mp3` for the whip; `sfx/glitch-1.mp3` for the RGB split.
