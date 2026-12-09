"""Word-level timings for a voice-over, any language (faster-whisper).

Usage: python transcribe.py vo.wav words.json [--lang en|hi|...] [--model small]
Writes {"words":[{"w","s","e"}], "segs":[{"s","e","t"}]} and prints the segments.
"""
import argparse, json
from faster_whisper import WhisperModel

ap = argparse.ArgumentParser()
ap.add_argument("audio"); ap.add_argument("out")
ap.add_argument("--lang", default=None, help="language code, e.g. en or hi (auto when omitted)")
ap.add_argument("--model", default="small")
a = ap.parse_args()

m = WhisperModel(a.model, device="cpu", compute_type="int8")
segs, info = m.transcribe(a.audio, word_timestamps=True, language=a.lang)
W, S = [], []
for s in segs:
    S.append({"s": round(s.start, 2), "e": round(s.end, 2), "t": s.text.strip()})
    for w in s.words:
        W.append({"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)})
json.dump({"lang": info.language, "words": W, "segs": S}, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
for s in S:
    print(s["s"], s["e"], s["t"])
