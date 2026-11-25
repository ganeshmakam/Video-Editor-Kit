# 3. Sticker freeze

A white flash, the picture freezes, the background drains to grey and 40% darker, a thick white sticker outline
with a soft shadow appears around the speaker, who springs up 4%, and a name tag pops below the chest. After the hold
it lets go: outline and tag fade, colour returns, and the live video carries on.
Stills: `example/stills/sticker-freeze-*.png`.

**Use when** a person is introduced ("I'm Marcus", "this is Dr. Rao") or for a "that's me, two years ago" beat.
The **voice keeps playing** during the freeze (this is a picture freeze over continuous speech), so on release the
picture jumps to the live frame: place it so the hold ends on a pause or a sentence end.

## 1. Make the stills (source time = the frame to freeze)

```bash
python $FXK/scripts/fx_prep.py freeze --video $W/public/input-video.mp4 --matte $W/public/subject-matte.webm --t 12.0 --out $W/public/img
# -> img/fx-freeze-frame.jpg, -grey.jpg, -person.png (cut-out with alpha), -outline.png (12 px white edge + shadow)
```
Look at `fx-freeze-outline.png` over the frame: the edge must follow the hair cleanly. `--outline 16` for a thicker
edge; `--prefix fx-freeze2` for a second freeze in the same reel.

## 2. Call it (composition time)

```js
FX.stickerFreeze(tl, { host: '#h-cards', t: 12.0, hold: 1.5, name: 'Marcus Chen', role: 'Creator', tagY: chin + 60 });
```

- `tagY`: below the chin and on the chest, never on the face. The person scales 4% around `origin` (50% 55%),
  so the chin moves down a few px: keep 60 px or more.
- Captions keep running above or below the tag for the hold.
- The role line is in the brand colour, the name white.

Timing: flash 0.8 to 0 over 6 frames; grey in 0.2 s; outline in 0.15 s; spring 0.4 s `back.out(2)`; tag at +0.2 s;
hold 1.5 s; release 0.33 s.
Sound: a camera-shutter-like click or soft low hit on the freeze (`sfx/click.mp3`), nothing on release.
