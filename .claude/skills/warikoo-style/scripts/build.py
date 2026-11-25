"""Build public/index.html from src/index.template.html. Run from the video folder:
    python build.py
Replaces __ENV__ with the voice envelope in src/env.json (see envelope.py)."""
s = open("src/index.template.html", encoding="utf-8").read()
s = s.replace("__ENV__", open("src/env.json").read())
open("public/index.html", "w", encoding="utf-8").write(s)
print("wrote public/index.html")
