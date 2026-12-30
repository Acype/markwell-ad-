#!/usr/bin/env python3
"""master.py (v3) - mix music.wav + 3 dry SFX and master to -14 LUFS / -1 dBTP, 15.0 s.

Fade-out 14.6 -> 15.0. Outputs master.wav, then encodes master.mp3 (libmp3lame 128k, 48 kHz stereo).
Run from ad-video-v3/film: python3 audio/master.py
"""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DUR, LUFS, TP, FADE_T0 = 15.0, -14.3, -1.0, 14.6


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit("ffmpeg failed:\n" + r.stderr[-1200:])
    return r


def graph():
    ev = json.load(open(os.path.join(HERE, "events.json")))
    steps = [
        "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:%.3f,asetpts=PTS-STARTPTS,"
        "afade=t=out:st=%.3f:d=%.3f[m]" % (DUR, FADE_T0, DUR - FADE_T0)
    ]
    labels = ["[m]"]
    for i, e in enumerate(ev):
        sfx = e["sfx"] if os.path.isabs(e["sfx"]) else os.path.join(HERE, e["sfx"])
        steps.append("[%d:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=%.2fdB,adelay=%d:all=1[s%d]"
                     % (i + 1, float(e.get("gain", 0)), round(float(e["t"]) * 1000), i))
        labels.append("[s%d]" % i)
    steps.append("%samix=inputs=%d:normalize=0:duration=first,atrim=0:%.3f[o]" % ("".join(labels), len(labels), DUR))
    return ev, ";".join(steps)


def main():
    music = os.path.join(HERE, "music.wav")
    for f in [music] + [os.path.join(HERE, e["sfx"]) for e in json.load(open(os.path.join(HERE, "events.json")))]:
        if not os.path.isfile(f):
            sys.exit("missing %s (run make_music.py / make_sfx.py first)" % f)
    ev, g = graph()
    ins = ["-i", music]
    for e in ev:
        ins += ["-i", os.path.join(HERE, e["sfx"])]
    premix = os.path.join(HERE, "premix.wav")
    run(["ffmpeg", "-y", "-hide_banner", "-i"] + ins[1:] + ["-filter_complex", g, "-map", "[o]", "-ar", "48000", "-c:a", "pcm_s16le", premix])
    r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", premix, "-af",
             "loudnorm=I=%.1f:TP=%.1f:LRA=11:print_format=json" % (LUFS, TP), "-f", "null", "-"])
    j = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))
    out = os.path.join(HERE, "master.wav")
    af = ("loudnorm=I=%.1f:TP=%.1f:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true:print_format=json"
          % (LUFS, TP, j["input_i"], j["input_tp"], j["input_lra"], j["input_thresh"], j["target_offset"]))
    run(["ffmpeg", "-y", "-hide_banner", "-i", premix, "-af", af, "-ar", "48000", "-c:a", "pcm_s16le", out])
    os.remove(premix)
    m = run(["ffmpeg", "-hide_banner", "-nostats", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    s = m[m.rfind("Summary:"):] if "Summary:" in m else m
    print("master.wav  integrated %s LUFS  true-peak %s dBFS  (%d sfx on 48000 Hz stereo, %.1f s)"
          % (re.search(r"I:\s+(-?[\d.]+)", s).group(1), re.search(r"Peak:\s+(-?[\d.]+)", s).group(1), len(ev), DUR))
    mp3 = os.path.join(HERE, "master.mp3")
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", out, "-c:a", "libmp3lame", "-b:a", "128k", "-ar", "48000", "-ac", "2", "-id3v2_version", "3", mp3])
    print("master.mp3  %d bytes" % os.path.getsize(mp3))


if __name__ == "__main__":
    main()
