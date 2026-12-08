#!/bin/bash
# Verify a rendered short: prints size/fps/frames/duration and fails if the duration is off.
# Usage: check.sh out.mp4 expected_seconds
f=$1; exp=$2
d=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames,duration -of csv=p=0 "$f") || exit 1
echo "$d"; a=$(ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 "$f"); [ -z "$a" ] && echo "silent: ok" || echo "WARNING: audio track present"
dur=$(echo "$d" | awk -F, '{print $NF}'); awk -v d="$dur" -v e="$exp" 'BEGIN{exit !(d>=e-0.1 && d<=e+0.1)}' || { echo "FAIL: duration $dur != $exp"; exit 1; }
