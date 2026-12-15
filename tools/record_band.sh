#!/bin/bash
# usage: record_band.sh <name>   e.g. record_band.sh run7-2026-12-15
# Records only the Band Desktop window (Windows Graphics Capture), hourly files in recordings/.
# Other windows on top do not appear; do not minimise Band.
# Needs the user env var WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS="--disable-features=CalculateNativeWinOcclusion
# --disable-backgrounding-occluded-windows --disable-renderer-backgrounding --disable-background-timer-throttling"
# and Band started after it was set; otherwise Band stops drawing while covered.
# Frames arrive only when Band changes (variable frame rate); a player holds the last frame.
cd "$(dirname "$0")/../recordings" || exit 1
exec ffmpeg -hide_banner -loglevel error -y \
  -filter_complex "gfxcapture=window_exe=band-desktop.exe:capture_cursor=0:max_framerate=2,hwdownload,format=bgra,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p" \
  -fps_mode vfr -c:v libx264 -preset ultrafast -tune zerolatency -crf 30 -g 120 -flush_packets 1 \
  -f segment -segment_time 3600 -segment_format matroska -reset_timestamps 1 "$1_%03d.mkv"
