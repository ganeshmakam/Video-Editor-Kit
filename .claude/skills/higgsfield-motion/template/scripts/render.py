"""Render the motion project: code shots as JPG frames (sub-frame motion blur around every cut), live slots as a
transparent caption layer (PNG). Output goes to work/motion and work/overlay; scripts/assemble.py joins them with the clips.

    python scripts/render.py            # everything
    python scripts/render.py s17 s18    # only the code groups that contain these shots (patch render)
"""
import glob, json, os, subprocess, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILM = os.path.join(ROOT, 'film', 'index.html')
CAP = os.path.join(ROOT, 'scripts', 'capture.mjs')
WORK = os.path.join(ROOT, 'work')
FPS = 24
SUB_FAST = 6             # sub-frames per frame inside fast windows (cuts, whips, needles)


def cfg():
    js = "global.window={};require(process.argv[1]);console.log(JSON.stringify(window.CFG))"
    out = subprocess.run(['node', '-e', js, os.path.join(ROOT, 'film', 'config.js')], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def groups(shots, kind):
    out = []
    for sid, a, b in shots:
        if (sid[0] == 'L') != (kind == 'live'): continue
        if out and abs(out[-1][1] - a) < 1e-6: out[-1][1] = b; out[-1][2].append(sid)
        else: out.append([a, b, [sid]])
    return out


def capture(a, b, out, extra, port):
    env = dict(os.environ, CAP_PORT=str(port))
    cmd = ['node', CAP, FILM, out, '--from', f'{a}', '--to', f'{b}'] + extra
    r = subprocess.run(cmd, env=env, capture_output=True, text=True)
    log = (r.stdout + r.stderr).strip().splitlines()
    print('\n'.join(l for l in log if 'frame ' not in l)[-600:])
    if r.returncode: sys.exit(f'capture failed {a}-{b}')


def blend(d):
    """average f_N_k.jpg sub-frames into f_N.jpg"""
    subs = {}
    for f in glob.glob(os.path.join(d, 'f_*_*.jpg')):
        n = os.path.basename(f).split('_')[1]; subs.setdefault(n, []).append(f)
    for n, fs in subs.items():
        acc = None
        for f in fs:
            a = np.asarray(Image.open(f), dtype=np.float32); acc = a if acc is None else acc + a
        Image.fromarray(np.clip(acc / len(fs) + .5, 0, 255).astype(np.uint8)).save(os.path.join(d, f'f_{n}.jpg'), quality=94)
        for f in fs: os.remove(f)
    return len(subs)


def main():
    C = cfg(); shots = C['shots']; only = set(sys.argv[1:])
    cuts = sorted({round(a, 4) for _, a, _ in shots if a > 0})
    hiwin = ','.join(f'{max(0, c - .3):.3f}-{c + .2:.3f}' for c in cuts)
    md, od = os.path.join(WORK, 'motion'), os.path.join(WORK, 'overlay')
    os.makedirs(md, exist_ok=True); os.makedirs(od, exist_ok=True)
    port = 9500
    for a, b, ids in groups(shots, 'code'):
        if only and not (only & set(ids)): continue
        print(f'code {ids[0]}..{ids[-1]}  {a:.2f}-{b:.2f}s'); port += 1
        capture(a, b, md, ['--jpg', '--sub', '1', '--subhi', str(SUB_FAST), '--hiwin', hiwin, '--shutter', '0.5'], port)
        print('  blended', blend(md), 'frames')
    for a, b, ids in groups(shots, 'live'):
        if only and not (only & set(ids)): continue
        print(f'overlay {ids}  {a:.2f}-{b:.2f}s'); port += 1
        capture(a, b, od, ['--alpha', '--query', 'overlay=1'], port)
    print('motion frames', len(glob.glob(os.path.join(md, 'f_*.jpg'))), '· overlay frames', len(glob.glob(os.path.join(od, 'f_*.png'))))


if __name__ == '__main__':
    main()
