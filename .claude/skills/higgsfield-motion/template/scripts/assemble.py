"""Join the motion render, the live-action clips (edl.json) and the caption layer into the final film, then mix sound.

    python scripts/assemble.py
needs: work/motion/f_*.jpg + work/overlay/f_*.png (scripts/render.py), audio/music_sfx.wav (scripts/sound.py)
writes: deliver/Agent-Ad-Higgsfield.mp4, deliver/Agent-Ad-Higgsfield_nosound.mp4, audio/stem_*.wav, audio/mix.wav
"""
import json, os, shutil, subprocess, wave
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = lambda *p: os.path.join(ROOT, *p)
FPS, SR = 24, 48000
NAME = 'Agent-Ad-Higgsfield'


def ff(*a, capture=False):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *a], capture_output=capture, check=True)
    return r


def cfg():
    js = "global.window={};require(process.argv[1]);console.log(JSON.stringify(window.CFG))"
    return json.loads(subprocess.run(['node', '-e', js, W('film', 'config.js')], capture_output=True, text=True, check=True).stdout)


def fr(t): return int(round(t * FPS))


def picture(C, E):
    fin = W('work', 'final'); shutil.rmtree(fin, ignore_errors=True); os.makedirs(fin)
    total = fr(C['dur'])
    for sid, a, b in C['shots']:
        n0, n1 = fr(a), fr(b)
        if sid[0] != 'L':
            for n in range(n0, n1):
                src = W('work', 'motion', f'f_{n:05d}.jpg')
                if not os.path.exists(src): raise SystemExit(f'missing motion frame {n} ({sid})')
                os.link(src, os.path.join(fin, f'f_{n:05d}.jpg'))
            continue
        L = E['live'][sid]; tmp = W('work', 'live', sid); shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
        ff('-ss', f"{L['in']:.3f}", '-i', W('assets', 'clips', L['clip']), '-frames:v', str(n1 - n0),
           '-vf', 'fps=24,scale=1920:1080:flags=lanczos,unsharp=5:5:0.35', '-q:v', '2', os.path.join(tmp, 'c_%05d.png'))
        got = sorted(os.listdir(tmp))
        if len(got) < n1 - n0: raise SystemExit(f'{sid}: clip too short ({len(got)} < {n1 - n0} frames)')
        for k, n in enumerate(range(n0, n1)):
            im = Image.open(os.path.join(tmp, got[k])).convert('RGBA')
            ov = W('work', 'overlay', f'f_{n:05d}.png')
            if os.path.exists(ov): im.alpha_composite(Image.open(ov).convert('RGBA'))
            im.convert('RGB').save(os.path.join(fin, f'f_{n:05d}.jpg'), quality=95)
        shutil.rmtree(tmp)
        print(sid, n1 - n0, 'frames from', L['clip'])
    assert len(os.listdir(fin)) == total, f'{len(os.listdir(fin))} != {total}'
    out = W('work', 'picture.mp4')
    ff('-framerate', str(FPS), '-i', os.path.join(fin, 'f_%05d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '15',
       '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out)
    return out


def read_audio(path, ss=0.0, dur=None):
    a = ['-ss', f'{ss:.3f}', '-i', path] + (['-t', f'{dur:.3f}'] if dur else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    raw = subprocess.run(['ffmpeg', '-v', 'error', *a], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()


def write_wav(path, x):
    y = np.round(np.clip(x, -1, 1).T * 32767).astype(np.int16)
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())


def ramp(n, a, b, r):
    """gain envelope 0→1 over r samples at a, 1→0 over r samples ending at b"""
    g = np.zeros(n); i = np.arange(n)
    g[a:b] = 1; g = np.minimum(g, np.clip((i - a) / max(r, 1), 0, 1)); g = np.minimum(g, np.clip((b - i) / max(r, 1), 0, 1)); return g


def sound(C, E):
    N = int(round(C['dur'] * SR))
    mus = read_audio(W('audio', 'music_sfx.wav'))[:, :N]
    mus = np.pad(mus, ((0, 0), (0, N - mus.shape[1])))
    dia = np.zeros((2, N)); duck = np.ones(N)
    speech = {'L07': (12.05, 12.67), 'L08': (12.67, 15.52), 'L09': (15.52, 17.3), 'L26': (68.0, 70.46)}
    for sid, a, b in C['shots']:
        if sid[0] != 'L': continue
        L = E['live'][sid]; d = b - a
        x = read_audio(W('assets', 'clips', L['clip']), L['in'], d)
        n0 = int(round(a * SR)); n = min(x.shape[1], N - n0)
        g = ramp(n, 0, n, int(.02 * SR))                     # 20 ms fades: no clicks at the cuts
        dia[:, n0:n0 + n] += x[:, :n] * g
        # music dips under live action, deeper under speech
        duck *= 1 - .45 * ramp(N, n0, n0 + n, int(.2 * SR))
        if sid in speech:
            s0, s1 = (int(t * SR) for t in speech[sid]); duck *= 1 - .55 * ramp(N, s0, s1, int(.15 * SR))
    # bring the clips' production sound to a common speech level (their voice sits around -20 dBFS RMS when speaking)
    dia *= 10 ** (8 / 20)
    musd = mus * duck * 10 ** (-3 / 20)
    write_wav(W('audio', 'stem_music_sfx.wav'), musd); write_wav(W('audio', 'stem_production.wav'), dia)
    pre = W('work', 'premix.wav'); write_wav(pre, (musd + dia) * .7)
    # two-pass loudness normalisation to the reference's level, with a true-peak ceiling (no clipping)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', pre, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True)
    js = json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}') + 1])
    mix = W('audio', 'mix.wav')
    ff('-i', pre, '-af', f"loudnorm=I=-14:TP=-1.5:LRA=9:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:"
       f"measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true,aresample={SR}", '-ar', str(SR), mix)
    return mix


def main():
    C, E = cfg(), json.load(open(W('edl.json')))
    os.makedirs(W('deliver'), exist_ok=True)
    pic = picture(C, E)
    mix = sound(C, E)
    ff('-i', pic, '-c', 'copy', '-an', W('deliver', f'{NAME}_nosound.mp4'))
    ff('-i', pic, '-i', mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart',
       W('deliver', f'{NAME}.mp4'))
    print('wrote deliver/', NAME + '.mp4')


if __name__ == '__main__':
    main()
