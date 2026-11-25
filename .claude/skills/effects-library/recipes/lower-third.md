# 6. Lower third

A name and role plate slides in under the speaker like a TV interview: a brand-colour accent bar grows, the dark
plate wipes open left to right, the name rises out of a mask, the role fades in under it; it holds, then wipes shut.
Stills: `example/stills/lower-third-*.png`.

**Use when** the speaker (or a guest) first appears and the viewer needs to know who they are: testimonials
(a testimonial client), expert clips (Health Channel doctors), interviews. Once per person per video.

```js
FX.lowerThird(tl, { host: '#h-cards', t: 0.4, dur: 3, name: 'Ali Khan', role: 'Founder, Khan Dental', x: 120, y: chin + 70 });
```

- **Position:** `y` = chin + 70 or more (on the collar, never touching the chin); `x` 120 (left edge of the safe zone).
  The plate grows to fit the text and the name shrinks if it would pass x 960.
- **Captions** move down under the plate (plate is about 120 px tall) or to the top for those 3 s.
- Role in capitals, 28 px, tracked; name 52 px, 800 weight. The accent bar takes `--fx-brand` (e.g. #00ADEC).
- Timing: bar 0.22 s, plate wipe 0.38 s from +0.08, name rise 0.4 s from +0.16, role from +0.34, out over the last 0.32 s.
- Spell the name exactly as the client gives it; ask if unsure. Never put a name on someone who is not that person.
Sound: none, or one soft click as the plate opens.
