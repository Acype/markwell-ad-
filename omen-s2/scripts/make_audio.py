#!/usr/bin/env python3
"""OmenSMP Season 2 - "The Runic Rift" procedural audio engine.

Synthesizes public/audio/omensmp-s2.wav:
  20.00 s, 48 kHz, stereo, frame-locked to the 60 fps / 1200 frame timeline.

Timeline:
  0.0 - 8.7  : low End-Portal sub drone + eerie shimmer, dark phonk build-up,
               sub thuds + glitch clicks at 3.0 / 4.0 / 5.0 s, riser 6.0 -> 8.7
  8.7 - 9.0  : EXACT digital silence (0.30 s, hard mute)
  9.0        : massive sub drop + Wither metallic rumble + sword unsheathe
  9.0 - 17.0 : heavy driving epic drop
  17.0 - 20.0: crystalline Amethyst chime over warm sub tail, fading to silence

Pure standard-library Python (no numpy dependency).
"""
import math
import os
import struct
import sys
import wave

SR = 48000
DUR = 20.0
N = int(SR * DUR)
TAU = 2.0 * math.pi

# Final master trim (iterated against ffmpeg ebur128 to land near -14 LUFS).
MASTER_GAIN_DB = -0.7

# Deterministic PRNG (seeded, zero external state).
_seed = 0x0B0E5A2
def rnd():
    global _seed
    _seed = (_seed * 1664525 + 1013904223) & 0xFFFFFFFF
    return (_seed / 0xFFFFFFFF) * 2.0 - 1.0

def db(x):
    return 10.0 ** (x / 20.0)

def clamp(x):
    return -1.0 if x < -1.0 else (1.0 if x > 1.0 else x)

L = [0.0] * N
R = [0.0] * N

def mix(i, v, pan=0.0):
    if 0 <= i < N:
        gl = math.sqrt(0.5 * (1.0 - pan)) if pan > 0 else 1.0
        gr = math.sqrt(0.5 * (1.0 + pan)) if pan < 0 else 1.0
        if pan == 0.0:
            gl = gr = 1.0
        L[i] += v * gl
        R[i] += v * gr

# --------------------------------------------------------------------------
# 1) ACT 1: 0.0 - 8.7 s  (drone, phonk build, thuds, riser)
# --------------------------------------------------------------------------
A1_END = int(8.7 * SR)

# Low End-Portal-style sub drone (55 Hz + detuned layers) with slow swell.
for i in range(A1_END):
    t = i / SR
    # slow swells, stronger toward the tension riser
    swell = 0.35 + 0.35 * (0.5 - 0.5 * math.cos(TAU * 0.11 * t))
    if t > 6.0:
        swell += 0.25 * ((t - 6.0) / 2.7)
    sub = (
        0.62 * math.sin(TAU * 55.0 * t)
        + 0.30 * math.sin(TAU * 55.6 * t + 0.7)
        + 0.22 * math.sin(TAU * 110.35 * t + 1.3)
        + 0.10 * math.sin(TAU * 27.5 * t)
    )
    # eerie detuned shimmer (high, quiet, beating partials)
    shim = (
        0.028 * math.sin(TAU * 554.37 * t + 0.3 * math.sin(TAU * 0.7 * t))
        + 0.022 * math.sin(TAU * 830.61 * t + 0.4 * math.sin(TAU * 0.53 * t))
        + 0.016 * math.sin(TAU * 1108.73 * t + 0.5 * math.sin(TAU * 0.41 * t))
    ) * (0.55 + 0.45 * math.sin(TAU * 0.09 * t + 1.0))
    v = swell * (sub * 0.42 + shim * (0.5 + 0.9 * (t / 8.7)))
    mix(i, v)

# Dark phonk pulse: muffled kick on every beat from 1.2 s, 8th-note bass, hats.
beat = 0.5  # 120 BPM grid
t = 1.0
while t < 8.7:
    start = int(t * SR)
    dur = 0.26
    n = int(dur * SR)
    for k in range(n):
        i = start + k
        if i >= A1_END:
            break
        tt = k / SR
        # pitch-dropping muffled thump
        f = 92.0 * math.exp(-tt * 9.0) + 42.0
        env = math.exp(-tt * 13.0)
        v = 0.62 * math.sin(TAU * f * tt) * env
        mix(i, v)
    t += beat

