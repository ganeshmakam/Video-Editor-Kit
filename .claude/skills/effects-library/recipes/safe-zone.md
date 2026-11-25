# 8. Safe zone check (every reel)

Instagram Reels, TikTok and YouTube Shorts cover the edges of a 1080x1920 frame with their own buttons, the
username, the caption and the audio line. Anything that must be read stays inside:

| Edge | Keep clear | Covered by |
|---|---|---|
| Top | y 0 to 220 | "Reels" title, camera icon, status bar |
| Bottom | y 1580 to 1920 | username, caption, audio line, progress bar |
| Right | x 960 to 1080 | like, comment, share, save buttons |
| Left | x 0 to 120 | the caption's start, and symmetry |

Footage, backgrounds, logos-as-texture and decoration can run full frame; **text, numbers and faces of cards** go
inside x 120-960, y 220-1580.

```bash
python $FXK/scripts/fx_prep.py safe snaps/frame-*.png --face 330,420,790,1110
# writes frame-...-safe.png: red tint outside the zone, red box = safe zone, cyan box = the head (hair top to chin)
```
Read every `-safe.png`: no reading text in the red, nothing inside the cyan box, captions under the cyan box.
Use the head numbers measured for the source clip that is on screen in that snapshot.

Where an existing style's measured zone crosses this (Marc's top-strip cards start at y 104), keep the card's
*text* below y 220 where it can be, and say in the report which element sits in a platform zone. Do not silently
move a measured style rule.
