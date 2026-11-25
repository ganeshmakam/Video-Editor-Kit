#!/bin/bash
# Hologram clones from the speaker cut-out: purple tint, scan lines, 7.45 s to 9.65 s of the source.
set -e
F="format=yuva420p,hue=s=0,format=rgba,lutrgb=r='clip(val*0.72+46,0,255)':g='clip(val*0.42+14,0,255)':b='clip(val*0.95+80,0,255)',geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='alpha(X,Y)*(0.5+0.5*lt(mod(Y,6),3))'"
ffmpeg -y -v error -c:v libvpx-vp9 -ss 7.45 -t 2.2 -i public/subject-matte.webm -vf "$F" -an -c:v libvpx-vp9 -pix_fmt yuva420p -auto-alt-ref 0 -b:v 3M public/holo-l.webm
ffmpeg -y -v error -c:v libvpx-vp9 -ss 7.45 -t 2.2 -i public/subject-matte.webm -vf "$F,hflip" -an -c:v libvpx-vp9 -pix_fmt yuva420p -auto-alt-ref 0 -b:v 3M public/holo-r.webm
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames:stream_tags=alpha_mode -of csv=p=0 public/holo-l.webm
