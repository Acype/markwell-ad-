#!/usr/bin/env python3
"""make_music.py - synthesize the 15 s / 125 BPM dark-electronic (future-garage) launch track (v3).

Pure Python stdlib synthesis (no API, no samples). Structure (125 BPM, beat = 0.480 s, bar = 1.920 s):
  0.000 - 2.400 s  (beats 0-5)  taut minimal intro: dark pulse on 8ths, ticking hats, riser into the drop
  2.400 s          (beat 5)     DROP: 4-on-the-floor kick, sub-bass, clap, hats, pluck arp, pad  (Red-Pen hero lands)
  10.560 s         (beat 22)    LIFT: riser + open-hat roll + lifted F#m chord  (white polarity flash)
  12.480 s         (beat 26)    LOCKUP: riser + clap roll into the Markwell lockup
  14.600 - 15.000 s             clean cosine fade-out
Writes audio/music.wav (48 kHz stereo, 16-bit, peak -1 dBFS).
"""
import array, math, os, random, wave

SR = 48000
DUR = 15.0
N = int(SR * DUR)
BPM = 125.0
BEAT = 60.0 / BPM            # 0.48 s
DROP = 5 * BEAT              # 2.40 s
LIFT = 22 * BEAT             # 10.56 s
LOCK = 26 * BEAT             # 12.48 s
FADE_T0 = 14.6
rnd = random.Random(125)

L = array.array('f', [0.0]) * N
R = array.array('f', [0.0]) * N


def add(buf, t0, gain=1.0, pan=0.0):
    i0 = int(round(t0 * SR))
    gl = gain * math.cos((pan + 1) * math.pi / 4)
    gr = gain * math.sin((pan + 1) * math.pi / 4)
    for i in range(len(buf)):
        k = i0 + i
        if 0 <= k < N:
            L[k] += buf[i] * gl
            R[k] += buf[i] * gr


def kick(gain=1.0):
    n = int(0.42 * SR)
    b = [0.0] * n
    ph = 0.0
    for i in range(n):
        t = i / SR
        f = 46.0 + 110.0 * math.exp(-t / 0.045) + 60.0 * math.exp(-t / 0.012)
        ph += 2 * math.pi * f / SR
        env = math.exp(-t / 0.16) * (1 - math.exp(-t / 0.0015))
        click = 0.35 * math.exp(-t / 0.004) * rnd.uniform(-1, 1)
        b[i] = (math.sin(ph) * env + click) * gain
    return b


def sub(freq, dur, gain=1.0):
    n = int(dur * SR)
    b = [0.0] * n
    ph = 0.0
    for i in range(n):
        t = i / SR
        ph += 2 * math.pi * freq / SR
        env = min(1.0, t / 0.004) * math.exp(-t / (dur * 0.85)) * min(1.0, (dur - t) / 0.03)
        v = math.sin(ph) + 0.22 * math.sin(2 * ph) + 0.08 * math.sin(3 * ph)
        b[i] = math.tanh(v * 1.35) * env * gain
    return b


def lowpass(buf, cutoff):
    a = 1.0 - math.exp(-2 * math.pi * cutoff / SR)
    y = 0.0
    out = [0.0] * len(buf)
    for i, x in enumerate(buf):
        y += a * (x - y)
        out[i] = y
    return out


def highpass(buf, cutoff):
    lp = lowpass(buf, cutoff)
    return [x - y for x, y in zip(buf, lp)]


def clap(gain=1.0):
    n = int(0.26 * SR)
    noise = [rnd.uniform(-1, 1) for _ in range(n)]
    body = [0.0] * n
    for i in range(n):
        t = i / SR
        env = 0.0
        for d, w in ((0.0, 1.0), (0.011, 0.8), (0.023, 0.65)):
            if t >= d:
                env = max(env, w * math.exp(-(t - d) / 0.012))
        if t >= 0.03:
            env = max(env, 0.7 * math.exp(-(t - 0.03) / 0.075))
        body[i] = math.sin(2 * math.pi * 185.0 * t) * math.exp(-t / 0.05) * 0.55
        noise[i] = noise[i] * env
    band = lowpass(highpass(noise, 900.0), 5200.0)
    return [(a * 2.2 + b) * gain for a, b in zip(band, body)]


def hat(gain=1.0, decay=0.028, length=0.09):
    n = int(length * SR)
    noise = [rnd.uniform(-1, 1) for _ in range(n)]
    hp = highpass(highpass(noise, 6500.0), 6500.0)
    return [hp[i] * math.exp(-(i / SR) / decay) * gain for i in range(n)]


def pluck(freq, dur=0.24, gain=1.0, cut0=4200.0, cut1=700.0):
    n = int(dur * SR)
    b = [0.0] * n
    for i in range(n):
        t = i / SR
        env = min(1.0, t / 0.002) * math.exp(-t / 0.085) * min(1.0, (dur - t) / 0.01)
        v = 0.0
        for h in range(1, 7):
            v += math.sin(2 * math.pi * freq * h * t) / h * (1.0 if h % 2 else 0.6)
        b[i] = v * env * gain
    bright = lowpass(b, cut0)
    dark = lowpass(b, cut1)
    out = [0.0] * n
    for i in range(n):
        m = min(1.0, i / (0.11 * SR))
        out[i] = bright[i] * (1 - m) + dark[i] * m
    return out


