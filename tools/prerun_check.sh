#!/bin/bash
# Checks everything that went wrong outside the room in earlier runs. Run it just before the dispatch.
# usage: prerun_check.sh <result repo, Windows path> <seat session prefix, e.g. exposure-factory>
# Prints PASS/FAIL per line and saves one frame of the Band window to recordings/precheck.png:
# open that picture and confirm the run room fills the window (run 7 recorded the Home page for 15 h).
REPO="$1"; PFX="${2:-exposure-factory}"
cd "$(dirname "$0")/.." || exit 9
B="$LOCALAPPDATA/Band/band.exe"; fail=0
ok() { echo "PASS  $1"; }; bad() { echo "FAIL  $1"; fail=1; }

# 1. Sleep and screen timers off on charger and battery (laptop slept 3 h in run 7).
for k in STANDBYIDLE HIBERNATEIDLE; do
  ac=$(MSYS_NO_PATHCONV=1 powercfg /q SCHEME_CURRENT SUB_SLEEP $k 2>/dev/null | grep -i "Current AC Power Setting Index" | awk '{print $NF}')
  [ "$ac" = "0x00000000" ] && ok "sleep: $k on charger is Never" || bad "sleep: $k on charger is $ac (run: /sleep off)"
done
# 2. On the charger.
pw=$(powershell -NoProfile -Command "(Get-CimInstance Win32_Battery).BatteryStatus" 2>/dev/null | tr -d '\r')
[ "$pw" = "2" ] && ok "power: on the charger" || bad "power: not on the charger (BatteryStatus=$pw)"
# 3. Docker answers inside WSL.
wsl.exe -d Ubuntu-24.04 -u root -- docker info >/dev/null 2>&1 && ok "docker: running in WSL" || bad "docker: not answering in WSL"
# 4. Event kit up to date.
(cd reference/starfield-buildathon-2026 && git fetch -q 2>/dev/null; [ "$(git rev-parse HEAD)" = "$(git rev-parse @{u} 2>/dev/null)" ]) \
  && ok "kit: up to date" || bad "kit: behind its remote (git pull in reference/starfield-buildathon-2026)"
# 5. Disk space for recordings and containers.
free=$(df -BG /d | awk 'NR==2{print $4}' | tr -d G)
[ "${free:-0}" -ge 40 ] && ok "disk: ${free} GB free on D:" || bad "disk: only ${free} GB free on D:"
# 6. Result repository is an empty git repository.
r=$(cygpath -u "$REPO")
if [ -d "$r/.git" ] && [ -z "$(git -C "$r" rev-parse --verify -q HEAD)" ] && [ -z "$(ls -A "$r" | grep -v '^.git$')" ]; then
  ok "repo: $REPO is empty with no commits"; else bad "repo: $REPO is not an empty new repository"; fi
# 7. Every seat is connected.
for s in lead builder examiner breaker analyst; do
  st=$("$B" --session "$PFX-$s" status 2>&1 | head -1)
  echo "$st" | grep -q "Connected" && ok "seat: $s connected" || bad "seat: $s not connected ($st)"
done
# 8. Band daemon and account healthy.
"$B" preflight >/dev/null 2>&1 && ok "band: preflight passes" || bad "band: preflight reports a problem (band preflight)"
# 9. One frame of the Band window, to check by eye that the run room is what gets recorded.
mkdir -p recordings
ffmpeg -hide_banner -loglevel error -y -filter_complex "gfxcapture=window_exe=band-desktop.exe:capture_cursor=0:max_framerate=2,hwdownload,format=bgra" \
  -frames:v 1 recordings/precheck.png 2>/dev/null && ok "recording: frame saved to recordings/precheck.png (open it and check the room is shown)" \
  || bad "recording: could not capture the Band window"
echo "Manual: ChatGPT and Claude usage windows fresh; Claude login fixed for the whole run; Band window maximised on the run room."
exit $fail
