import subprocess
SFX='../_shared/sfx/'; D=68.4
cues=[('click-soft',0.35,-16),('sparkle',3.9,-18),('click-soft',9.72,-17),('click-soft',10.1,-17),('click-soft',12.3,-15),('sparkle',16.16,-20),('click-soft',16.2,-16),
('impact-bass-2',21.44,-18),('click',22.6,-15),('chime',23.6,-13),('click-soft',26.26,-15),('click-soft',30.46,-17),
('pop',34.6,-15),('pop',36.25,-15),('pop',37.6,-15),('click-soft',40.4,-17),('click-soft',45.0,-15),('click-soft',47.5,-15),('pop',48.8,-18),('pop',49.4,-18),('click-soft',50.6,-15)]+[
('pop',52.1+i*0.36,-20) for i in range(7)]+[('click-soft',55.85,-15),('click-soft',58.3,-15),('click-soft',59.96,-15),('sparkle',61.5,-18),('sparkle',63.5,-18)]
def build(music,out):
    inp=['-i','audio/vo.wav']; f=['[1:a]adelay=300|300,apad=whole_dur=%s[vo]'%D]; mixes=['[vo]']; n=2
    if music:
        inp+=['-i','audio/music.mp3']; f.append(f'[{n}:a]atrim=0:{D},volume=-23dB,afade=t=in:d=1.5,afade=t=out:st={D-3}:d=3[mu]'); mixes.append('[mu]'); n+=1
    for name,t,db in cues:
        inp+=['-i',SFX+name+'.mp3']; ms=int(t*1000); f.append(f'[{n}:a]volume={db}dB,adelay={ms}|{ms}[s{n}]'); mixes.append(f'[s{n}]'); n+=1
    f.append(''.join(mixes)+f'amix=inputs={len(mixes)}:normalize=0:duration=longest,atrim=0:{D},loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]')
    subprocess.run(['ffmpeg','-y','-v','error','-i','render/film.mp4']+inp+['-filter_complex',';'.join(f),'-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','256k','-ac','2',out],check=True)
build(True,'render/ggm_walk_body_music.mp4'); build(False,'render/ggm_walk_body_nomusic.mp4'); print('ok')
