"""Download picked photos and cut out their backgrounds. Run from the video folder after search.py:
    python pick.py angry=angry-man-shouting-portrait-2 robot=vintage-toy-robot-1 sky=blue-sky-clouds-3 ...
Keys come from src/catalog.json (row order in src/thumbs/row-<query>.jpg, counted from 0). A name starting with "sky"
is kept as a photo (no cut-out). Writes src/raw/<name>.jpg, src/cut/<name>.png and src/credits.json."""
import json,subprocess,sys,os,shutil
cat=json.load(open("src/catalog.json")); os.makedirs("src/raw",exist_ok=True); os.makedirs("src/cut",exist_ok=True)
cred=json.load(open("src/credits.json")) if os.path.exists("src/credits.json") else {}
npx=shutil.which("npx") or "npx"
for arg in sys.argv[1:]:
    k,v=arg.split("=",1); c=cat[v]
    subprocess.run(["curl","-s","-m","90","-o","src/raw/%s.jpg"%k,c["raw"]+"&w=1500&q=85&fm=jpg"])
    cred[k]={"page":c["page"],"by":c["by"],"licence":"Unsplash License"}
    if not k.startswith("sky"):
        subprocess.run([npx,"hyperframes","remove-background","src/raw/%s.jpg"%k,"-o","src/cut/%s.png"%k],capture_output=True)
    print(k,"ok" if k.startswith("sky") or os.path.exists("src/cut/%s.png"%k) else "CUT-OUT FAILED")
json.dump(cred,open("src/credits.json","w"),indent=1)
