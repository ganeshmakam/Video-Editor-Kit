"""Prepare the stills and clips the effects library needs, and check snapshots against the reel safe zone.

  python fx_prep.py freeze  --video public/input-video.mp4 --matte public/subject-matte.webm --t 12.0 --out public/img
  python fx_prep.py flat    --video public/input-video.mp4 --t 15.3 --dur 1.6 --out public/fx-flat.mp4
  python fx_prep.py graded  --video public/input-video.mp4 --t 15.3 --dur 7.53 --out public/fx-graded.mp4
  python fx_prep.py still   --video public/input-video.mp4 --t 7.9 --out public/img/fx-cut-a.jpg
  python fx_prep.py stutter --video public/input-video.mp4 --t 19.0 --out public/img      (3 stills, 2 frames apart)
  python fx_prep.py safe    snaps/*.png [--face x0,y0,x1,y1]                               (writes *-safe.png)

Times are SOURCE times (seconds in input-video.mp4), not composition times. Needs ffmpeg and Pillow.
"""
import argparse, glob, os, subprocess, sys, tempfile

from PIL import Image, ImageChops, ImageDraw, ImageFilter

W, H = 1080, 1920
SAFE = (120, 220, 960, 1580)   # x0, y0, x1, y1: text that must be read stays inside (Instagram / TikTok / Shorts UI)

# The two looks. FLAT reads like ungraded log footage; GRADED is warm highlights, slightly teal shadows, natural skin.
FLAT = "eq=contrast=0.78:saturation=0.55:brightness=0.03,curves=all='0/0.07 1/0.93'"
GRADED = ("eq=contrast=1.07:saturation=1.07,"
          "colorbalance=rs=-0.04:gs=0.01:bs=0.05:rh=0.04:gh=0.01:bh=-0.03,vignette=angle=PI/5")


def ff(*args):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)


def grab(video, t, path, alpha=False):
    pre = ["-c:v", "libvpx-vp9"] if alpha else []   # the libvpx decoder keeps the webm's alpha channel
    ff(*pre, "-ss", f"{t:.3f}", "-i", video, "-frames:v", "1", path)


def cmd_freeze(a):
    os.makedirs(a.out, exist_ok=True)
    tmp = tempfile.mkdtemp()
    grab(a.video, a.t, os.path.join(tmp, "f.png"))
    grab(a.matte, a.t, os.path.join(tmp, "m.png"), alpha=True)
    frame = Image.open(os.path.join(tmp, "f.png")).convert("RGB").resize((W, H), Image.LANCZOS)
    alpha = Image.open(os.path.join(tmp, "m.png")).convert("RGBA").getchannel("A").resize((W, H), Image.LANCZOS)
    alpha = alpha.filter(ImageFilter.GaussianBlur(1.2))                          # soft edge on hair and shoulders
    hard = alpha.point(lambda v: 255 if v > 110 else 0)
    grown = hard
    for _ in range(a.outline // 2):                                              # dilate: MaxFilter(5) = 2 px a pass
        grown = grown.filter(ImageFilter.MaxFilter(5))
    grown = grown.filter(ImageFilter.GaussianBlur(1.0))
    shadow = grown.filter(ImageFilter.GaussianBlur(16)).point(lambda v: int(v * 0.5))
    outline = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    outline.paste((0, 0, 0, 255), (0, 12), shadow)                               # soft drop shadow, 12 px down
    outline.paste((255, 255, 255, 255), (0, 0), grown)                           # the white sticker edge
    person = frame.copy(); person.putalpha(alpha)
    grey = frame.convert("L").point(lambda v: int(v * 0.6)).convert("RGB")       # grey and about 40% darker
    p = os.path.join(a.out, a.prefix)
    frame.save(p + "-frame.jpg", quality=93); grey.save(p + "-grey.jpg", quality=93)
    person.save(p + "-person.png"); outline.save(p + "-outline.png")
    print("wrote", p + "-{frame.jpg,grey.jpg,person.png,outline.png}")


def clip(a, vf):
    ff("-ss", f"{a.t:.3f}", "-i", a.video, "-t", f"{a.dur:.3f}", "-an",
       "-vf", f"scale={W}:{H}:flags=lanczos,fps=30,{vf}", "-c:v", "libx264", "-crf", "15", "-preset", "medium",
       "-g", "15", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
       "-movflags", "+faststart", a.out)
    print("wrote", a.out)


def cmd_still(a):
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    ff("-ss", f"{a.t:.3f}", "-i", a.video, "-frames:v", "1", "-vf", f"scale={W}:{H}:flags=lanczos", "-q:v", "2", a.out)
    print("wrote", a.out)


def cmd_stutter(a):
    os.makedirs(a.out, exist_ok=True)
    for i, back in enumerate((0, 2, 4)):
        p = os.path.join(a.out, f"fx-stutter-{i}.jpg")
        ff("-ss", f"{a.t - back / 30:.3f}", "-i", a.video, "-frames:v", "1", "-vf", f"scale={W}:{H}:flags=lanczos", "-q:v", "2", p)
        print("wrote", p)


def cmd_safe(a):
    files = [f for g in a.files for f in glob.glob(g) if not f.endswith("-safe.png")]
    for f in files:
        im = Image.open(f).convert("RGBA"); sx, sy = im.width / W, im.height / H
        ov = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        x0, y0, x1, y1 = SAFE
        for box in ((0, 0, W, y0), (0, y1, W, H), (0, y0, x0, y1), (x1, y0, W, y1)):
            d.rectangle([box[0] * sx, box[1] * sy, box[2] * sx, box[3] * sy], fill=(255, 40, 40, 70))
        d.rectangle([x0 * sx, y0 * sy, x1 * sx, y1 * sy], outline=(255, 60, 60, 255), width=max(2, int(3 * sx)))
        if a.face:
            fx0, fy0, fx1, fy1 = [float(v) for v in a.face.split(",")]
            d.rectangle([fx0 * sx, fy0 * sy, fx1 * sx, fy1 * sy], outline=(0, 230, 255, 255), width=max(2, int(3 * sx)))
        out = f[:-4] + "-safe.png"
        Image.alpha_composite(im, ov).convert("RGB").save(out)
        print("wrote", out)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    p = sp.add_parser("freeze"); p.add_argument("--video", required=True); p.add_argument("--matte", required=True)
    p.add_argument("--t", type=float, required=True); p.add_argument("--out", required=True)
    p.add_argument("--outline", type=int, default=12); p.add_argument("--prefix", default="fx-freeze")
    for name in ("flat", "graded"):
        p = sp.add_parser(name); p.add_argument("--video", required=True); p.add_argument("--t", type=float, required=True)
        p.add_argument("--dur", type=float, required=True); p.add_argument("--out", required=True)
    p = sp.add_parser("still"); p.add_argument("--video", required=True); p.add_argument("--t", type=float, required=True); p.add_argument("--out", required=True)
    p = sp.add_parser("stutter"); p.add_argument("--video", required=True); p.add_argument("--t", type=float, required=True); p.add_argument("--out", required=True)
    p = sp.add_parser("safe"); p.add_argument("files", nargs="+"); p.add_argument("--face")
    a = ap.parse_args()
    {"freeze": cmd_freeze, "flat": lambda a: clip(a, FLAT), "graded": lambda a: clip(a, GRADED),
     "still": cmd_still, "stutter": cmd_stutter, "safe": cmd_safe}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
