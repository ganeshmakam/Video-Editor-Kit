"""Inject audio/words.json into index.template.html -> public/index.html."""
import json
from pathlib import Path

HERE = Path(__file__).parent
words = json.loads((HERE / "audio" / "words.json").read_text())
html = (HERE / "index.template.html").read_text(encoding="utf-8")
html = html.replace("/*WORDS*/[]", json.dumps(words, separators=(",", ":")))
(HERE / "public" / "index.html").write_text(html, encoding="utf-8")
print(f"public/index.html written, {len(words)} words")
