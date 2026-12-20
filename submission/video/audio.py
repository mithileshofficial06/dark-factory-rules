"""Build the soundtrack: synthesized score + sound effects at the page's cues + narration, ducked and mastered.

usage: py -3.12 audio.py   -> audio/mix.wav
"""
import json
import pathlib
import subprocess

import numpy as np
from scipy import signal

HERE = pathlib.Path(__file__).parent
A = HERE / "audio"
SR = 48000
rng = np.random.default_rng(7)

TL = json.loads((HERE / "timeline.json").read_text())
CUES = json.loads((A / "cues.json").read_text())["cues"]
DUR = TL["duration"] + 0.5
N = int(DUR * SR)
SC = {s["id"]: s for s in TL["scenes"]}


def T(sec):
    return int(sec * SR)


def env_ad(n, a, d):
    """attack (s) then exponential decay with time constant d (s)."""
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)
    return e


def lp(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), "low")
    return signal.lfilter(b, a, x, axis=-1)


def hp(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), "high")
    return signal.lfilter(b, a, x, axis=-1)


def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), hi / (SR / 2)], "band")
    return signal.lfilter(b, a, x, axis=-1)


def noise(n):
    return rng.standard_normal(n).astype(np.float64)


def add(buf, x, t, gain=1.0, pan=0.0):
    """add mono x at time t (s) into stereo buf with equal-power pan (-1..1)."""
    i = T(t)
    if i >= buf.shape[1]:
        return
    if i < 0:
        x = x[-i:]
        i = 0
    n = min(len(x), buf.shape[1] - i)
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[0, i:i + n] += x[:n] * gain * l
    buf[1, i:i + n] += x[:n] * gain * r


# ---------------- wavetable oscillators ----------------
TBL = 4096
_ph = np.arange(TBL) / TBL
SAW = sum(((-1) ** (k + 1)) * np.sin(2 * np.pi * k * _ph) / k for k in range(1, 40)) * (2 / np.pi)


def osc(freq, n, table=SAW, phase=0.0):
    f = np.broadcast_to(freq, (n,)) if np.ndim(freq) else np.full(n, freq)
    ph = (phase + np.cumsum(f) / SR) % 1.0
    return table[(ph * TBL).astype(np.int64) % TBL]


def sine(freq, n, phase=0.0):
    f = np.broadcast_to(freq, (n,)) if np.ndim(freq) else np.full(n, freq)
    return np.sin(2 * np.pi * (phase + np.cumsum(f) / SR))


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------------- score ----------------
BPM = 96
BEAT = 60 / BPM
BAR = 4 * BEAT
music = np.zeros((2, N))

t_title = [c["t"] for c in CUES if c["type"] == "boom"][0]
body0 = SC["brief"]["start"]
out_lights = SC["outro"]["start"]
end_t = TL["duration"]


def level(t):
    """intensity curve 0..1 for drums / arps by scene."""
    for s in TL["scenes"]:
        if s["start"] <= t < s["end"]:
            return {"hook": 0, "brief": .55, "crew": .7, "line": .8, "room": .55, "caught": .9, "output": 1, "bill": .45, "outro": .2}[s["id"]]
    return 0


# drone: A1 + E2, slow breathing, through the whole piece
n = N
tt = np.arange(n) / SR
drone = (sine(55, n) * .55 + sine(82.41, n) * .25 + lp(osc(55.0 * 1.002, n), 300) * .35)
drone *= (0.75 + 0.25 * np.sin(2 * np.pi * tt / 11))
dr_env = np.clip(tt / 2.5, 0, 1) * np.clip((end_t + .3 - tt) / 3.0, 0, 1)
dr_env *= np.where(tt < t_title, 0.55, 1.0)
add(music, drone * dr_env, 0, .32)

# pads: Am F C G (two bars each), from the title on
CHORDS = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]]
seg = 2 * BAR
k = 0
t = t_title
while t < end_t + 2:
    ch = CHORDS[k % 4]
    if SC["caught"]["start"] <= t < SC["caught"]["end"] - 3:
        ch = [CHORDS[0], [53, 56, 60, 65]][k % 2]  # darker: Am / Fm during "caught"
    m = int((seg + 2.0) * SR)
    x = np.zeros(m)
    for i, note in enumerate(ch):
        for det in (-0.07, 0.0, 0.08):
            x += osc(mtof(note) * 2 ** (det / 12), m, phase=rng.random()) * .08
    x = lp(x, 1100)
    e = np.minimum(1, np.arange(m) / (1.2 * SR)) * np.minimum(1, (m - np.arange(m)) / (1.6 * SR))
    pad_gain = 0.22 if t < body0 else 0.17
    if t >= out_lights:
        pad_gain = 0.22
    add(music, x * e, t, pad_gain, pan=-.25 if k % 2 else .25)
    t += seg
    k += 1

