import subprocess
SFX='../_shared/sfx/'; D=57.2
cues=[('click-soft',0.6,-14),('pop',0.72,-12),('click-soft',1.45,-14),('click',4.6,-14),('pop',6.68,-13),('click-soft',7.1,-12),('pop',8.6,-13),
('click-soft',9.85,-16),('sparkle',12.36,-20),('pop',13.12,-14),('pop',13.68,-14),('click-soft',15.66,-13),('chime',20.3,-18),
('pop',23.3,-12),('click',25.0,-12),('click-soft',25.22,-12),('pop',27.55,-12),('pop',28.13,-12),('pop',28.8,-12),('pop',29.3,-12),
('click-soft',30.0,-16),('click-soft',33.18,-12),('click-soft',35.5,-16),('pop',36.55,-13),('pop',36.95,-13),('pop',37.45,-13),('chime',38.5,-16),
('click',39.75,-12),('click',40.88,-12),('click',42.12,-12),('pop',46.3,-12),('sparkle',48.0,-18),('click-soft',49.32,-13),('click-soft',49.7,-13),('click-soft',50.1,-13),
('pop',53.3,-14),('pop',54.0,-14)]
def build(music,out):
    inp=['-i','audio/vo.wav']; f=['[1:a]adelay=300|300,apad=whole_dur=%s[vo]'%D]; mixes=['[vo]']; n=2
    if music:
        inp+=['-i','audio/music.mp3']; f.append(f'[{n}:a]atrim=0:{D},volume=-24dB,afade=t=in:d=1,afade=t=out:st={D-2.5}:d=2.5[mu]'); mixes.append('[mu]'); n+=1
    for name,t,db in cues:
        inp+=['-i',SFX+name+'.mp3']; ms=int(t*1000); f.append(f'[{n}:a]volume={db}dB,adelay={ms}|{ms}[s{n}]'); mixes.append(f'[s{n}]'); n+=1
    f.append(''.join(mixes)+f'amix=inputs={len(mixes)}:normalize=0:duration=longest,atrim=0:{D},loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]')
    subprocess.run(['ffmpeg','-y','-v','error','-i','render/film.mp4']+inp+['-filter_complex',';'.join(f),'-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','256k','-ac','2',out],check=True)
build(True,'render/ggm_fruit_vs_juice_music.mp4'); build(False,'render/ggm_fruit_vs_juice_nomusic.mp4'); print('ok')
