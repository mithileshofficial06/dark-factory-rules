#!/bin/bash
# usage: watch_run.sh <room> [workspace folder name, default exposure-factory]
# Exits: 0 FINAL REPORT, 4 room error, 5 a Claude seat turn failed, 6 the Analyst turn failed,
#        3 room quiet for 20 minutes, 7 DNS down for 5 minutes,
#        8 a seat handed work has done nothing for 40 minutes (the Lead's timer should resend at 30).
B="$LOCALAPPDATA/Band/band.exe"; R="$1"; WS="${2:-exposure-factory}"
CL="/d/Claude/config/projects/D--Projects-2-In-Progress-$WS"
PY="$(dirname "$0")/../.venv/Scripts/python.exe"; n=0
OC="$HOME/.local/share/opencode/log/opencode.log"
start=$(date +%s); mark=$(mktemp); touch "$mark"
oc0=$(grep -c 'level=ERROR.*message=process' "$OC" 2>/dev/null || echo 0)
last=""; quiet=0; dnsbad=0
nerr0=$("$B" room messages "$R" --type error 2>/dev/null | grep -cE "^[0-9]{4}")
while true; do
  if "$B" room messages "$R" --type text 2>/dev/null | grep -E "\[text\] Lead \(Agent\)" | grep -q "FINAL REPORT"; then echo "FINAL_REPORT $(date +%H:%M)"; exit 0; fi
  nerr=$("$B" room messages "$R" --type error 2>/dev/null | grep -cE "^[0-9]{4}")
  if [ "$nerr" -gt "$nerr0" ]; then echo "ERROR $(date +%H:%M)"; "$B" room messages "$R" --type error 2>/dev/null | grep -E "^[0-9]{4}" | sort | tail -2 | cut -c1-300; exit 4; fi
  # A Claude seat's turn ended on an API error (retries exhausted or refused).
  hit=$(find "$CL" -name '*.jsonl' -newer "$mark" 2>/dev/null | xargs -r grep -l '"isApiErrorMessage":true' 2>/dev/null | head -1)
  if [ -n "$hit" ]; then echo "CLAUDE_TURN_FAILED $(date +%H:%M) $hit"; grep -o '"text":"API Error[^"]*"' "$hit" | tail -1; exit 5; fi
  oc=$(grep -c 'level=ERROR.*message=process' "$OC" 2>/dev/null || echo 0)
  if [ "$oc" -gt "$oc0" ]; then echo "ANALYST_TURN_FAILED $(date +%H:%M)"; grep 'level=ERROR.*message=process' "$OC" | tail -1 | cut -c1-300; exit 6; fi
  if nslookup api.anthropic.com >/dev/null 2>&1; then dnsbad=0; else dnsbad=$((dnsbad+1)); fi
  if [ $dnsbad -ge 5 ]; then echo "DNS_DOWN_5MIN $(date +%H:%M)"; exit 7; fi
  cur=$("$B" room messages "$R" 2>/dev/null | grep -E "^[0-9]{4}-" | sort | tail -1 | cut -c1-30)
  if [ "$cur" = "$last" ]; then quiet=$((quiet+1)); else quiet=0; last="$cur"; fi
  # A seat whose session log is still being written (working, or waiting out a usage limit) is not stalled.
  [ -n "$(find "$CL" -name "*.jsonl" -mmin -3 2>/dev/null | head -1)" ] && quiet=0
  if [ $quiet -ge 20 ]; then echo "QUIET_20MIN $(date +%H:%M) last=$cur"; exit 3; fi
  n=$((n+1)); if [ $((n % 5)) -eq 0 ]; then
    silent=$("$PY" "$(dirname "$0")/seat_silence.py" "$R" 40 2>/dev/null)
    if [ -n "$silent" ]; then echo "SEAT_SILENT $(date +%H:%M) $silent"; exit 8; fi
  fi
  for i in $(seq 1 12); do sleep 5; done
done
