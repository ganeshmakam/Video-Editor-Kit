"""Voice level per video frame, for the live VOICE bars. Run from the video folder with the venv python (numpy):
    python envelope.py            reads src/audio.wav (16 kHz mono), writes src/env.json (0..1, 30 values a second)"""
import json, wave
import numpy as np
w = wave.open("src/audio.wav"); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768; sr = w.getframerate()
n = int(len(a) / sr * 30)
env = np.array([np.sqrt((a[int(i * sr / 30):int((i + 1) * sr / 30)] ** 2).mean()) for i in range(n)])
env = np.clip(env / np.percentile(env, 97), 0, 1) ** 0.7
json.dump([round(float(x), 2) for x in env], open("src/env.json", "w")); print("env", n, "frames")