def saw_pad(freqs, dur, gain=1.0, cutoff=1400.0):
    n = int(dur * SR)
    b = [0.0] * n
    for f in freqs:
        for det in (-0.006, 0.0, 0.007):
            ff = f * (1 + det)
            ph = rnd.random() * 6.283
            for i in range(n):
                ph += 2 * math.pi * ff / SR
                b[i] += (math.sin(ph) + 0.5 * math.sin(2 * ph) + 0.33 * math.sin(3 * ph) + 0.25 * math.sin(4 * ph))
    lp = lowpass(b, cutoff)
    out = [0.0] * n
    for i in range(n):
        t = i / SR
        env = min(1.0, t / 0.25) * min(1.0, (dur - t) / 0.12)
        out[i] = lp[i] * env * gain / (len(freqs) * 3)
    return out


def riser(dur, gain=1.0, f0=260.0, f1=9000.0, shape=2.2):
    n = int(dur * SR)
    b = [0.0] * n
    y = 0.0
    for i in range(n):
        t = i / SR
        p = t / dur
        cut = f0 * (f1 / f0) ** (p ** 1.4)
        a = 1.0 - math.exp(-2 * math.pi * cut / SR)
        x = rnd.uniform(-1, 1)
        y += a * (x - y)
        hp = x - y * 0.35
        env = (p ** shape) * min(1.0, (dur - t) / 0.02)
        b[i] = hp * env * gain
    return b


def sustain_note(freq, dur, gain=1.0):
    n = int(dur * SR)
    b = [0.0] * n
    for i in range(n):
        t = i / SR
        env = min(1.0, t / 0.006) * math.exp(-t / 0.11) * min(1.0, (dur - t) / 0.02)
        v = math.sin(2 * math.pi * freq * t) + 0.4 * math.sin(2 * math.pi * freq * 2 * t) + 0.18 * math.sin(2 * math.pi * freq * 3 * t)
        b[i] = v * env * gain
    return lowpass(b, 1100.0)


# ---------------------------------------------------------------- arrangement
F1, A1, E1, B1, D1 = 46.25, 55.00, 41.20, 61.74, 73.42
ROOT = {0: F1, 1: B1, 2: A1, 3: E1}
CHORDS = [
    [185.00, 220.00, 277.18],    # F#m
    [146.83, 185.00, 220.00],    # D
    [220.00, 277.18, 329.63],    # A
    [164.81, 207.65, 246.94],    # E
]

# --- intro (beats 0..5): pulse on 8ths, soft 16th ticks, no drums
b = 0.0
while b < 5:
    t = b * BEAT
    f = 185.00 if int(round(b)) % 2 == 0 else 138.59
    add(sustain_note(f, 0.34, 0.30), t, 0.55, -0.15 if int(b) % 2 == 0 else 0.15)
    if int(round(b * 2)) % 4 == 2:
        add(sustain_note(f * 2, 0.24, 0.22), t, 0.4, 0.2 if int(b) % 2 else -0.2)
    b += 0.5
b = 0.0
while b < 5:
    add(hat(1.0, 0.016, 0.05), b * BEAT, 0.055, 0.25 if int(b * 2) % 2 else -0.25)
    b += 0.25
# tension riser into the drop
add(riser(DROP - 2.0, 0.55), DROP - 2.0, 0.55, 0.0)
add(lowpass(riser(1.0, 0.8), 500.0), DROP - 1.0, 0.25, 0.0)

# --- drop section (beats 5..end): drums, sub, arp, pad
END_BEAT = int((FADE_T0 - 0.02) / BEAT)   # ~30.4
kick_times = []
kb = 5.0
while kb < END_BEAT:
    kick_times.append(kb * BEAT)
    kb += 1.0
for t in kick_times:
    add(kick(0.95), t, 1.0, 0.0)
# clap on beats 2 & 4 of each bar (relative to drop at beat 5)
kb = 6.0
while kb < END_BEAT:
    if (int(round(kb)) - 5) % 4 in (1, 3):
        add(clap(0.85), kb * BEAT, 0.62, 0.04)
    kb += 1.0
# hats: 16ths, open hat on offbeat 8th
b = 5.0
while b < END_BEAT:
    idx = int(round((b - 5.0) * 4)) % 4
    if idx == 2:
        add(hat(1.0, 0.075, 0.18), b * BEAT, 0.20, -0.2)
    elif idx != 0:
        add(hat(1.0, 0.018, 0.055), b * BEAT, 0.10, 0.28 if idx == 1 else -0.22)
    b += 0.25
# LIFT (beat 22 = 10.56 s): riser + snare-ish roll into the white flash
add(riser(LIFT - 1.2, 0.8, 500.0, 9000.0, 2.6), LIFT - 1.2, 0.5, 0.0)
for i in range(8):
    tb = LIFT - 0.6 + i * (0.6 / 8)
    add(clap(0.5 + i * 0.05), tb, 0.36 + i * 0.03, 0.05)
