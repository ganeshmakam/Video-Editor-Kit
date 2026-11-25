s = open("src/index.template.html", encoding="utf-8").read()
open("public/index.html", "w", encoding="utf-8").write(s); print("built")
