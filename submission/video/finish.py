"""Mux the rendered video with the soundtrack and encode the submission file.

usage: py -3.12 finish.py   -> out/exposure-factory-demo.mp4
Limits from the event: at most 5 minutes, MP4 or WebM, at most 300 MB.
"""
import json
import pathlib
import subprocess

HERE = pathlib.Path(__file__).parent
OUT = HERE / "out"
SRC = OUT / "video_only.mp4"
WAV = HERE / "audio" / "mix.wav"
DST = OUT / "exposure-factory-demo.mp4"


def probe(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size:stream=codec_name,width,height,r_frame_rate",
                        "-of", "json", str(p)], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


FPS = 60


def patches():
    """out/patch_<from>_<to>.mp4 files (rendered with render.py --name patch_<from>_<to>) replace those frames."""
    out = []
    for p in sorted(OUT.glob("patch_*.mp4")):
        bits = p.stem.split("_")
        if len(bits) != 3:  # skip the patch's own segment files
            continue
        _, a, b = bits
        out.append((int(round(float(a) * FPS)), int(round(float(b) * FPS)), p))
    return out


def main():
    ins = ["-i", str(SRC)]
    parts, cur, k = [], 0, 1
    total = int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=nb_frames", "-of", "csv=p=0", str(SRC)],
                               capture_output=True, text=True, check=True).stdout.strip().strip(","))
    for f0, f1, p in sorted(patches()):
        f1 = min(f1, total)
        ins += ["-i", str(p)]
        if f0 > cur:  # untouched frames before this patch
            parts.append(f"[0:v]trim=start_frame={cur}:end_frame={f0},setpts=PTS-STARTPTS[v{len(parts)}]")
        parts.append(f"[{k}:v]trim=start_frame=0:end_frame={f1 - f0},setpts=PTS-STARTPTS[v{len(parts)}]")
        cur, k = f1, k + 1
        print(f"patch {p.name}: frames {f0}-{f1}")
    if cur < total:
        parts.append(f"[0:v]trim=start_frame={cur},setpts=PTS-STARTPTS[v{len(parts)}]")
    graph = ";".join(parts) + ";" + "".join(f"[v{i}]" for i in range(len(parts))) + f"concat=n={len(parts)}:v=1:a=0[vout]"
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *ins, "-i", str(WAV),
        "-filter_complex", graph, "-map", "[vout]", "-map", f"{k}:a:0",
        "-c:v", "h264_qsv", "-preset", "veryslow", "-b:v", "8M", "-maxrate", "13M", "-bufsize", "18M", "-look_ahead", "1",
        "-profile:v", "high", "-pix_fmt", "nv12", "-g", "120",
        "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-shortest", "-movflags", "+faststart", str(DST)], check=True)
    info = probe(DST)
    dur = float(info["format"]["duration"])
    size = int(info["format"]["size"])
    print(f"{DST.name}: {dur:.2f}s, {size / 1e6:.1f} MB")
    for s in info["streams"]:
        print("  ", s)
    assert dur <= 300, "longer than 5 minutes"
    assert size <= 300e6, "larger than 300 MB"
    print("within the event limits (<= 5 min, <= 300 MB, MP4)")


main()
