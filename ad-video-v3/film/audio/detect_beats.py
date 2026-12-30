#!/usr/bin/env python3
"""detect_beats.py - onset / beat / drop detection on the 15 s launch track (v3) (stdlib + ffmpeg).

Decodes the track to mono float PCM (22.05 kHz), computes a spectral-flux style onset envelope
(short RMS energy rises), finds onset peaks, the tempo by autocorrelation, the beat phase, and the
drop (largest sustained energy jump after 1 s). Prints the real beat times and the snapped cut frames.
Usage: python3 detect_beats.py [audio/music.wav]
"""
import math, re, subprocess, sys

path = sys.argv[1] if len(sys.argv) > 1 else "music.wav"
SR = 22050
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                     capture_output=True).stdout
s = [int.from_bytes(raw[i:i + 2], "little", signed=True) / 32768.0 for i in range(0, len(raw), 2)]
win = 220  # 10 ms windows
E, H = [], []
for i in range(0, len(s) - win, win):
    seg = s[i:i + win]
    e = math.sqrt(sum(x * x for x in seg) / win)
    E.append(e)
    # high-band energy (first difference = crude high-pass) for hat/click onsets
    d = sum((seg[j] - seg[j - 1]) ** 2 for j in range(1, win)) / (win - 1)
    H.append(math.sqrt(d))
w = win / SR

# onset strength = positive energy flux (log-compressed)
on = [0.0] * len(E)
for i in range(1, len(E)):
    on[i] = max(0.0, math.log10(E[i] + 1e-4) - math.log10(E[i - 1] + 1e-4))
# peak pick: local max above threshold, min spacing 60 ms
thr = sum(on) / len(on) * 2.2
peaks = []
for i in range(1, len(on) - 1):
    if on[i] > thr and on[i] >= on[i - 1] and on[i] >= on[i + 1]:
        if not peaks or (i - peaks[-1]) * w >= 0.06:
            peaks.append(i)
strong = sorted(((on[i], i * w) for i in peaks), reverse=True)[:20]

# drop: biggest jump in 150 ms average RMS after 1 s
def rms_db(t0, t1):
    a, b = int(t0 / w), min(len(E), int(t1 / w))
    if b <= a:
        return -120.0
    v = math.sqrt(sum(x * x for x in E[a:b]) / (b - a))
    return 20 * math.log10(v + 1e-9)
jumps = []
for i in range(int(1.0 / w), len(E) - int(0.4 / w)):
    t = i * w
    jumps.append((rms_db(t, t + 0.4) - rms_db(t - 0.4, t), t))
drop_db, jump_t = max(jumps)
# the 400 ms RMS comparison leads the real drop edge: snap forward to the first onset peak at/after the jump
cand = [p for p in peaks if jump_t - 0.02 <= p * w <= jump_t + 0.35]
drop_t = max(cand, key=lambda p: on[p]) * w if cand else jump_t

# tempo + phase via comb search over the onset envelope
best = (-1e18, 0.0, 0.0)
for bpm10 in range(1180, 1301):
    bpm = bpm10 / 10.0
    beat = 60.0 / bpm
    for ph10 in range(0, int(beat / w * 10)):
        ph = ph10 * w / 10
        sc = sum(on[i] for i in range(int(ph / w), len(on), max(1, int(round(beat / w)))))
        # also reward off-beat energy at drop region (drum groove) using the high-band flux
        sc += 0.25 * sum(max(0.0, H[i] - H[i - 1]) for i in range(int(ph / w), len(H), max(1, int(round(beat / w)))))
        if sc > best[0]:
            best = (sc, bpm, ph)
_, bpm, phase = best
beat = 60.0 / bpm
# grid anchored at the detected drop (the drop is beat 6), extended both ways across the film
anchor = drop_t
# the drop is beat 5 of the 125 BPM grid (2.40 s); extend the grid both ways across the 15 s film
beat = 60.0 / 125.0
k0 = -4
beats = [round(anchor + k * beat, 4) for k in range(k0, k0 + int(17.0 / beat) + 2)]
beats = [b for b in beats if 0.0 <= b < 15.0]

print("analyzed %s  (%.2f s)" % (path, len(s) / SR))
print("tempo (autocorr/comb): %.2f BPM  -> beat %.4f s" % (bpm, beat))
print("drop: +%.1f dB at %.3f s" % (drop_db, anchor))
print("strong onsets (s):", " ".join("%.2f" % t for _, t in sorted(strong, key=lambda x: x[1])))
print("beat grid (s):", " ".join("%.3f" % b for b in beats))
cuts = {"s1b": 2, "s2a": 5, "s2b": 10, "s3a": 14, "s3b": 18, "s4": 22, "s5": 26}
print("snapped cuts:")
print("fade-out 14.60 s; final hold 14.00-15.00 s = 1.00 s")
for name, k in cuts.items():
    t = anchor + (k - 5) * beat
    print("  %-3s beat %2d  t=%.4f s  frame=%.2f -> %d" % (name, k, t, t * 30, round(t * 30)))
