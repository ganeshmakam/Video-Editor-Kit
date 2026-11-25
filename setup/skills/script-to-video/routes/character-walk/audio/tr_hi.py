import sys,json
from faster_whisper import WhisperModel
m=WhisperModel("small",device="cpu",compute_type="int8")
segs,_=m.transcribe(sys.argv[1],word_timestamps=True,language="hi")
W=[];S=[]
for s in segs:
  S.append({"s":round(s.start,2),"e":round(s.end,2),"t":s.text.strip()})
  for w in s.words: W.append({"w":w.word.strip(),"s":round(w.start,2),"e":round(w.end,2)})
json.dump({"words":W,"segs":S},open(sys.argv[2],"w",encoding="utf-8"),ensure_ascii=False,indent=0)
for s in S: print(s["s"],s["e"],s["t"])
