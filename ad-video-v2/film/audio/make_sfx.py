#!/usr/bin/env python3
"""make_sfx.py - synthesize two dry transition SFX for the Markwell ad (no samples, no API).

  sfx_click.wav  ~40 ms dry mechanical tick (hard cut punctuation), peak -3 dBFS
  sfx_whoosh.wav ~0.36 s airy noise whoosh (soft feature / lockup transitions), peak -3 dBFS
Placed in events at gain -13 dB so each sits at -16 dBFS peak in the mix (subtle, dry, no cartoon pops).
"""
import array, math, os, random, wave

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
rnd = random.Random(316)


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


# --- click: short band-limited transient (no pitch bounce)
n = int(0.040 * SR)
click = []
y = 0.0
for i in range(n):
    t = i / SR
    x = rnd.uniform(-1, 1)
    # bandpass around 2.2 kHz: one-pole lowpass of highpassed noise
    hp = x - (y := y + 0.45 * (x - y))  # y tracks lowpass; hp removes lows
    env = math.exp(-t / 0.0055) * min(1.0, t / 0.0006)
    body = math.sin(2 * math.pi * 880.0 * t) * math.exp(-t / 0.004)
    click.append((hp * 0.9 + body * 0.35) * env)
# one more smoothing pass to take the fizz off
sm = []
prev = 0.0
for x in click:
    prev += 0.55 * (x - prev)
    sm.append(prev)
write_wav(os.path.join(HERE, "sfx_click.wav"), sm)

# --- whoosh: airy band-swept noise (no tonal sweep)
n = int(0.36 * SR)
wh = []
y = 0.0
for i in range(n):
    t = i / SR
    p = t / 0.36
    env = math.sin(math.pi * p) ** 1.6
    cut = 1200.0 + 5200.0 * math.sin(math.pi * p) ** 1.2
    a = 1.0 - math.exp(-2 * math.pi * cut / SR)
    x = rnd.uniform(-1, 1)
    y += a * (x - y)
    air = x - y * 0.55          # keep airy highs, soften lows
    wh.append(air * env)
write_wav(os.path.join(HERE, "sfx_whoosh.wav"), wh)
