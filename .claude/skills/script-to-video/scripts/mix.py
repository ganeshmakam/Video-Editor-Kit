"""Mix voice, music bed and sound effects onto a rendered film. Writes a with-music and a no-music version.

Usage (from the project folder videos/<project>):
  python mix.py --film render/film.mp4 --vo audio/vo.wav --music audio/music.mp3 --name myproject \
                --cues cues.json [--vo-delay 0.3] [--music-db -23]
cues.json: [["click-soft", 0.35, -16], ["pop", 4.2, -15], ...]   (name in videos/_shared/sfx, time in s, gain dB)
"""
import argparse, json, os, subprocess

ap = argparse.ArgumentParser()
ap.add_argument("--film", required=True); ap.add_argument("--vo", required=True)
ap.add_argument("--music"); ap.add_argument("--name", required=True)
ap.add_argument("--cues"); ap.add_argument("--sfx-dir", default="../_shared/sfx")
ap.add_argument("--vo-delay", type=float, default=0.3); ap.add_argument("--music-db", type=float, default=-23)
ap.add_argument("--outdir", default="output")
a = ap.parse_args()

D = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.film]).decode().strip())
cues = json.load(open(a.cues)) if a.cues else []
os.makedirs(a.outdir, exist_ok=True)

def build(with_music, out):
    ms = int(a.vo_delay * 1000)
    inp = ["-i", a.vo]; f = [f"[1:a]adelay={ms}|{ms},apad=whole_dur={D}[vo]"]; mixes = ["[vo]"]; n = 2
    if with_music and a.music:
        inp += ["-i", a.music]
        f.append(f"[{n}:a]atrim=0:{D},volume={a.music_db}dB,afade=t=in:d=1.5,afade=t=out:st={max(0, D-3)}:d=3[mu]")
        mixes.append("[mu]"); n += 1
    for name, t, db in cues:
        inp += ["-i", os.path.join(a.sfx_dir, name + ".mp3")]; d = int(t * 1000)
        f.append(f"[{n}:a]volume={db}dB,adelay={d}|{d}[s{n}]"); mixes.append(f"[s{n}]"); n += 1
    f.append("".join(mixes) + f"amix=inputs={len(mixes)}:normalize=0:duration=longest,atrim=0:{D},"
             "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", a.film] + inp + ["-filter_complex", ";".join(f),
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ac", "2", out], check=True)
    print("wrote", out)

build(True, os.path.join(a.outdir, f"{a.name}_music.mp4"))
build(False, os.path.join(a.outdir, f"{a.name}_nomusic.mp4"))