# LOCKUP (beat 26 = 12.48 s): short riser + clap roll into the mark
add(riser(LOCK - 0.72, 0.7, 700.0, 9000.0, 2.4), LOCK - 0.72, 0.36, 0.0)
for i in range(4):
    tb = LOCK - 0.36 + i * (0.36 / 4)
    add(clap(0.5 + i * 0.06), tb, 0.30 + i * 0.04, -0.04)

# pad: one chord per bar from the drop (beats 5..22), then a lifted chord to the end
bar_i = 0
bar_b = 5.0
while bar_b < 22.0:
    ch = CHORDS[bar_i % 4]
    dur = min(4 * BEAT + 0.1, (22.0 - bar_b) * BEAT + 0.1)
    add(saw_pad([c * 2 for c in ch], dur, 1.0, 1500.0), bar_b * BEAT, 0.34, -0.25)
    add(saw_pad([c * 2.002 for c in ch], dur, 1.0, 1300.0), bar_b * BEAT, 0.34, 0.25)
    bar_i += 1
    bar_b += 4.0
add(saw_pad([370.0, 440.0, 554.37, 659.25], DUR - LIFT, 1.0, 1800.0), LIFT, 0.30, 0.0)


def sidechain(t):
    g = 1.0
    for kt in kick_times:
        d = t - kt
        if 0 <= d < 0.45:
            g = min(g, 1.0 - 0.72 * math.exp(-d / 0.085))
    return g


def add_ducked(buf, t0, gain=1.0, pan=0.0):
    i0 = int(round(t0 * SR))
    gl = gain * math.cos((pan + 1) * math.pi / 4)
    gr = gain * math.sin((pan + 1) * math.pi / 4)
    for i in range(len(buf)):
        k = i0 + i
        if 0 <= k < N:
            sc = sidechain(k / SR)
            L[k] += buf[i] * gl * sc
            R[k] += buf[i] * gr * sc


bar_b = 5.0
bar_i = 0
while bar_b < 22.0:
    root = ROOT[bar_i % 4]
    ch = CHORDS[bar_i % 4]
    for qi in range(4):
        add_ducked(sub(root, BEAT * 0.94, 0.80), (bar_b + qi) * BEAT, 0.95, 0.0)
    pat = [0, 1, 2, 1, 0, 2, 1, 2]
    for si in range(8):
        f = ch[pat[si]]
        t = (bar_b + si * 0.5) * BEAT
        pan = -0.45 if si % 2 == 0 else 0.45
        add_ducked(pluck(f * 2.0, 0.22, 0.32), t, 0.72, pan)
        if si % 4 == 3:
            add_ducked(pluck(f * 3.0, 0.20, 0.2), t + BEAT * 0.25, 0.55, -pan)
    bar_i += 1
    bar_b += 4.0

# lifted tail (10.56..14.6): sub F#1 pulses + high F#m arp
tail_t = LIFT
while tail_t < FADE_T0 - 0.1:
    add_ducked(sub(F1, BEAT * 0.9, 0.8), tail_t, 0.9, 0.0)
    tail_t += BEAT
for si in range(10):
    t = LIFT + si * 0.5 * BEAT
    f = [370.0, 440.0, 554.37, 440.0][si % 4]
    add_ducked(pluck(f, 0.22, 0.3), t, 0.66, -0.4 if si % 2 == 0 else 0.4)
# soft impact hit exactly on the drop
add(kick(1.0), DROP, 1.0, 0.0)
add(clap(0.7), DROP, 0.45, 0.0)

# --- master: gentle saturation, fade-in, cosine fade-out 14.6 -> 15.0, peak -1 dBFS
ri = int(FADE_T0 * SR)
fade = N - ri
peak = 0.0
for i in range(N):
    g = 1.0
    if i < 96:
        g = i / 96.0
    if i >= ri:
        p = (i - ri) / fade
        g *= 0.5 * (1 + math.cos(math.pi * p))
    l = math.tanh(L[i] * 0.92) * 0.92 * g
    r = math.tanh(R[i] * 0.92) * 0.92 * g
    L[i], R[i] = l, r
    peak = max(peak, abs(l), abs(r))
gain = 10 ** (-1.0 / 20) / peak if peak > 0 else 1.0

out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "music.wav")
pcm = array.array('h', [0]) * (2 * N)
for i in range(N):
    pcm[2 * i] = int(max(-1.0, min(1.0, L[i] * gain)) * 32767)
    pcm[2 * i + 1] = int(max(-1.0, min(1.0, R[i] * gain)) * 32767)
with wave.open(out_path, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote %s  %.3f s  peak-normalised to -1.0 dBFS (pre-gain %.2f)" % (out_path, N / SR, gain))
print("tempo %.1f BPM  beat %.4f s  drop %.4f s  lift %.4f s  lock %.4f s  fade-out %.2f s" % (BPM, BEAT, DROP, LIFT, LOCK, FADE_T0))
