# 5. Chat intro

About 2.6 s before the video: a generic dark phone chat. A thumbnail of the clip is attached; "/" is typed and a
card pops up with the command and a one-line description; the rest of the command types key by key with each key
lighting on the keyboard; send: the thumbnail flies up as a sent message with a brand pill, "Editing with /command..."
appears with a spinning star; a dark dot-grid tile appears, its dots grow into the first frame of the video, the
tile grows to full screen, hard cut. Stills: `example/stills/chat-intro-*.png`.

**Use when** the reel is an ad for an AI tool or a "watch me make this with AI" piece (Higgsfield-Motion agent ads,
SaaS-style product ads, the user's own channel). **Not** for client testimonials or talking-head advice
reels. It is a designed, generic chat, not a copy of any real app: no real app's logo, name or exact layout.
For a branded product, pass the product's colour as `--fx-brand` and say so in the report.

```js
const I = 2.6;   // the footage and every other effect start I seconds later
FX.chatIntro(tl, {
  host: '#h-top', t: 0, dur: I,
  command: '/tier-list',
  desc: 'Ranks your tools live',          // about 4 words: it is on screen only ~1 s
  thumb: 'img/fx-first.jpg',              // attached thumbnail
  first: 'img/fx-first.jpg',              // the first frame of what follows (for the dot reveal)
  brandHex: '#F5E37A'                     // the key-light colour (same as --fx-brand)
});
```
```bash
python $FXK/scripts/fx_prep.py still --video $W/public/input-video.mp4 --t 0 --out $W/public/img/fx-first.jpg
```
In the page, give `#bg-video` and `#fg-matte` `data-start="2.6"`, the composition `data-duration` = video + 2.6,
and write every later time as `I + source time` (the demo uses `const S = s => I + s`). Shift the transcript the same.

- `host` must be the top layer (above captions). The voice must not start under the intro: if the clip speaks at
  0.0, the intro sits before it (as above), never over it.
- Longer description or a slower feel: `dur: 3.4` (every step slows together).
- The command is typed lower case; letters light their key, symbols just appear.
Sound: `sfx/key-press.mp3` per letter (very low, ~0.08), `sfx/pop.mp3` on send, `sfx/sparkle.mp3` on the reveal.
