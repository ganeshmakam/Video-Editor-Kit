"""Vox-collage assets. Run from the video folder with the venv python (needs pillow, numpy):
    python assets.py        reads src/assets.json, src/cut/*.png, src/raw/*.jpg -> public/img/
src/assets.json: {"cutouts": {"name": {"w": 820 | "h": 640, "crop": 0.73 (keep top fraction), "halftone": 7, "contrast": 1.35, "outline": false}},
                  "sky": "sky" | null, "stills": {"video": "path.mp4", "times": [1.3, 9.3], "crop": [90,190,630,810]}}
Always writes grain.png, tear-yellow.png, tear-cream.png, tear-yellow-big.png."""
import numpy as np, subprocess, os
from PIL import Image, ImageFilter, ImageOps, ImageEnhance, ImageDraw
rng=np.random.default_rng(7)
OUT="public/img/"
INK=np.array([27,27,27.]); PAPER=np.array([244,239,228.])
def clean(k,crop_bottom=1.0,thr=110):
    im=Image.open("src/cut/%s.png"%k).convert("RGBA")
    if crop_bottom<1: im=im.crop((0,0,im.width,int(im.height*crop_bottom)))
    a=np.array(im.split()[3]); a=np.where(a>thr,255,0).astype(np.uint8)
    A=Image.fromarray(a).filter(ImageFilter.GaussianBlur(0.8)); im.putalpha(A)
    return im.crop(A.point(lambda v:255 if v>20 else 0).getbbox())
def duo(im,contrast=1.3,halftone=0):
    g=ImageOps.autocontrast(im.convert("L"),cutoff=1); g=ImageEnhance.Contrast(g).enhance(contrast)
    v=np.array(g).astype(float)/255
    if halftone:
        h,w=v.shape; yy,xx=np.mgrid[0:h,0:w]; c,s=np.cos(np.pi/4),np.sin(np.pi/4)
        u=(xx*c+yy*s)*2*np.pi/halftone; t=(-xx*s+yy*c)*2*np.pi/halftone
        scr=(np.cos(u)+np.cos(t))/4+0.5
        dots=(v>scr).astype(float); dots=np.array(Image.fromarray((dots*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))).astype(float)/255
        v=0.62*dots+0.38*v
    v=v+rng.normal(0,0.035,v.shape); v=np.clip(v,0,1)[...,None]
    rgb=(INK*(1-v)+PAPER*v).astype(np.uint8)
    o=Image.fromarray(rgb,"RGB").convert("RGBA"); o.putalpha(im.split()[3]); return o
def sticker(im,r=9,pad=44,shadow=True,outline=True):
    W,H=im.width+2*pad,im.height+2*pad
    base=Image.new("RGBA",(W,H),(0,0,0,0)); a=Image.new("L",(W,H),0); a.paste(im.split()[3],(pad,pad))
    big=a.filter(ImageFilter.GaussianBlur(r*0.55)).point(lambda v:255 if v>26 else 0).filter(ImageFilter.GaussianBlur(0.9)) if outline else a
    if shadow:
        sh=Image.new("L",(W,H),0); sh.paste(big,(10,14)); sh=sh.filter(ImageFilter.GaussianBlur(11)).point(lambda v:int(v*0.5))
        base=Image.composite(Image.new("RGBA",(W,H),(0,0,0,255)),base,sh)
    if outline: base=Image.alpha_composite(base,Image.composite(Image.new("RGBA",(W,H),(250,247,240,255)),Image.new("RGBA",(W,H),(0,0,0,0)),big))
    lay=Image.new("RGBA",(W,H),(0,0,0,0)); lay.paste(im,(pad,pad)); return Image.alpha_composite(base,lay)
def fit(im,w=None,h=None):
    s=(w/im.width) if w else (h/im.height); return im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.LANCZOS)
import json,sys
CFG=json.load(open("src/assets.json"))
spec=CFG["cutouts"]
for k,s in spec.items():
    im=clean(k,s.get("crop",1.0)); im=fit(im,s.get("w"),s.get("h")); im=duo(im,s.get("contrast",1.3),s.get("halftone",0))
    o=sticker(im,outline=s.get("outline",True),r=9); o.save(OUT+k+".png"); print(k,o.size)
# torn sky strip
def torn_mask(W,H,m=26,rough=10):
    def edge(n,base):
        e=np.cumsum(rng.normal(0,2.2,n)); e-=np.linspace(e[0],e[-1],n); e=e+rng.normal(0,rough*0.25,n)
        return base+np.clip(e,-m+2,m-2)
    top=edge(W,m); bot=edge(W,H-m); lf=edge(H,m*0.6); rt=edge(H,W-m*0.6)
    yy,xx=np.mgrid[0:H,0:W]; msk=(yy>top[None,:])&(yy<bot[None,:])&(xx>lf[:,None])&(xx<rt[:,None]); return (msk*255).astype(np.uint8)
def torn(img,W,H,name,border=9):
    outer=torn_mask(W,H); inner=np.array(Image.fromarray(outer).filter(ImageFilter.MinFilter(2*border+1))) if border else outer
    jit=(rng.normal(0,1,(H,W))>-0.2); inner=np.where(jit,inner,np.array(Image.fromarray(inner).filter(ImageFilter.MinFilter(5)))) if border else inner
    pap=Image.new("RGBA",(W,H),(250,247,240,255)); pic=img.resize((W,H),Image.LANCZOS).convert("RGBA")
    o=Image.composite(pic,pap,Image.fromarray(inner.astype(np.uint8))); o.putalpha(Image.fromarray(outer)); sticker(o,outline=False,pad=30).save(OUT+name)
if CFG.get("sky"):
    sky=Image.open("src/raw/%s.jpg"%CFG["sky"]).convert("RGB"); sky=ImageEnhance.Color(sky).enhance(1.15)
    n=np.array(sky).astype(float)+rng.normal(0,7,(sky.height,sky.width,1)); sky=Image.fromarray(np.clip(n,0,255).astype(np.uint8))
    sw=1400; sh=int(sw*0.36); gy=np.array(sky.convert("L")).astype(float); hh=int(sky.width*0.36); best=max(range(0,sky.height-hh,20),key=lambda y:gy[y:y+hh].std()); sc=sky.crop((0,best,sky.width,best+hh))
    torn(sc,sw,sh,"sky.png")
for name,col,W,H in [("tear-yellow.png",(255,230,0),760,190),("tear-cream.png",(233,226,208),760,190),("tear-yellow-big.png",(255,230,0),900,300)]:
    base=np.ones((H,W,3))*np.array(col)+rng.normal(0,6,(H,W,1)); torn(Image.fromarray(np.clip(base,0,255).astype(np.uint8)),W,H,name,border=0)
# grain tile
g=rng.random((512,512)); val=(rng.random((512,512))>0.5)*255; al=(np.abs(rng.normal(0,1,(512,512)))*20).clip(0,70)
Image.fromarray(np.dstack([val,val,val,al]).astype(np.uint8),"RGBA").save(OUT+"grain.png")
# speaker stills (black-and-white polaroid crops of the speaker's own footage)
ST=CFG.get("stills")
if ST:
    for i,t in enumerate(ST["times"]):
        subprocess.run(["ffmpeg","-y","-v","error","-ss",str(t),"-i",ST["video"],"-frames:v","1","src/still%d.png"%i])
        im=Image.open("src/still%d.png"%i).convert("RGB"); im=im.crop(tuple(ST["crop"]))
        duo(im.convert("RGBA"),1.15,0).convert("RGB").save(OUT+"me%d.jpg"%i,quality=90)
print("done")
