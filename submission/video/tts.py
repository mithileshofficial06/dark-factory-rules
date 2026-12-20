"""Synthesize one narration clip per scene with edge-tts and save word timings.

usage: py -3.12 tts.py            (writes audio/<id>.mp3 and audio/<id>.words.json)
"""
import asyncio
import json
import pathlib
import subprocess

import edge_tts

HERE = pathlib.Path(__file__).parent
AUDIO = HERE / "audio"


async def one(scene, voice, rate):
    comm = edge_tts.Communicate(scene["text"], voice, rate=rate, boundary="WordBoundary")
    words, audio = [], bytearray()
    async for chunk in comm.stream():
        if chunk["type"] == "audio":
            audio.extend(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            words.append({"t": chunk["offset"] / 1e7, "d": chunk["duration"] / 1e7, "w": chunk["text"]})
    mp3 = AUDIO / f"{scene['id']}.mp3"
    mp3.write_bytes(bytes(audio))
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                         "-of", "csv=p=0", str(mp3)]).decode().strip())
    (AUDIO / f"{scene['id']}.words.json").write_text(json.dumps({"duration": dur, "words": words}, indent=1))
    return scene["id"], dur, len(words)


async def main():
    cfg = json.loads((HERE / "script.json").read_text())
    AUDIO.mkdir(exist_ok=True)
    total = 0.0
    for scene in cfg["scenes"]:
        sid, dur, n = await one(scene, cfg["voice"], cfg["rate"])
        total += dur
        print(f"{sid:8s} {dur:6.2f}s {n:4d} words")
    print(f"total narration {total:.1f}s")


asyncio.run(main())