# 8th-note phonk bass riff (enters at 2.0 s), minor, saturated-ish
bass_notes = [55.0, 55.0, 65.41, 55.0, 49.0, 49.0, 55.0, 41.2]
step = 0.25
t = 2.0
idx = 0
while t < 8.6:
    f0 = bass_notes[idx % len(bass_notes)]
    start = int(t * SR)
    n = int(0.23 * SR)
    amp = 0.30 * (0.55 + 0.45 * min(1.0, (t - 2.0) / 4.0))
    for k in range(n):
        i = start + k
        if i >= A1_END:
            break
        tt = k / SR
        env = min(1.0, tt / 0.008) * math.exp(-tt * 8.5)
        # hollow saw-ish tone: fundamental + odd/even partials
        phase = TAU * f0 * tt
        s = (
            math.sin(phase)
            + 0.42 * math.sin(2.0 * phase + 0.3)
            + 0.30 * math.sin(3.0 * phase + 0.6)
            + 0.16 * math.sin(4.0 * phase)
        )
        mix(i, amp * s * env * 0.5)
    t += step
    idx += 1

# Hats / ticks (16th grid from 1.0 s) - quiet high noise ticks.
t = 1.0
k16 = 0
while t < 8.68:
    start = int(t * SR)
    n = int(0.035 * SR)
    amp = 0.055 if k16 % 4 != 2 else 0.10
    for k in range(n):
        i = start + k
        if i >= A1_END:
            break
        tt = k / SR
        env = math.exp(-tt * 90.0)
        nz = rnd()
        # crude high-pass: differentiate noise
        v = nz * env * amp
        pan = 0.25 if (k16 % 2) else -0.25
        mix(i, v, pan)
    t += 0.125
    k16 += 1

