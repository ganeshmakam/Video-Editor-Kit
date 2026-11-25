import re, json
COL = {"openai": "#111111", "claude": "#D97757", "googlegemini": "#4285F4", "elevenlabs": "#111111", "perplexity": "#1FB8CD", "canva": "#00C4CC"}
L = {}
for k, c in COL.items():
    svg = open("src/logos/%s.svg" % k, encoding="utf-8").read()
    L[k] = [" ".join(re.findall(r'<path[^>]*\sd="([^"]+)"', svg)), c]
    assert L[k][0], k
s = open("src/index.template.html", encoding="utf-8").read().replace("__LOGOS__", json.dumps(L))
open("public/index.html", "w", encoding="utf-8").write(s); print("built", {k: len(v[0]) for k, v in L.items()})
