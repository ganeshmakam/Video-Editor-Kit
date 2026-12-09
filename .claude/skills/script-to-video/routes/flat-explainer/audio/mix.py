import subprocess, sys
SFX='../_shared/sfx/'
pile=[15.3+4.3*(i/48)**0.62+0.5 for i in range(0,48,5)]
cues=[('sparkle',2.7,-20),('click-soft',6.0,-10),('chime',6.5,-16),
      ('pop',9.4,-12),('pop',10.55,-12),('pop',11.45,-12),
      ('impact-bass-1',14.33,-8),('click',14.33,-10)]+[('click-soft',t,-18) for t in pile]+[
      ('pop',18.05,-12),('impact-bass-2',22.6,-14),
      ('pop',24.7,-13),('pop',25.0,-13),('pop',25.6,-13),('click-soft',26.55,-12),
      ('click',27.6,-10),('chime',28.0,-14),('sparkle',29.5,-16)]
def build(music, out):
    inp=['-i','audio/vo.wav']; f=['[1:a]adelay=250|250,apad=whole_dur=32[vo]']; mixes=['[vo]']
    n=2
    if music:
        inp+=['-i','audio/music.mp3']
        f.append(f'[{n}:a]atrim=0:32,volume=-25dB,afade=t=in:d=1,afade=t=out:st=30.2:d=1.8[mu]'); mixes.append('[mu]'); n+=1
    for name,t,db in cues:
        inp+=['-i',SFX+name+'.mp3']; ms=int(t*1000)
        f.append(f'[{n}:a]volume={db}dB,adelay={ms}|{ms}[s{n}]'); mixes.append(f'[s{n}]'); n+=1
    f.append(''.join(mixes)+f'amix=inputs={len(mixes)}:normalize=0:duration=longest,atrim=0:32,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]')
    subprocess.run(['ffmpeg','-y','-v','error','-i','render/film_v1.mp4']+inp+['-filter_complex',';'.join(f),'-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','256k','-ac','2',out],check=True)
build(True,'render/ggm_insulin_resistance_music.mp4')
build(False,'render/ggm_insulin_resistance_nomusic.mp4')
print('ok')
