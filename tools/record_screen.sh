#!/bin/bash
# usage: record_screen.sh <name>   e.g. record_screen.sh run7-2026-12-15
# Records the whole screen, 2 fps, hourly files in recordings/. A window-only recording of
# Band does not work: Band stops redrawing while another window covers it (tested 15 Dec).
cd "$(dirname "$0")/../recordings" || exit 1
exec ffmpeg -hide_banner -loglevel error -y -f gdigrab -framerate 2 -i desktop \
  -c:v libx264 -preset ultrafast -crf 30 -pix_fmt yuv420p \
  -f segment -segment_time 3600 -segment_format matroska -reset_timestamps 1 "$1_%03d.mkv"
