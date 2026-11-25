import subprocess
SFX='../_shared/sfx/'; D=68.0
cues=[('click-soft',0.15,-16),('click-soft',3.2,-16),('pop',9.95,-16),('impact-bass-2',13.98,-10),('click',14.0,-14),('click-soft',14.24,-12),
('click-soft',20.28,-15),('click-soft',22.64,-16),('click-soft',23.0,-16),('chime',25.96,-14)]+[('pop',26.6+i*0.13,-20) for i in range(6)]+[
('sparkle',28.0,-20),('click-soft',32.1,-15)]+[('click',t,-15) for t in (33.18,33.9,34.5,35.26)]+[
('impact-bass-1',39.72,-20),('chime',50.24,-12)]+[('pop',50.6+i*0.12,-18) for i in range(4)]+[
('click-soft',50.4,-15),('sparkle',52.2,-20),('click-soft',58.18,-13),('click-soft',59.58,-13),('click-soft',60.62,-13),('sparkle',63.1,-18)]
def build(music,out):
    inp=['-i','audio/vo.wav']; f=['[1:a]adelay=300|300,apad=whole_dur=%s[vo]'%D]; mixes=['[vo]']; n=2
    if music:
        inp+=['-i','audio/music.mp3']; f.append(f'[{n}:a]atrim=0:{D},volume=-22dB,afade=t=in:d=1.5,afade=t=out:st={D-3}:d=3[mu]'); mixes.append('[mu]'); n+=1
    for name,t,db in cues:
        inp+=['-i',SFX+name+'.mp3']; ms=int(t*1000); f.append(f'[{n}:a]volume={db}dB,adelay={ms}|{ms}[s{n}]'); mixes.append(f'[s{n}]'); n+=1
    f.append(''.join(mixes)+f'amix=inputs={len(mixes)}:normalize=0:duration=longest,atrim=0:{D},loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]')
    subprocess.run(['ffmpeg','-y','-v','error','-i','render/film.mp4']+inp+['-filter_complex',';'.join(f),'-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','256k','-ac','2',out],check=True)
build(True,'render/ggm_monkey_trap_music.mp4'); build(False,'render/ggm_monkey_trap_nomusic.mp4'); print('ok')
