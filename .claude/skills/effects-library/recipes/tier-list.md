# 2. Tier list

A dark panel builds under the face: rows S, A, B, C, D with coloured labels; items drop into their rows one at a
time with a small bounce; the status pill reads "Ranking AI tools..." with a spinner and crossfades to "Ranked" with a
tick when the last item lands. Stills: `example/stills/tier-list-*.png`.

**Use when** the speaker ranks things. Each item should land on the word that names it: pass `at` per item.
Rows are tiers, so several items in one row is correct here (the one-item-per-row rule is for checklists).

```js
FX.tierList(tl, {
  host: '#h-cards', t: 3.6, dur: 3,
  y: chin + 70,                  // never over the face; the panel is about 470 px tall
  topic: 'AI tools',
  rows: {
    S: [{ name: 'Claude', at: 4.10 }],                 // land on the spoken word
    A: ['Notion', 'Perplexity', 'Zapier'],             // no `at`: one every 4 frames after the panel arrives
    B: ['Canva', 'Gemini'], C: ['ElevenLabs', 'Midjourney'], D: ['Siri']
  },
  logos: { Claude: 'logos/claude.svg' },               // optional: a logo tile instead of a text chip
  step: 4 / 30                                         // gap between items without `at`
});
```

- **Panel:** x 120 to 960, 470 px tall, so it fits only when `chin + 70 + 470 <= 1580` (the safe zone bottom).
  If the chin is lower, pass `tiers: ['S','A','B','C']` (one row fewer, -74 px) or move the captions to the top
  and use the space under the chin.
- **Captions** move to the top (y 112 to 240) while the panel is on.
- **Logos:** Simple Icons, as in the Marc rules. Naming a brand the speaker did not say implies a claim: flag it.
- A full row shrinks its chips to fit (down to 20 px; check a crop, and split a long row if it shrinks).
- The panel stays at least 0.9 s after "Ranked" before it fades, so the ranking can be read.

Sound: a soft click per item (`sfx/click-soft.mp3`, ~0.2), a chime on "Ranked".
