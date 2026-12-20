"""Render the video page frame by frame with GPU Chromium (RTX), encode with Intel Quick Sync.

NVENC in this ffmpeg build needs NVIDIA driver 610+; the installed driver is older, so encoding runs on QSV.

usage:
  py -3.12 render.py stills 3.5 12 40.2        -> out/still_<t>.png
  py -3.12 render.py cues                      -> audio/cues.json (sound cues from the page)
  py -3.12 render.py video [--workers 4] [--fps 60] [--from T --to T]
"""
import argparse
import base64
import functools
import http.server
import json
import multiprocessing as mp
import pathlib
import socketserver
import subprocess
import sys
import threading
import time
import urllib.parse

from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).parent
OUT = HERE / "out"
PORT = 8765
ARGS = ["--use-angle=d3d11", "--force_high_performance_gpu", "--enable-gpu-rasterization", "--ignore-gpu-blocklist", "--enable-zero-copy",
        "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--force-color-profile=srgb",
        "--hide-scrollbars", "--autoplay-policy=no-user-gesture-required"]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    handler = functools.partial(Quiet, directory=str(HERE))
    socketserver.ThreadingTCPServer.allow_reuse_address = False
    socketserver.ThreadingTCPServer.request_queue_size = 256
    socketserver.ThreadingTCPServer.daemon_threads = True
    try:
        srv = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), handler)
    except OSError:
        return None  # already served by another process
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def local_files(route):
    """Serve the page's files straight from disk (no sockets, so no dropped connections under load)."""
    path = urllib.parse.unquote(urllib.parse.urlparse(route.request.url).path).lstrip("/")
    f = (HERE / path).resolve()
    if f.is_file() and HERE.resolve() in f.parents:
        route.fulfill(path=str(f))
    else:
        route.fulfill(status=404, body="")


def open_page(p):
    browser = p.chromium.launch(args=ARGS, headless=True)
    page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
    page.route("http://video.local/**", local_files)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)
    page.goto("http://video.local/index.html")
    info = page.evaluate("window.__ready()")
    if errors:
        print("PAGE ERRORS:", *errors, sep="\n  ", file=sys.stderr)
    if info.get('bad'):
        raise RuntimeError(f"assets failed to load: {info['bad']}")
    if errors:
        raise RuntimeError(f"page errors: {errors}")
    return browser, page, info


def stills(times):
    OUT.mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser, page, info = open_page(p)
        for t in times:
            page.evaluate(f"window.__render({t})")
            page.screenshot(path=str(OUT / f"still_{t:07.2f}.png"))
            print("still", t)
        browser.close()


def cues():
    with sync_playwright() as p:
        browser, page, info = open_page(p)
        (HERE / "audio" / "cues.json").write_text(json.dumps(info, indent=1))
        print(f"{len(info['cues'])} cues, duration {info['duration']}")
        browser.close()


def worker(k, f0, f1, fps, seg):
    time.sleep(k * 2.0)  # stagger page loads
    with sync_playwright() as p:
        browser, page, info = open_page(p)
        cdp = page.context.new_cdp_session(page)
        enc = subprocess.Popen(
            ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(fps), "-c:v", "mjpeg", "-i", "-",
             "-c:v", "h264_qsv", "-preset", "slower", "-global_quality", "15", "-look_ahead", "1", "-profile:v", "high",
             "-pix_fmt", "nv12", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", str(seg)],
            stdin=subprocess.PIPE)
        t_start = time.time()
        for f in range(f0, f1):
            page.evaluate(f"window.__render({f / fps}, {f})")
            shot = cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 96, "optimizeForSpeed": True,
                                                       "clip": {"x": 0, "y": 0, "width": 1920, "height": 1080, "scale": 1}})
            enc.stdin.write(base64.b64decode(shot["data"]))
            if (f - f0) % 300 == 0:
                el = time.time() - t_start
                print(f"[w{k}] frame {f - f0}/{f1 - f0}  {el:.0f}s", flush=True)
        enc.stdin.close()
        enc.wait()
        browser.close()
    return seg


def video(workers, fps, t_from, t_to, name='video_only'):
    OUT.mkdir(exist_ok=True)
    tl = json.loads((HERE / "timeline.json").read_text())
    total = int(round((t_to if t_to else tl["duration"]) * fps))
    first = int(round((t_from or 0) * fps))
    n = total - first
    chunk = (n + workers - 1) // workers
    jobs = []
    for k in range(workers):
        a, b = first + k * chunk, min(total, first + (k + 1) * chunk)
        if a < b:
            jobs.append((k, a, b, fps, OUT / f"{name}_seg_{k:02d}.mp4"))
    t0 = time.time()
    with mp.Pool(len(jobs)) as pool:
        segs = pool.starmap(worker, jobs)
    lst = OUT / f"{name}_segs.txt"
    lst.write_text("".join(f"file '{s.name}'\n" for s in segs))
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy",
                    str(OUT / f"{name}.mp4")], check=True)
    print(f"rendered {n} frames (from frame {first}) in {time.time() - t0:.0f}s -> out/{name}.mp4")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=["stills", "cues", "video"])
    ap.add_argument("times", nargs="*", type=float)
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--fps", type=int, default=60)
    ap.add_argument("--from", dest="t_from", type=float, default=0)
    ap.add_argument("--to", dest="t_to", type=float, default=0)
    ap.add_argument("--name", default="video_only")
    a = ap.parse_args()
    srv = serve()
    if a.mode == "stills":
        stills(a.times)
    elif a.mode == "cues":
        cues()
    else:
        video(a.workers, a.fps, a.t_from, a.t_to, a.name)
