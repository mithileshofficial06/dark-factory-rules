"""Prints the seats that were handed work in the room and have said nothing since.
Usage: python seat_silence.py <room> <minutes>
A seat counts as silent when a text message mentioning it is older than <minutes>
and the seat has done no work since (text, tool call or thought; runtime events do not count)."""
import datetime, json, os, re, subprocess, sys
BAND = os.path.expandvars(r"%LOCALAPPDATA%\Band\band.exe")
room, minutes = sys.argv[1], float(sys.argv[2])
p = subprocess.run([BAND, "room", "messages", room, "--json"], capture_output=True, text=True, encoding="utf-8", timeout=120)
try:
    msgs = json.loads(p.stdout).get("messages", [])
except ValueError:
    sys.exit(0)  # unreadable this time; the next poll tries again
ts = lambda m: datetime.datetime.fromisoformat(m["inserted_at"].replace("Z", "+00:00"))
now = datetime.datetime.now(datetime.timezone.utc)
agents = {m["sender_id"]: m["sender_name"] for m in msgs if m.get("sender_type") == "Agent"}
last_said = {}
WORK = {"text", "tool_call", "tool_result", "thought"}  # runtime events such as reconnects are not work
for m in msgs:
    if m.get("message_type") not in WORK:
        continue
    last_said[m["sender_id"]] = max(last_said.get(m["sender_id"], ts(m)), ts(m))
for aid, name in agents.items():
    asked = [ts(m) for m in msgs if m.get("message_type") == "text" and m["sender_id"] != aid
             and f"@[[{aid}]]" in str(m.get("content"))]
    if not asked:
        continue
    first_unanswered = min((t for t in asked if t > last_said.get(aid, t)), default=None)
    if first_unanswered and (now - first_unanswered).total_seconds() > minutes * 60:
        print(f"{name} silent since {first_unanswered:%H:%M}Z")
