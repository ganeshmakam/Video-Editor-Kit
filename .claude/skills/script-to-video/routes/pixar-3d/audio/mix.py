import subprocess
# GGM Fatty Liver: voice-over (starts 0.3 s), quiet music bed, a few soft Pixabay cues on the beats (no whooshes).
SFX = '../_shared/sfx/'; D = 103.2
cues = [('click-soft', 0.2, -16), ('sparkle', 1.6, -20), ('click-soft', 5.9, -16)] + \
       [('pop', t, -16) for t in (10.26, 11.94, 13.92)] + [('impact-bass-1', 16.9, -20)] + \
       [('pop', t + 0.9, -18) for t in (23.24, 24.26, 24.62, 25.0, 25.4)] + \
       [('click-soft', 26.6, -16), ('impact-bass-2', 31.82, -12), ('riser', 33.7, -22), ('click-soft', 38.42, -14),
        ('sparkle', 40.4, -18), ('click', 44.85, -14), ('error', 45.14, -16), ('click-soft', 47.0, -16),
        ('impact-bass-1', 54.02, -16), ('chime', 58.02, -12), ('click-soft', 59.6, -16), ('error', 65.68, -20), ('pop', 66.3, -16)] + \
       [('pop', t + 0.1, -16) for t in (69.42, 70.28, 71.1, 71.9)] + \
       [('click-soft', 74.0, -16), ('chime', 79.0, -20), ('click-soft', 82.42, -16), ('chime', 87.98, -12), ('sparkle', 88.6, -18),
        ('click-soft', 94.9, -16), ('sparkle', 98.3, -18)]
def build(music, out):
    inp = ['-i', 'audio/vo.wav']; f = ['[1:a]adelay=300|300,apad=whole_dur=%s[vo]' % D]; mixes = ['[vo]']; n = 2
    if music:
        inp += ['-i', 'audio/music.mp3']; f.append(f'[{n}:a]atrim=0:{D},volume=-22dB,afade=t=in:d=1.5,afade=t=out:st={D-3}:d=3[mu]'); mixes.append('[mu]'); n += 1
    for name, t, db in cues:
        inp += ['-i', SFX + name + '.mp3']; ms = int(t * 1000); f.append(f'[{n}:a]volume={db}dB,adelay={ms}|{ms}[s{n}]'); mixes.append(f'[s{n}]'); n += 1
    f.append(''.join(mixes) + f'amix=inputs={len(mixes)}:normalize=0:duration=longest,atrim=0:{D},loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'render/film.mp4'] + inp + ['-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ac', '2', out], check=True)
build(True, 'render/ggm_fatty_liver_music.mp4'); build(False, 'render/ggm_fatty_liver_nomusic.mp4'); print('ok')
