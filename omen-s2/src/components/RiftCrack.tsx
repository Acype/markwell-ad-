import React from "react";
import { W, H, C, rng } from "../theme";

/**
 * Jagged glowing magenta/purple rift crack tearing diagonally across center.
 * Points are generated deterministically and recomputed per `flicker`.
 */
export const RiftCrack: React.FC<{
  progress: number; // 0..1 tear length
  frame: number;
  glow?: number;
  seed?: number;
  thickness?: number;
}> = ({ progress, frame, glow = 1, seed = 7, thickness = 1 }) => {
  if (progress <= 0) return null;
  const r = rng(seed);
  const pts: Array<[number, number]> = [];
  const n = 13;
  // diagonal from bottom-left to top-right
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const baseX = 120 + t * (W - 240);
    const baseY = H - 90 - t * (H - 180);
    const jag = (r() - 0.5) * 92;
    const off = (r() - 0.5) * 46;
    pts.push([baseX + jag * 0.6 + off, baseY + jag]);
  }
  const visible = Math.max(2, Math.ceil(progress * (pts.length - 1)) + 1);
  const shown = pts.slice(0, visible);
  const d = shown.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  // branch cracks
  const branches: string[] = [];
  for (let b = 0; b < 4; b++) {
    const idx = Math.min(shown.length - 1, 2 + b * 2);
    if (idx >= shown.length - 1 || idx <= 0) continue;
    const [bx, by] = shown[idx];
    const ang = (b % 2 === 0 ? 1 : -1) * (0.55 + r() * 0.6) + Math.PI / 2;
    const len = (40 + r() * 70) * progress;
    const ex = bx + Math.cos(ang) * len;
    const ey = by + Math.sin(ang) * len;
    branches.push(`M ${bx.toFixed(1)} ${by.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`);
  }
  const flick = 0.82 + 0.18 * Math.sin(frame * 2.7 + seed);
  const pulse = 0.75 + 0.25 * Math.sin(frame * 1.3);
  const sw = thickness * (10 + 14 * pulse);

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "screen" }}
    >
      <defs>
        <filter id={`riftGlow-${seed}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={16 * glow} result="b1" />
          <feGaussianBlur stdDeviation={42 * glow} result="b2" />
          <feMerge>
            <feMergeNode in="b2" />
            <feMergeNode in="b1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id={`riftGrad-${seed}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor={C.rift} />
          <stop offset="45%" stopColor={C.magenta} />
          <stop offset="75%" stopColor="#F5D0FE" />
          <stop offset="100%" stopColor={C.magenta} />
        </linearGradient>
      </defs>
      <g filter={`url(#riftGlow-${seed})`} opacity={flick}>
        <path d={d} fill="none" stroke={C.rift} strokeWidth={sw * 1.8} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />
        <path d={d} fill="none" stroke={`url(#riftGrad-${seed})`} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} fill="none" stroke="#FFF0FF" strokeWidth={sw * 0.32} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} />
        {branches.map((bd, i) => (
          <path key={i} d={bd} fill="none" stroke={C.magenta} strokeWidth={sw * 0.36} strokeLinecap="round" opacity={0.8} />
        ))}
      </g>
    </svg>
  );
};
