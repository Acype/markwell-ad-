#!/usr/bin/env python3
"""make_sfx.py - three dry, tactile SFX for the v3 film (no samples, no API). Peak -3 dBFS each.

  sfx_click.wav  ~40 ms dry mechanical tick        cursor press (Beat 2, Unblock step)
  sfx_tap.wav    ~70 ms damped low tap + tick      emerald check lock-in (Beat 3)
  sfx_hit.wav    ~90 ms tight dry cut hit           crisp cut into the white flash (Beat 4)
Placed at gain -13 dB in events.json so each sits at -16 dBFS peak in the mix. No pitch bounce, no bubbles.
"""
import array, math, os, random, wave

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
rnd = random.Random(317)


def write_wav(path, buf, peak_db=-3.0):
    pk = max(abs(x) for x in buf) or 1.0
    g = 10 ** (peak_db / 20) / pk
    pcm = array.array('h', [int(max(-1.0, min(1.0, x * g)) * 32767) for x in buf])
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print("wrote %s  %.3f s  peak %.1f dBFS" % (path, len(buf) / SR, peak_db))


# --- 1. click: short band-limited transient (no pitch bounce)
n = int(0.040 * SR)
click = []
y = 0.0
for i in range(n):
    t = i / SR
    x = rnd.uniform(-1, 1)
    hp = x - (y := y + 0.45 * (x - y))
    env = math.exp(-t / 0.0055) * min(1.0, t / 0.0006)
    body = math.sin(2 * math.pi * 880.0 * t) * math.exp(-t / 0.004)
    click.append((hp * 0.9 + body * 0.35) * env)
sm = []
prev = 0.0
for x in click:
    prev += 0.55 * (x - prev)
    sm.append(prev)
write_wav(os.path.join(HERE, "sfx_click.wav"), sm)

# --- 2. tap: damped low thock (lock-in) + tiny tick, no bounce
n = int(0.070 * SR)
tap = []
y = 0.0
for i in range(n):
    t = i / SR
    env = min(1.0, t / 0.0008) * math.exp(-t / 0.016)
    body = math.sin(2 * math.pi * 520.0 * t) * math.exp(-t / 0.014) + 0.35 * math.sin(2 * math.pi * 260.0 * t) * math.exp(-t / 0.020)
    x = rnd.uniform(-1, 1)
    y += 0.5 * (x - y)
    tick = (x - y) * math.exp(-t / 0.0022) * 0.5
    tap.append((body * 0.8 + tick) * env)
sm = []
prev = 0.0
for x in tap:
    prev += 0.45 * (x - prev)
    sm.append(prev)
write_wav(os.path.join(HERE, "sfx_tap.wav"), sm)

# --- 3. hit: tight dry cut hit (short low thump + band noise transient)
n = int(0.090 * SR)
hit = []
y = 0.0
for i in range(n):
    t = i / SR
    env = min(1.0, t / 0.0006) * math.exp(-t / 0.020)
    thump = math.sin(2 * math.pi * (92.0 + 60.0 * math.exp(-t / 0.012)) * t) * math.exp(-t / 0.030)
    x = rnd.uniform(-1, 1)
    y += 0.28 * (x - y)
    band = (x - y) * math.exp(-t / 0.006)
    hit.append((thump * 0.85 + band * 0.55) * env)
sm = []
prev = 0.0
for x in hit:
    prev += 0.5 * (x - prev)
    sm.append(prev)
write_wav(os.path.join(HERE, "sfx_hit.wav"), sm)
