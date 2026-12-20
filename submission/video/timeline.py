"""Lay out the scenes from the narration clips and write timeline.js for the page.

Each scene: [start, end). Narration starts at start + lead and the scene ends `tail`
seconds after the narration ends. Words carry absolute times so the page can cue
animation to a spoken word.
"""
import json
import pathlib
import re

HERE = pathlib.Path(__file__).parent
FPS = 60

# lead, tail (seconds) per scene
PAD = {
    "hook": (1.8, 2.8),
    "brief": (1.1, 0.9),
    "crew": (1.0, 1.3),
    "line": (1.0, 1.6),
    "room": (1.0, 5.2),
    "caught": (1.0, 1.6),
    "output": (1.0, 6.2),
    "bill": (1.0, 1.4),
    "outro": (0.9, 6.8),
}


def phrases(words, max_words=7):
    """Group words into caption phrases, breaking at punctuation or length."""
    out, cur = [], []
    for w in words:
        cur.append(w)
        text = w["w"]
        if len(cur) >= max_words or re.search(r"[.,:;!?]$", text):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return [{"t": p[0]["t"], "e": p[-1]["t"] + p[-1]["d"], "words": p} for p in out]


def main():
    cfg = json.loads((HERE / "script.json").read_text())
    t = 0.0
    scenes = []
    for s in cfg["scenes"]:
        meta = json.loads((HERE / "audio" / f"{s['id']}.words.json").read_text())
        lead, tail = PAD[s["id"]]
        narr = t + lead
        # edge-tts word texts lack punctuation; restore it from the script text
        tokens = s["text"].split()
        words = []
        k = 0
        for w in meta["words"]:
            # find the matching token (punctuation kept)
            while k < len(tokens) and re.sub(r"[^\w'-]", "", tokens[k]).lower() != re.sub(r"[^\w'-]", "", w["w"]).lower():
                k += 1
            shown = tokens[k] if k < len(tokens) else w["w"]
            k += 1
            words.append({"w": shown, "t": round(narr + w["t"], 3), "d": round(w["d"], 3)})
        end = narr + meta["duration"] + tail
        scenes.append({"id": s["id"], "start": round(t, 3), "end": round(end, 3),
                       "narr": round(narr, 3), "narrDur": meta["duration"],
                       "words": words, "phrases": phrases(words)})
        t = end
    tl = {"fps": FPS, "duration": round(t, 3), "scenes": scenes}
    (HERE / "timeline.js").write_text("window.TL = " + json.dumps(tl) + ";\n")
    (HERE / "timeline.json").write_text(json.dumps(tl, indent=1))
    for s in scenes:
        print(f"{s['id']:8s} {s['start']:7.2f} -> {s['end']:7.2f}  ({s['end'] - s['start']:.1f}s)")
    print(f"total {t:.2f}s = {int(t // 60)}:{t % 60:05.2f}")


main()
