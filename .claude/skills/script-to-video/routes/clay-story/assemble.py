"""Cut the chosen Kling take of each shot to its slot and join them into public/bg.mp4 (1080x1920, 30 fps, hard cuts).

Slots match T in index.template.html. Each entry: (clip file, offset into the clip in seconds).
Run: python assemble.py
"""
import subprocess
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE.parent / "public" / "bg.mp4"
T = [0, 6.15, 7.3, 11.95, 13.8, 16.15, 17.9, 21.2, 23.4, 24.75, 26.7, 28.3, 32.0, 37.85, 40.85, 43.45, 49.35, 52.45, 55.2, 57.75, 62.0]
PICK = [("s01a", 0.0), ("s02a", 0.5), ("s03a", 0.35), ("s04a", 0.0), ("s05a", 0.5), ("s06a", 1.5), ("s07a", 0.0),
        ("s08a", 0.0), ("s09a", 3.0), ("s10a", 2.5), ("s11a", 0.0), ("s12a", 0.5), ("s13a", 0.0), ("s14b", 0.0),
        ("s15a", 0.0), ("s16a", 0.0), ("s17a", 0.0), ("s18b", 0.0), ("s17b", 3.0), ("s19a", 0.75)]

inputs, chains = [], []
for k, (name, off) in enumerate(PICK):
    dur = T[k + 1] - T[k]
    inputs += ["-ss", f"{off:.3f}", "-t", f"{dur + 0.2:.3f}", "-i", str(HERE / f"{name}.mp4")]
    # hold the last frame if a clip runs short, then cut to the exact slot length
    chains.append(f"[{k}:v]scale=1080:-2:flags=lanczos,crop=1080:1920,setsar=1,fps=30,tpad=stop_mode=clone:stop_duration=1,"
                  f"trim=duration={dur:.3f},setpts=PTS-STARTPTS[v{k}]")
chains.append("".join(f"[v{k}]" for k in range(len(PICK))) + f"concat=n={len(PICK)}:v=1:a=0[out]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(chains), "-map", "[out]",
                "-c:v", "libx264", "-crf", "14", "-preset", "slow", "-g", "30", "-keyint_min", "30", "-pix_fmt", "yuv420p",
                "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-an", str(OUT)], check=True)
print("bg.mp4 written")