# pulse: soft kick on beats 1 and 3, hats on eighths, arps on sixteenths
kick = sine(np.geomspace(120, 46, T(.09)).tolist() + [46] * T(.3), T(.39)) * env_ad(T(.39), .003, .13)
kick = lp(kick, 900)
hat = hp(noise(T(.06)), 7000) * env_ad(T(.06), .001, .015)
clank_parts = [420, 1130, 1873, 2711, 3610]
clank = sum(sine(f, T(.9)) * env_ad(T(.9), .002, .25 / (i + 1) + .05) for i, f in enumerate(clank_parts)) * .25
beat = 0
t = body0
at_lights = [c["t"] for c in CUES if c["type"] == "lampoff"][0]
while t < end_t - 1:
    lv = level(t)
    if t >= at_lights:
        lv = 0
    if lv > 0:
        if beat % 2 == 0:
            add(music, kick, t, .55 * lv)
        for h8 in (0, BEAT / 2):
            add(music, hat, t + h8, .05 * lv * (1.4 if h8 else 1), pan=.3)
        if beat % 16 == 0:
            add(music, clank, t + BEAT * .5, .10 * lv, pan=rng.uniform(-.6, .6))
    t += BEAT
    beat += 1

# arps: chord tones an octave up, sixteenths, through a ping-pong delay
arp = np.zeros((2, N))
t = body0
step = BEAT / 4
idx = 0
while t < end_t - 2:
    lv = level(t)
    if lv >= .7 and not (SC["caught"]["start"] <= t < SC["caught"]["end"] - 3):
        bar_i = int((t - t_title) // seg)
        ch = CHORDS[bar_i % 4]
        pattern = [0, 2, 1, 3, 2, 1, 3, 2]
        note = ch[pattern[idx % 8]] + 12
        m = T(.28)
        x = (sine(mtof(note), m) * .7 + osc(mtof(note), m) * .12) * env_ad(m, .003, .09)
        add(arp, x, t, .07 * lv, pan=(-.4 if idx % 2 else .4))
    t += step
    idx += 1
# ping-pong delay at a dotted eighth
d = T(BEAT * .75)
for rep in range(1, 5):
    g = .45 ** rep
    src = arp.copy()
    if rep % 2:
        src = src[::-1]
    music[:, d * rep:] += src[:, :N - d * rep] * g
music += arp

# ---------------- sound effects ----------------
sfx = np.zeros((2, N))


def s_click(dur=.004, lo=1500, hi=6000):
    return bp(noise(T(dur) + 64), lo, hi) * env_ad(T(dur) + 64, .0005, dur / 3)


def s_shutter():
    m = T(.55)
    x = np.zeros(m)
    tt = 0.0
    while tt < .46:
        c = s_click(.006, 1800, 5200) * rng.uniform(.5, 1)
        i = T(tt)
        x[i:i + len(c)] += c[:m - i]
        tt += .045 * (1 - tt * 1.2) + .008
    rumble = lp(noise(m), 220) * np.linspace(.3, 1, m) * .9
    return x * .8 + rumble * .5


def s_clunk():
    m = T(.7)
    low = sine(np.linspace(85, 55, m), m) * env_ad(m, .002, .12)
    body = lp(noise(m), 700) * env_ad(m, .001, .05)
    ring = sum(sine(f, m) * env_ad(m, .001, .18) for f in (310, 742, 1210)) * .12
    return low * .9 + body * .7 + ring


def s_whoosh(dur=.7):
    m = T(dur)
    x = noise(m)
    out = np.zeros(m)
    chunks = 24
    for i in range(chunks):
        a, b = i * m // chunks, (i + 1) * m // chunks
        fc = 300 * (12 ** (i / chunks))
        out[a:b] = bp(x[max(0, a - 2000):b], fc * .6, min(fc * 1.6, 20000))[-(b - a):]
    e = np.sin(np.pi * np.linspace(0, 1, m)) ** 1.5
    return out * e * 1.6


def s_lamp():
    m = T(.9)
    click = np.zeros(m)
    c = s_click(.003, 2500, 9000)
    click[:len(c)] += c * 1.4
    tt = np.arange(m) / SR
    flick = (rng.random(int(.5 * 26) + 2)[np.minimum((tt * 26).astype(int), int(.5 * 26) + 1)] > .42).astype(float)
    flick = np.where(tt < .5, flick, 1.0)
    buzz = (osc(120, m) * .5 + sine(240, m) * .3 + sine(360, m) * .15)
    buzz = lp(buzz, 1500) * flick * env_ad(m, .01, .45) * .35
    return click + buzz


def s_lampoff():
    m = T(.6)
    click = np.zeros(m)
    c = s_click(.004, 1500, 7000)
    click[:len(c)] += c * 1.2
    tt = np.arange(m) / SR
    buzz = lp(osc(np.linspace(120, 60, m), m), 900) * np.exp(-tt / .12) * .3
    thud = sine(70, m) * env_ad(m, .002, .1) * .6
    return click + buzz + thud


def s_boom():
    m = T(3.5)
    tt = np.arange(m) / SR
    sub = sine(np.geomspace(90, 32, m), m) * np.exp(-tt / 1.1)
    hit = lp(noise(m), 1200) * env_ad(m, .001, .08)
    return sub * 1.1 + hit * .8


def s_thump():
    m = T(.5)
    return sine(np.geomspace(140, 50, m), m) * env_ad(m, .002, .1) * .9 + lp(noise(m), 900) * env_ad(m, .001, .03) * .5


def s_power():
    m = T(1.4)
    tt = np.arange(m) / SR
    hum = lp(osc(50 + 10 * np.minimum(1, tt / .8), m), 600) * np.minimum(1, tt / .8) * np.exp(-np.maximum(0, tt - .9) / .3)
    return hum * .5 + hp(noise(m), 4000) * .02


def s_flaps(dur=.8):
    m = T(dur + .1)
    x = np.zeros(m)
    tt = 0.0
    while tt < dur:
        c = s_click(.005, 900, 4500) * rng.uniform(.4, 1)
        i = T(tt)
        x[i:i + len(c)] += c[:m - i]
        tt += rng.uniform(.018, .05)
    return x


def s_tick():
    m = T(.12)
    x = np.zeros(m)
    for k, off in enumerate((0, .035, .07)):
        c = s_click(.004, 1200, 5000) * (1 - k * .25)
        i = T(off)
        x[i:i + len(c)] += c[:m - i]
    return x


def s_blip():
    m = T(.16)
    return sine(np.linspace(880, 1320, m), m) * env_ad(m, .004, .04) * .5 + sine(1760, m) * env_ad(m, .002, .02) * .15


def s_stamp():
    m = T(.5)
    low = sine(np.geomspace(110, 60, m), m) * env_ad(m, .001, .07)
    slap = bp(noise(m), 400, 6000) * env_ad(m, .0005, .02)
    return low * 1.0 + slap * .9


def s_error():
    m = T(.45)
    x = (np.sign(sine(110, m)) * .5 + np.sign(sine(116.5, m)) * .5)
    return lp(x, 1400) * env_ad(m, .01, .18) * .35


def s_count():
    m = T(1.5)
    x = np.zeros(m)
    tt, gap = 0.0, .025
    while tt < 1.25:
        c = s_click(.003, 2000, 7000) * .7
        i = T(tt)
        x[i:i + len(c)] += c[:m - i]
        tt += gap
        gap *= 1.07
    ding = sine(1318.5, T(.4)) * env_ad(T(.4), .002, .12) * .25
    i = T(1.25)
    x[i:i + len(ding)] += ding[:m - i]
    return x


def s_lapse(dur=6.5):
    m = T(dur)
    tt = np.arange(m) / SR
    tone = sine(np.geomspace(110, 440, m), m) * .25 + sine(np.geomspace(165, 660, m), m) * .12
    whir = bp(noise(m), 600, 4000) * .35
    e = np.minimum(1, tt / 1.0) * np.minimum(1, (dur - tt) / .3)
    return (tone + whir) * e * np.linspace(.4, 1, m)


def s_print(dur):
    m = T(dur)
    x = np.zeros(m)
    tt = 0.0
    while tt < dur - .3:
        line = rng.uniform(.25, .5)
        a = T(tt)
        b = min(m, T(tt + line))
        seg_n = b - a
        buzz = np.sign(sine(380 + rng.uniform(-30, 30), seg_n)) * (sine(23, seg_n) > 0)
        x[a:b] += bp(buzz, 600, 3500) * .25
        tt += line + rng.uniform(.12, .35)
    return x


def s_type(dur=1.6):
    m = T(dur)
    x = np.zeros(m)
    tt = 0.0
    while tt < dur - .05:
        c = s_click(.006, 800, 4000) * rng.uniform(.5, 1)
        i = T(tt)
        x[i:i + len(c)] += c[:m - i]
        tt += rng.uniform(.045, .09)
    return x


bill = SC["bill"]
bill_words = {w["w"].lower().strip(".,:"): w["t"] for w in bill["words"]}
print_dur = (bill["narr"] + bill["narrDur"]) - bill_words.get("cost", bill["narr"]) + .6

GEN = {"shutter": (s_shutter, .55), "clunk": (s_clunk, .7), "whoosh": (s_whoosh, .35), "lamp": (s_lamp, .55), "lampoff": (s_lampoff, .55),
       "boom": (s_boom, .9), "thump": (s_thump, .6), "power": (s_power, .5), "flaps": (s_flaps, .5), "tick": (s_tick, .35), "blip": (s_blip, .22),
       "stamp": (s_stamp, .7), "error": (s_error, .5), "count": (s_count, .35), "lapse": (lambda: s_lapse(), .5),
       "print": (lambda: s_print(print_dur), .22), "type": (lambda: s_type(), .35)}
for cu in CUES:
    fn, g = GEN[cu["type"]]
    add(sfx, fn(), cu["t"], g * cu["g"], pan=rng.uniform(-.35, .35))

# ---------------- narration ----------------
voice = np.zeros(N)
for s in TL["scenes"]:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(A / f"{s['id']}.mp3"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    i = T(s["narr"])
    n = min(len(x), N - i)
    voice[i:i + n] += x[:n]
# gentle presence: high-pass rumble, slight high shelf via mix of a high-passed copy
voice = hp(voice, 80) * 1.0 + hp(voice, 3500) * .18
voice /= np.max(np.abs(voice)) + 1e-9
voice *= .82

# ---------------- reverb (music and effects send) ----------------
ir_n = T(2.4)
tt = np.arange(ir_n) / SR
ir = np.stack([noise(ir_n), noise(ir_n)]) * np.exp(-tt / .55)
ir = lp(ir, 5000)
ir /= np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True))
send = music * .5 + sfx * .35
wet = np.stack([signal.oaconvolve(send[c], ir[c])[:N] for c in range(2)]) * .35

