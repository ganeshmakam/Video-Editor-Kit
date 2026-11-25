import json,sys,urllib.request,urllib.parse,os,subprocess
qs=sys.argv[1:]
os.makedirs("src/thumbs",exist_ok=True)
cat={}
if os.path.exists("src/catalog.json"): cat=json.load(open("src/catalog.json"))
for qi,q in enumerate(qs):
    u="https://unsplash.com/napi/search/photos?per_page=14&query="+urllib.parse.quote(q)
    d=json.loads(subprocess.run(["curl","-s","-m","40",u],capture_output=True).stdout)
    rs=[r for r in d["results"] if not r.get("premium") and not r.get("plus")][:6]
    key=q.replace(" ","-")
    files=[]
    for i,r in enumerate(rs):
        f="src/thumbs/%s-%d.jpg"%(key,i)
        subprocess.run(["curl","-s","-m","40","-o",f,r["urls"]["raw"]+"&w=300&h=300&fit=crop&q=70&fm=jpg"])
        cat["%s-%d"%(key,i)]={"id":r["id"],"raw":r["urls"]["raw"],"page":r["links"]["html"],"by":r["user"]["name"],"alt":r.get("alt_description")}
        files.append(f)
    if files:
        cmd=["ffmpeg","-y","-v","error"]
        for f in files: cmd+=["-i",f]
        cmd+=["-filter_complex","".join("[%d]scale=300:300[s%d];"%(i,i) for i in range(len(files)))+"".join("[s%d]"%i for i in range(len(files)))+"hstack=inputs=%d"%len(files),"src/thumbs/row-%s.jpg"%key]
        subprocess.run(cmd)
    print(q,len(files))
json.dump(cat,open("src/catalog.json","w"),indent=1)