# Three heavy sub-bass thuds + glitch clicks at exact 3.0, 4.0, 5.0 s
def glitch_click(start_i, amp=0.32):
    n = int(0.045 * SR)
    for k in range(n):
        i = start_i + k
        if 0 <= i < N:
            tt = k / SR
            v = rnd() * amp * (1.0 if k < n // 3 else 0.35) * math.exp(-tt * 55.0)
            mix(i, v, 0.0 if k % 2 else 0.15)

for idx_t, t0 in enumerate((3.0, 4.0, 5.0)):
    start = int(t0 * SR)
    dur = 0.45
    n = int(dur * SR)
    strength = 1.0 + 0.18 * idx_t
    for k in range(n):
        i = start + k
        tt = k / SR
        f = 34.0 + 80.0 * math.exp(-tt * 16.0)
        env = math.exp(-tt * 6.8)
        v = 0.85 * strength * math.sin(TAU * f * tt) * env
        # second sub harmonic for punch
        v += 0.20 * strength * math.sin(TAU * 2.0 * f * tt) * math.exp(-tt * 11.0)
        mix(i, v)
    glitch_click(start - int(0.0 * SR), 0.30 + 0.05 * idx_t)
    glitch_click(start + int(0.06 * SR), 0.16)

# Escalating tension riser 6.0 -> 8.7 s (noise sweep + rising tone + snare-ish roll)
start = int(6.0 * SR)
end = A1_END
n = end - start
phase = 0.0
lp = 0.0
for k in range(n):
    i = start + k
    tt = k / SR
    x = tt / (n / SR)  # 0..1
    # rising sine sweep 180 -> 1900 Hz
    f = 180.0 * (10.5 ** x)
    phase += TAU * f / SR
    tone = math.sin(phase) * 0.22 * (0.15 + 0.85 * x * x)
    # high-passed noise riser, opening up toward the end
    nz = rnd()
    lp += 0.08 * (nz - lp)
    hp = nz - lp
    noise = hp * 0.22 * (0.12 + 0.88 * (x ** 2.2))
    trem = 0.75 + 0.25 * math.sin(TAU * (8.0 + 26.0 * x) * tt)
    v = (tone + noise) * trem
    mix(i, v, 0.18 * math.sin(TAU * 0.7 * tt))

# Snare-ish accelerating roll in the last 1.4 s of the riser (6.0-8.7)
t = 6.9
roll = 0.0
while t < 8.69:
    start_i = int(t * SR)
    n = int(0.07 * SR)
    amp = 0.16 + 0.30 * ((t - 6.9) / 1.8)
    for k in range(n):
        i = start_i + k
        if i >= A1_END:
            break
        tt = k / SR
        env = min(1.0, tt / 0.002) * math.exp(-tt * 42.0)
        v = (rnd() * 0.75 + 0.25 * math.sin(TAU * 190.0 * tt)) * amp * env
        mix(i, v, 0.0)
    roll += 1
    step = 0.25 * (0.96 ** roll)
    t += max(0.035, step)

# --------------------------------------------------------------------------
# 2) EXACT SILENCE 8.7 - 9.0 s: overwrite to absolute zero
# --------------------------------------------------------------------------
SIL_START = int(8.7 * SR)
SIL_END = int(9.0 * SR)
for i in range(SIL_START, SIL_END):
    L[i] = 0.0
    R[i] = 0.0

# --------------------------------------------------------------------------
# 3) ACT 2: 9.0 - 17.0 s (drop: sub drop, Wither rumble, sword, epic groove)
# --------------------------------------------------------------------------
DROP = int(9.0 * SR)
DROP_END = int(17.0 * SR)

# Massive sub-bass drop (pitch 190 -> 32 Hz, long decay)
n = int(2.2 * SR)
for k in range(n):
    i = DROP + k
    if i >= DROP_END:
        break
    tt = k / SR
    f = 32.0 + 160.0 * math.exp(-tt * 7.5)
    env = math.exp(-tt * 2.1) * min(1.0, tt / 0.004)
    v = 0.95 * math.sin(TAU * f * tt) * env
    v += 0.30 * math.sin(TAU * 2.0 * f * tt) * math.exp(-tt * 3.4)
    mix(i, v)

# Wither-spawn low metallic rumble (inharmonic growl, 1.4 s decay)
n = int(1.8 * SR)
for k in range(n):
    i = DROP + k
    if i >= DROP_END:
        break
    tt = k / SR
    env = min(1.0, tt / 0.02) * math.exp(-tt * 2.6)
    am = 0.6 + 0.4 * math.sin(TAU * 23.0 * tt)
    v = (
        0.30 * math.sin(TAU * 61.0 * tt + 0.8 * math.sin(TAU * 17.0 * tt))
        + 0.22 * math.sin(TAU * 87.0 * tt + 0.6 * math.sin(TAU * 29.0 * tt))
        + 0.16 * math.sin(TAU * 119.0 * tt)
        + 0.10 * (rnd() * 0.4) * math.sin(TAU * 43.0 * tt)
    ) * env * am
    mix(i, v)

# Sharp sword unsheathe transient at 9.0 (metallic ring + airy slash)
n = int(0.62 * SR)
prev = 0.0
for k in range(n):
    i = DROP + k
    if i >= DROP_END:
        break
    tt = k / SR
    # noise slash, sweeping brightness up then down
    nz = rnd()
    hp = nz - prev
    prev = nz
    slash_env = min(1.0, tt / 0.012) * math.exp(-tt * 7.5)
    slash = hp * 0.26 * slash_env * (0.5 + 0.5 * math.sin(TAU * 34.0 * tt))
    ring = (
        0.16 * math.sin(TAU * 3150.0 * tt) * math.exp(-tt * 9.0)
        + 0.12 * math.sin(TAU * 4720.0 * tt + 0.4) * math.exp(-tt * 11.0)
        + 0.08 * math.sin(TAU * 6930.0 * tt) * math.exp(-tt * 15.0)
    )
    mix(i, slash + ring, 0.2 * math.sin(TAU * 3.0 * tt))

# Epic drop groove 9.0 - 17.0 s, 120 BPM
# Chord progression (4 bars of 2 s): Am -> F -> C -> G (epic lift)
bars = [
    (110.0, 130.81, 164.81),   # Am
    (87.31, 110.0, 130.81),    # F
    (130.81, 164.81, 196.0),   # C
    (98.0, 123.47, 146.83),    # G
]
# Pad: wide detuned saw-ish chords, 4 bars, sidechained
for bar_i, (f1, f2, f3) in enumerate(bars):
    start = DROP + int(bar_i * 2.0 * SR)
    n = int(2.0 * SR)
    for k in range(n):
        i = start + k
        if i >= DROP_END:
            break
        tt = k / SR
        gt = (i - DROP) / SR
        # sidechain duck on each beat
        duck = 0.45 + 0.55 * (0.5 - 0.5 * math.cos(TAU * 2.0 * tt))
        env = min(1.0, tt / 0.05) * min(1.0, (2.0 - tt) / 0.05)
        s = 0.0
        for f in (f1, f2, f3):
            ph = TAU * f * tt
            for det, dp in ((-0.35, 0.0), (0.0, 0.5), (0.42, -0.4)):
                p = ph * (1.0 + det * 0.01) + dp
                s += math.sin(p) + 0.35 * math.sin(2.0 * p) + 0.22 * math.sin(3.0 * p)
        v = 0.085 * s * env * duck * (0.75 + 0.25 * min(1.0, gt / 4.0))
        mix(i, v, 0.25 * math.sin(TAU * 0.13 * gt))

# Kicks every beat (9.0-17.0), heavier in second half
t = 9.0
beat_i = 0
while t < 16.99:
    start = int(t * SR)
    n = int(0.34 * SR)
    amp = 0.78 + 0.14 * min(1.0, (t - 9.0) / 7.0)
    for k in range(n):
        i = start + k
        if i >= DROP_END:
            break
        tt = k / SR
        f = 46.0 + 150.0 * math.exp(-tt * 26.0)
        env = math.exp(-tt * 9.5) * min(1.0, tt / 0.002)
        v = amp * math.sin(TAU * f * tt) * env
        v += 0.18 * amp * math.sin(TAU * 2.0 * f * tt) * math.exp(-tt * 17.0)
        mix(i, v)
        # click on every other beat
        if beat_i % 2 == 1 and k < 60:
            mix(i, rnd() * 0.10 * math.exp(-tt * 120.0))
    t += 0.5
    beat_i += 1

# Snare / clap on 2 and 4 (every 1.0 s starting 9.5 -> 16.5)
t = 9.5
while t < 16.9:
    start = int(t * SR)
    n = int(0.19 * SR)
    for k in range(n):
        i = start + k
        if i >= DROP_END:
            break
        tt = k / SR
        env = min(1.0, tt / 0.002) * math.exp(-tt * 20.0)
        nz = rnd() * 0.55
        body = 0.35 * math.sin(TAU * 188.0 * tt + 0.4 * math.sin(TAU * 47.0 * tt))
        mix(i, (nz + body) * 0.34 * env, 0.0)
    t += 1.0

# Driving 8th-note bass (root follows bars)
t = 9.0
step = 0.25
idx = 0
roots = [55.0, 43.65, 65.41, 49.0]
while t < 16.98:
    bar_idx = min(3, int((t - 9.0) / 2.0))
    f0 = roots[bar_idx] * (2.0 if idx % 2 == 1 else 1.0)
    start = int(t * SR)
    n = int(0.22 * SR)
    for k in range(n):
        i = start + k
        if i >= DROP_END:
            break
        tt = k / SR
        env = min(1.0, tt / 0.006) * math.exp(-tt * 9.0)
        ph = TAU * f0 * tt
        s = math.sin(ph) + 0.5 * math.sin(2.0 * ph + 0.2) + 0.3 * math.sin(3.0 * ph + 0.4)
        mix(i, 0.24 * s * env)
    t += step
    idx += 1

# Heroic lead arpeggio (16th grid from bar 2, 11.0 s -> 17.0)
arp_bars = [
    [440.0, 523.25, 659.25, 523.25, 783.99, 659.25, 523.25, 392.0],
    [349.23, 440.0, 523.25, 440.0, 698.46, 523.25, 440.0, 349.23],
    [523.25, 659.25, 783.99, 659.25, 1046.5, 783.99, 659.25, 523.25],
    [392.0, 493.88, 587.33, 493.88, 783.99, 587.33, 493.88, 392.0],
]
t = 11.0
ai = 0
while t < 16.98:
    bar_idx = min(3, int((t - 9.0) / 2.0))
    seq = arp_bars[bar_idx]
    f0 = seq[ai % len(seq)]
    start = int(t * SR)
    n = int(0.28 * SR)
    amp = 0.17 * (0.55 + 0.45 * min(1.0, (t - 11.0) / 3.0))
    for k in range(n):
        i = start + k
        if i >= DROP_END:
            break
        tt = k / SR
        env = min(1.0, tt / 0.005) * math.exp(-tt * 10.0)
        ph = TAU * f0 * tt
        s = math.sin(ph) + 0.30 * math.sin(2.0 * ph) + 0.16 * math.sin(3.0 * ph + 0.7)
        mix(i, amp * s * env, 0.22 * math.sin(TAU * 0.9 * t))
    t += 0.125
    ai += 1

# Crash/impact cymbal at 9.0 and 13.0, plus reverse-ish uplift 15.0-17.0
for tc, amp in ((9.0, 0.22), (13.0, 0.16)):
    start = int(tc * SR)
    n = int(1.3 * SR)
    prev = 0.0
    for k in range(n):
        i = start + k
        if i >= DROP_END:
            break
        tt = k / SR
        nz = rnd()
        hp = nz - prev
        prev = nz
        env = min(1.0, tt / 0.004) * math.exp(-tt * 3.2)
        mix(i, hp * amp * env, 0.15 if k % 2 else -0.15)

# Tension uplift 15.5-17.0 (rising noise + pitch sweep into the chime)
start = int(15.5 * SR)
n = DROP_END - start
ph = 0.0
lp = 0.0
for k in range(n):
    i = start + k
    tt = k / SR
    x = tt / (n / SR)
    f = 300.0 * (4.0 ** x)
    ph += TAU * f / SR
    tone = math.sin(ph) * 0.13 * x * x
    nz = rnd()
    lp += 0.12 * (nz - lp)
    noise = (nz - lp) * 0.13 * x * x
    mix(i, (tone + noise) * (0.7 + 0.3 * math.sin(TAU * (7.0 + 18.0 * x) * tt)))

# --------------------------------------------------------------------------
# 4) ACT 3 END CARD: 17.0 - 20.0 s (Amethyst chime chord + warm sub tail)
# --------------------------------------------------------------------------
CHIME = int(17.0 * SR)
# Crystalline additive bell partials (inharmonic, long shimmer)
# Chord: A3 + E4 + A4 + C#5 + E5 + G#5 (lush Amaj9 crystal colour)
chime_notes = [
    (220.00, 0.22),
    (329.63, 0.18),
    (440.00, 0.20),
    (554.37, 0.17),
    (659.25, 0.22),
    (830.61, 0.13),
    (1318.51, 0.11),
    (1661.22, 0.08),
    (1975.53, 0.06),
]
n = N - CHIME
for k in range(n):
    i = CHIME + k
    tt = k / SR
    # global fade to exact silence at 20.0 s
    fade = min(1.0, tt / 0.006)
    tail_fade = 1.0
    if tt > 2.55:
        tail_fade = max(0.0, (3.0 - tt) / 0.45)
    s_l = 0.0
    s_r = 0.0
    for j, (f, amp) in enumerate(chime_notes):
        # bell partial structure
        env = math.exp(-tt * (2.3 + 0.35 * j))
        p = TAU * f * tt + j * 0.6
        v = amp * env * (
            math.sin(p)
            + 0.35 * math.sin(2.76 * p) * math.exp(-tt * 2.0)
            + 0.22 * math.sin(5.40 * p) * math.exp(-tt * 3.5)
            + 0.12 * math.sin(8.93 * p) * math.exp(-tt * 5.0)
        )
        # gentle stereo spread / chorus per note
        det = 1.0 + 0.0015 * math.sin(TAU * (0.4 + 0.07 * j) * tt)
        s_l += v * det * (1.0 - 0.18 * ((j % 3) - 1))
        s_r += v / det * (1.0 - 0.18 * (((j + 1) % 3) - 1))
    # sparkle transient at the chime hit (17.0 s)
    spark = 0.0
    if tt < 0.5:
        spark = (rnd() * 0.06 + 0.10 * math.sin(TAU * 2637.0 * tt)) * math.exp(-tt * 22.0)
    # warm sub tail (A1 55 Hz + E2 82.4) decaying across the end card
    sub_env = min(1.0, tt / 0.02) * math.exp(-tt * 1.15) * 0.34
    sub = sub_env * (math.sin(TAU * 55.0 * tt) + 0.35 * math.sin(TAU * 82.41 * tt + 0.5))
    v_l = (s_l * 0.42 + sub + spark) * fade * tail_fade
    v_r = (s_r * 0.42 + sub + spark * 0.7) * fade * tail_fade
    L[i] += v_l
    R[i] += v_r

# --------------------------------------------------------------------------
# 5) MASTER: high-pass DC blocker, peak normalize to -1 dBFS, gain trim
# --------------------------------------------------------------------------
# Remove DC / sub-audible offset
def dc_block(ch):
    prev_x = 0.0
    prev_y = 0.0
    for i in range(N):
        x = ch[i]
        y = x - prev_x + 0.9975 * prev_y
        prev_x = x
        prev_y = y
        ch[i] = y

dc_block(L)
dc_block(R)

# Enforce exact digital zeros in the 0.30 s blackout after processing.
for i in range(SIL_START, SIL_END):
    L[i] = 0.0
    R[i] = 0.0

# Final fade at the very end to guarantee zero at 20.0 s
for i in range(N - 480, N):
    g = (N - 1 - i) / 480.0
    L[i] *= g
    R[i] *= g

# Soft limiter (tanh) then peak normalize to -1 dBFS
peak = 0.0
for i in range(N):
    L[i] = math.tanh(L[i] * 1.15)
    R[i] = math.tanh(R[i] * 1.15)
    a = abs(L[i])
    b = abs(R[i])
    if a > peak:
        peak = a
    if b > peak:
        peak = b
target_peak = db(-1.0)
g = target_peak / peak if peak > 0 else 1.0
g *= db(MASTER_GAIN_DB)
for i in range(N):
    L[i] = clamp(L[i] * g)
    R[i] = clamp(R[i] * g)
for i in range(SIL_START, SIL_END):
    L[i] = 0.0
    R[i] = 0.0

# --------------------------------------------------------------------------
# 6) WRITE 16-bit stereo WAV
# --------------------------------------------------------------------------
out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "audio", "omensmp-s2.wav")
out_path = os.path.normpath(out_path)
os.makedirs(os.path.dirname(out_path), exist_ok=True)
data = bytearray()
for i in range(N):
    l = int(round(L[i] * 32767.0))
    r = int(round(R[i] * 32767.0))
    l = -32768 if l < -32768 else (32767 if l > 32767 else l)
    r = -32768 if r < -32768 else (32767 if r > 32767 else r)
    data += struct.pack("<hh", l, r)

with wave.open(out_path, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(bytes(data))

# Report
dur = N / SR
rms = math.sqrt(sum((L[i] * L[i] + R[i] * R[i]) * 0.5 for i in range(0, N, 7)) / (N / 7.0))
peak_db = 20.0 * math.log10(max(1e-9, max(max(abs(x) for x in L), max(abs(x) for x in R))))
print(f"wrote {out_path}")
print(f"duration={dur:.3f}s rate={SR} channels=2 frames={N} peak={peak_db:.2f} dBFS rms={20.0*math.log10(max(1e-9,rms)):.2f} dBFS")
# Silence sanity
sil_peak = max(max(abs(L[i]), abs(R[i])) for i in range(SIL_START, SIL_END))
print(f"blackout_peak={sil_peak:.6f}")
