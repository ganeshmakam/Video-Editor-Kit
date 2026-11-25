"""Music bed + UI sounds for the motion edit, synthesised in code (higgsfield-motion-saas sound_kit: numpy only, no samples).
Timing comes from the film's own cue list:  node scripts/capture.mjs film/index.html review --cues audio/cues.json
    python scripts/sound.py            -> audio/music_sfx.wav
Dialogue and production sound come from the clips and are laid in by assemble.py, which also ducks this bed under speech.
House rule: no whooshes. Transitions are carried by the music and soft ticks, not swooshes.
"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # sound_kit.py ships next to this script
import sound_kit as S  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cues = json.load(open(os.path.join(ROOT, 'audio', 'cues.json')))
DUR = float(os.environ.get('SOUND_DUR', cues['comp']['duration']))   # SOUND_DUR=10 for a quick test
S.init(DUR, seed=11)
BPM = 110; beat = 60 / BPM; bar = 4 * beat

# F maj7 · A min7 · D min7 · Bb maj7 (one chord per bar), voiced around middle C
CH = [[53, 57, 60, 64], [57, 60, 64, 67], [50, 57, 60, 65], [46, 53, 57, 62]]
def chord(t): return CH[int(t / bar) % 4]

# sections: (start, end, pad gain, pluck gain, hats, kick, bass)
SEC = [
    (0.00, 2.75,  .55, .00, 0, 0, 0),    # title: pad swell only
    (2.75, 10.71, .50, .14, 1, 0, .22),  # finding the plugin
    (10.71, 18.17, .45, .08, 0, 0, .16), # she asks out loud (bed ducks further under her voice in assemble)
    (18.17, 39.21, .45, .14, 1, 1, .28), # the agent works
    (39.21, 55.83, .42, .12, 1, 1, .24), # reports and fixes
    (55.83, 65.00, .50, .16, 1, 1, .30), # cleanup, export, done
    (65.00, 73.00, .45, .06, 0, 0, .16), # her reaction, usage
    (73.00, DUR,   .50, .00, 0, 0, .18), # end card
]
for a, b, pg, kg, hats, kick, bg in SEC:
    t = a
    while t < b - .05:                               # chords re-struck on the bar grid inside each section
        nb = min(b, (int(t / bar + 1e-6) + 1) * bar); ch = chord(t + 1e-3)   # epsilon: t on a bar line must advance
        S.add(S.pad(ch, nb - t + .35, .9), t, pg, bus='mus', hall=.25)
        if bg: S.add(S.bass(ch[0] - 12, nb - t, .8), t, bg, bus='mus')
        t = nb
    k = int(a / (beat / 2)) + 1
    while k * beat / 2 < b - .05:                    # 8th-note grid
        tt = k * beat / 2; ch = chord(tt)
        if kg: S.add(S.pluck(ch[k % 4] + 12, .3, .9), tt, kg * (1.0 if k % 2 == 0 else .7), pan=.25 if k % 2 else -.25, bus='mus', echo=.15)
        if hats: S.add(S.hat2(1.0, .025), tt, .035 if k % 2 else .02, pan=.3 if k % 4 == 1 else -.3, bus='drum')
        if kick and k % 2 == 0 and (k // 2) % 2 == 0: S.add(S.kick(.9), tt, .32, bus='drum')
        k += 1

# title: a bright bell when the label lands, the end card: a resolving chord bell
S.add(S.bell(72, 1.6, .9), 0.62, .22, hall=.3); S.add(S.bell(77, 1.8, .9), 1.0, .16, hall=.3)
for m in (65, 69, 72, 76): S.add(S.bell(m, 2.4, .8), 73.02, .12, hall=.35)

# picture sounds on their frames (FILM.cue in the scenes)
TYPE_LEN = 0.7
for q in cues['cues']:
    k, t = q['kind'], q['t']
    if k == 'ui': S.add(S.mclick(), t, .45, pan=.15, room=.2)
    elif k == 'pop': S.add(S.wpop(880), t, .32, room=.15)
    elif k == 'type':
        for i in range(10): S.add(S.keyclick(), t + i * TYPE_LEN / 10 + .012 * ((i * 7) % 3), .20, pan=.1, room=.1)
    elif k == 'riser': S.add_end(S.riser2(.5), t, .10, hall=.1)   # a soft swell into each needle zoom; quiet by design
    # 'whoosh' cues are intentionally silent (no whooshes)
for c in cues['hard']:                                # a light tick on every cut keeps the edit in time with the beat
    S.add(S.tick(.10, 2600), c, .5)

out = os.path.join(ROOT, 'audio', 'music_sfx.wav')
S.master(out, fade_from=DUR - .6, fade_len=.6, peak_db=-3.0)
S.verify([('cut', c, 'hf') for c in cues['hard'][:6]] + [(q['name'][:12], q['t'], 'hf') for q in cues['cues'] if q['kind'] == 'ui'])
