"""Watches one room: keeps the laptop awake, logs messages, stops the seats on a limit.
Usage: python watch_run.py <room> <minutes> <session> [<session> ...]"""
import ctypes, json, os, pathlib, re, shutil, subprocess, sys, time
BAND = os.path.expandvars(r"%LOCALAPPDATA%\Band\band.exe")
# Must begin the message (after mentions); "FINAL REPORT will follow" is not the report.
FINAL = re.compile(r"\s*(?:@\[\[[^\]]+\]\]\s*)*[#*\s]*FINAL REPORT(?!\s+will)")
room, limit, sessions = sys.argv[1], float(sys.argv[2]), sys.argv[3:]
log = pathlib.Path(__file__).resolve().parent.parent / "practice" / "runs" / f"{room}.jsonl"
ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)
def band(*a):
    return subprocess.run([BAND, *a], capture_output=True, text=True, encoding="utf-8", timeout=400)
MAX_TEXTS, IDLE = 150, 12
seen, texts, start, why, errors = set(), 0, time.time(), "", 0
last_new = start
if log.exists():  # resumed run: do not log or count earlier messages again
    seen = {json.loads(l)["id"] for l in log.open(encoding="utf-8")}
while not why:
    time.sleep(12)
    try:
        page = json.loads(band("room", "messages", room, "--json").stdout)
        if errors >= 10: print(f"room readable again after {errors} failed reads", flush=True)
        errors = 0
    except Exception as e:
        # A slow connection is no reason to stop working seats; the limits below still apply.
        errors, page = errors + 1, []
        if errors == 10: print(f"[{(time.time()-start)/60:5.1f}m] cannot read the room, still watching: {e}", flush=True)
    items = next((v for v in page.values() if isinstance(v, list)), []) if isinstance(page, dict) else page
    for m in sorted(items, key=lambda m: str(m.get("inserted_at") or m.get("created_at") or "")):
        mid = m.get("id")
        if mid in seen: continue
        seen.add(mid); last_new = time.time()
        with log.open("a", encoding="utf-8") as f: f.write(json.dumps(m, ensure_ascii=False) + "\n")
        kind = m.get("message_type") or m.get("type") or "?"
        who = m.get("sender_name") or (m.get("sender") or {}).get("name", "?") if not isinstance(m.get("sender"), str) else m["sender"]
        body = str(m.get("content") or "")
        if kind in ("text", "error"):
            texts += kind == "text"
            print(f"[{(time.time()-start)/60:5.1f}m] {who} {kind}: {body[:260]!r}", flush=True)
            if kind == "text" and who == "Coordinator" and FINAL.match(body): why = "final report received"
    if (time.time() - start) / 60 > limit: why = f"time limit of {limit:.0f} minutes"
    if shutil.disk_usage("C:\\").free < 10e9: why = "C: below 10 GB"
    if texts > MAX_TEXTS: why = f"more than {MAX_TEXTS} text messages, possible loop"
    if not why and time.time() - last_new > IDLE * 60:
        # Often a usage limit. Leave the seats alone so that someone can look first.
        print(f"IDLE: nothing new for {IDLE} minutes, after {(time.time()-start)/60:.1f} minutes. Seats left running.")
        sys.exit(2)
print("ENDED:", why, f"after {(time.time()-start)/60:.1f} minutes, {len(seen)} messages seen")
for s in sessions: print("stop", s, band("--session", s, "stop").returncode)
ctypes.windll.kernel32.SetThreadExecutionState(0x80000000)
