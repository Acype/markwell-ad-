// OmenSMP Season 2 — design tokens and deterministic animation helpers.

export const C = {
  // Act 1 — Mystery / Corrupted
  void: "#090510",
  deepPurple: "#1E0B36",
  rift: "#7C3AED",
  magenta: "#E879F9",
  // Act 2 — Dawn / Reset
  gold: "#F59E0B",
  amber: "#FBBF24",
  white: "#FFFFFF",
  black: "#000000",
  crimson: "#B91C1C",
  obsidian: "#120A1E",
} as const;

export const W = 1920;
export const H = 1080;
export const FPS = 60;
export const TOTAL = 1200;

// Frame markers on the 60 fps / 1200 frame timeline
export const T = {
  rift: 10,
  s1Text: 42,
  s2a: 180,
  s2b: 240,
  s2c: 300,
  s3: 360,
  s3TextA: 375,
  s3TextB: 450,
  blackoutStart: 522,
  blackoutEnd: 540,
  drop: 540,
  heroText: 552,
  s5: 840,
  s5b: 930,
  cards: [845, 885, 925],
  s6: 1020,
} as const;

export type Ease = (t: number) => number;

export const outExpo: Ease = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const outCubic: Ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
export const inCubic: Ease = (t) => Math.pow(Math.min(1, Math.max(0, t)), 3);
export const inExpo: Ease = (t) => (t <= 0 ? 0 : Math.pow(2, 10 * (t - 1)));
export const linear: Ease = (t) => t;

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Eased progress between two frames. p is 0 before f0, 1 after f1. */
export const prog = (frame: number, f0: number, f1: number, ease: Ease = linear) => {
  if (f1 <= f0) return frame >= f1 ? 1 : 0;
  return ease(clamp01((frame - f0) / (f1 - f0)));
};

export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** Deterministic seeded PRNG (mulberry32). */
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const lerpStr = (a: number, b: number, p: number, unit = "px") => `${mix(a, b, p)}${unit}`;

// ---------------------------------------------------------------------------
// Slam / shake / chromatic-aberration helpers
// ---------------------------------------------------------------------------

/** 135% -> 100% in 5 frames (outExpo), optionally from a custom scale. */
export const slamScale = (f: number, start: number, from = 1.35, dur = 5) => {
  const p = prog(f, start, start + dur, outExpo);
  return mix(from, 1, p);
};

/** Decaying camera shake: ±10 px damped over 10 frames from `start`. */
export const shake = (f: number, start: number, amp = 10, dur = 10, seed = 1) => {
  const dt = f - start;
  if (dt < 0 || dt > dur) return { x: 0, y: 0 };
  const decay = Math.pow(1 - dt / dur, 1.6);
  const a = (seed % 7) * 1.7;
  return {
    x: Math.sin(dt * 2.9 + a) * amp * decay,
    y: Math.cos(dt * 3.7 + a * 1.3) * amp * decay,
  };
};

/** RGB split offset in px that spikes on a hit and decays in ~8 frames. */
export const splitAt = (f: number, start: number, amp = 10, dur = 8) => {
  const dt = f - start;
  if (dt < 0 || dt > dur) return 0;
  return amp * Math.pow(1 - dt / dur, 1.5);
};