# ---------------- ducking ----------------
env = np.abs(voice)
win = T(.04)
env = np.sqrt(signal.lfilter(np.ones(win) / win, [1], env ** 2))
# slow release
b, a = signal.butter(1, 3 / (SR / 2))
env = signal.lfilter(b, a, env)
env = np.clip(env / (np.percentile(env[env > 1e-4], 90) + 1e-9), 0, 1)
duck = 10 ** (-13 * env / 20)  # up to 13 dB under the voice

bed = (music + wet) * duck
speech = env > .25
def rms_db(x, m):
    v = x[..., m] if x.ndim == 1 else x[:, m]
    return 20 * np.log10(np.sqrt(np.mean(v ** 2)) + 1e-12)
v_db = rms_db(voice, speech)
bed_sp, bed_gap = rms_db(bed[0], speech), rms_db(bed[0], ~speech & (np.arange(N) > T(.5)))
sfx_db = rms_db(sfx[0], np.abs(sfx[0]) > 1e-3)
# target: bed 19 dB under the voice while speaking (ducked), effects about 9 dB under
g_bed = 10 ** ((v_db - 9 - bed_gap) / 20)  # music 9 dB under the voice level when nobody speaks
g_sfx = 10 ** ((v_db - 9 - sfx_db) / 20)
print(f"voice {v_db:.1f} dB | bed under speech {bed_sp:.1f}, in gaps {bed_gap:.1f} | sfx {sfx_db:.1f} -> gains bed {g_bed:.3f} sfx {g_sfx:.3f}")
print(f"after gains: bed under speech {bed_sp + 20*np.log10(g_bed):.1f}, bed in gaps {bed_gap + 20*np.log10(g_bed):.1f}, voice {v_db:.1f}")
mix = bed * g_bed + sfx * duck ** .5 * g_sfx + np.stack([voice, voice])
# soft limiter
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix /= np.max(np.abs(mix)) + 1e-9
mix *= .95
# fades
f = T(.4)
mix[:, :f] *= np.linspace(0, 1, f)
mix[:, -T(1.0):] *= np.linspace(1, 0, T(1.0))

raw = (mix.T * 32767).astype(np.int16).tobytes()
pre = A / "mix_pre.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", str(pre)], input=raw, check=True)
# loudness: -14 LUFS integrated, -1 dBTP
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(pre), "-af", "loudnorm=I=-14:TP=-1.2:LRA=11", "-ar", str(SR), str(A / "mix.wav")], check=True)
print(f"mix.wav written, {DUR:.1f}s")
