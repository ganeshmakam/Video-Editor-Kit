# run from the project root: python audio/mix.py  → render/pledg_btc_loans_music.mp4 + _nomusic.mp4
import subprocess
SFX = '../_shared/sfx/'; D = 168.0; MUSIC = 'audio/music_bed.wav'
V = lambda x: x + 0.3
cues = [('pop', 0.4, -16), ('click-soft', V(2.84), -14), ('pop', V(4.4), -16), ('pop', V(6.64), -16), ('pop', V(8.52), -16), ('chime', V(12.6), -20),
  ('pop', V(16.28), -15), ('click-soft', V(22.6), -15), ('click-soft', V(25.3), -16), ('pop', V(27.9), -15), ('click', V(32.7), -16), ('pop', V(34.6), -16),
  ('pop', V(36.8), -16), ('click-soft', V(39.4), -16), ('click-soft', V(40.74), -16), ('click-soft', V(41.98), -16), ('click', V(45.52), -13), ('click-soft', V(48.3), -13),
  ('pop', V(52.96), -16), ('click-soft', V(55.6), -15), ('sparkle', V(62.5), -19), ('click-soft', V(67.62), -16), ('click-soft', V(70.84), -16),
  ('pop', V(72.35), -16), ('click-soft', V(74.22), -16), ('click-soft', V(76.58), -16), ('click', V(81.7), -14),
  ('click-soft', V(85.2), -16), ('impact-bass-1', V(94.46), -22), ('pop', V(97.18), -16), ('pop', V(98.82), -16), ('click', V(101.58), -13),
  ('impact-bass-2', V(104.38), -20), ('click-soft', V(110.2), -15), ('click', V(112.68), -13),
  *[('click-soft', V(115.0) + i * 0.45 + 0.3, -18) for i in range(6)],
  ('pop', V(122.4), -16), ('click', V(126.0), -15), ('key-press', V(131.7), -14), ('key-press', V(131.95), -14), ('pop', V(132.1), -16),
  ('click', V(135.58), -14), ('chime', V(138.86), -19), ('pop', V(143.28), -16), ('pop', V(144.96), -16), ('pop', V(146.9), -16),
  ('pop', V(149.3), -17), ('click-soft', V(157.54), -14), ('pop', V(158.08), -15), ('chime', V(160.5), -18), ('pop', V(162.7), -16)]
def build(music, out):
    inp = ['-i', 'audio/vo_raw.mp3']; f = ['[1:a]adelay=300|300,apad=whole_dur=%s[vo]' % D]; mixes = ['[vo]']; n = 2
    if music:
        inp += ['-i', MUSIC]
        f.append(f'[{n}:a]atrim=0:{D},asetpts=PTS-STARTPTS,volume=-25dB,afade=t=in:d=1.5,afade=t=out:st={D - 4}:d=4[mu]'); mixes.append('[mu]'); n += 1
    for name, t, db in cues:
        inp += ['-i', SFX + name + '.mp3']; ms = int(t * 1000); f.append(f'[{n}:a]volume={db}dB,adelay={ms}|{ms}[s{n}]'); mixes.append(f'[s{n}]'); n += 1
    f.append(''.join(mixes) + f'amix=inputs={len(mixes)}:normalize=0:duration=longest,atrim=0:{D},loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'render/film.mp4'] + inp + ['-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ac', '2', out], check=True)
build(True, 'render/pledg_btc_loans_music.mp4'); build(False, 'render/pledg_btc_loans_nomusic.mp4'); print('ok')
