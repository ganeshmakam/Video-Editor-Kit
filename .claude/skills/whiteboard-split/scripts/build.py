"""Build public/index.html from scene.py, and the marker-sound track src/marker.wav (one sound per stroke, sized to it)."""
import json, subprocess, sys, random
sys.path.insert(0, "src"); import scene
s = open("src/index.template.html", encoding="utf-8").read()
s = s.replace("__EVENTS__", json.dumps(scene.E)).replace("__CAM__", json.dumps(scene.CAM))
open("public/index.html", "w", encoding="utf-8").write(s)
# sound: writing for text, line strokes for drawings; windows of the source files that are actually sounding
WRITE = [(0.2, 5.0)]
LINES = [(0.45, 1.69), (3.17, 5.04), (6.33, 7.58), (8.80, 10.22)]
STROKES = [(0.0, 1.70), (1.88, 2.17), (2.35, 4.4)]
random.seed(4)
ins, parts = [], []
for i, e in enumerate(scene.E):
    dur = max(0.14, e["t1"] - e["t0"])
    src, wins = ("src/snd/write.mp3", WRITE) if e["kind"] == "text" else (("src/snd/strokes.mp3", STROKES) if dur < 0.3 else ("src/snd/lines.mp3", LINES))
    w = random.choice([w for w in wins if w[1] - w[0] >= dur] or [max(wins, key=lambda w: w[1] - w[0])])
    st = w[0] + random.random() * max(0, (w[1] - w[0]) - dur)
    vol = 0.55 if e["kind"] == "text" else 1.0
    ins += ["-i", src]
    parts.append("[%d:a]atrim=%.3f:%.3f,asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=%.3f:d=0.06,volume=%.2f,adelay=%d|%d[s%d]" % (i, st, st + dur, max(0, dur - 0.06), vol, e["t0"] * 1000, e["t0"] * 1000, i))
fc = ";".join(parts) + ";" + "".join("[s%d]" % i for i in range(len(parts))) + "amix=inputs=%d:normalize=0:duration=longest,apad=whole_dur=22.6[out]" % len(parts)
subprocess.run(["ffmpeg", "-y", "-v", "error"] + ins + ["-filter_complex", fc, "-map", "[out]", "-ar", "48000", "-ac", "2", "-t", "22.567", "src/marker.wav"], check=True)
print("built", len(scene.E), "events")
