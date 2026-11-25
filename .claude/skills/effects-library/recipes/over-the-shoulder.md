# 1. Over the shoulder

The camera pushes in over one shoulder as a BEFORE card pops **behind** the speaker, swings across to the other
shoulder for the AFTER card, then settles back to centre with both numbers side by side. The cards sit in `#behind`
under the cut-out, so the head and shoulders overlap them: it looks like they are in the room.
Stills: `example/stills/over-the-shoulder-*.png`.

**Use when** the speaker says two numbers that are a before and an after ("from 1,204 views to 412K"). Start it so the
BEFORE card pops on the first number and AFTER on the second: shift `t` and, if the words are far apart, stretch `dur`.
**Do not use** for one number, for a list, or in a calm testimonial (a testimonial client's note: calm, one thing at a time).

```js
FX.overShoulder(tl, {
  t: 8.6,             // start; BEFORE pops at t + 0.33*dur/2.8, AFTER at t + 1.33*dur/2.8
  dur: 2.8,           // 2.8 s is the tested speed; up to 4.0 if it feels rushed (every move slows together)
  left:  { label: 'Before', value: '1,204', x: 100, y: 860, w: 280 },
  right: { label: 'After',  value: '412K',  x: 700, y: 860, w: 280 },
  scale: 1.3,         // push-in; the sideways move is capped at 540*(scale-1) so no black edge ever shows
  blur: true          // motion blur peaks mid-move, gone on holds; this is the reel's one animated blur
});
```

## Placing the cards (per source clip)

- **Height:** about neck height, `y` = chin - 250 to chin - 150 (Reel-1 clip 2, chin 1110: y 860). The head is
  narrower at the neck, so more of the card shows.
- **Sideways:** the left card's text must clear the head's left edge; the right card's number is right-aligned and
  must clear the head's right edge. At most the card's edge tucks behind the hair (the "readable depth word" rule).
- **On screen after the push:** `screen_x = 540 + (x - 540) * scale + shift`. The card in focus must land inside
  x 120 to 960. The library caps `shift` at `540*(scale-1)`.
- **Captions:** they sit outside `#video-zoom`, so they do not move. Recheck the chin after the push:
  `chin_on_screen = 768 + (chin - 768) * scale` (origin 50% 40%); captions stay 70 px below that.
- AFTER takes the brand colour; BEFORE stays white.

## Timing (30 fps frames of the 2.8 s version)

| Frames | Camera | Cards |
|---|---|---|
| 0-5 | centred | - |
| 5-20 | slide + push to 1.3x over the left shoulder | BEFORE pops at 10 (spring 0.8 to 1) |
| 20-27 | hold with a tiny drift | |
| 27-36 | out to 1.12x, sliding back across | BEFORE fades 30-36 (would sit half off the edge) |
| 36-46 | push to 1.3x over the right shoulder | AFTER pops at 40 |
| 46-55 | hold | |
| 55-70 | settle to centre, no zoom | BEFORE returns 58-66: both read side by side |
| 72-82 | | both fade |

Sound: a soft pop on each card (`sfx/pop.mp3`, volume ~0.13), and a low hit on AFTER if the style allows.
Do not run a scale on `#video-zoom` from anything else in this window (no slow push, no orbit).
