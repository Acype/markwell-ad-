import React from "react";
import { C, FPS, W, H, rng, mix, outExpo } from "../theme";

/** 2-frame horizontal glitch tear strips rendered over a shot on a cut. */
export const GlitchTear: React.FC<{
  frame: number;
  start: number;
  duration?: number;
  seed?: number;
  opacity?: number;
}> = ({ frame, start, duration = 2, seed = 1, opacity = 1 }) => {
  if (frame < start || frame >= start + duration) return null;
  const r = rng(seed + frame * 97);
  const strips = 9;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "screen", opacity }}>
      {/* RGB horizontal bands */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(90deg, rgba(255,0,90,0.18), rgba(0,220,255,0.14))`,
          transform: `translateX(${(r() - 0.5) * 28}px)`,
          mixBlendMode: "screen",
        }}
      />
      {Array.from({ length: strips }).map((_, i) => {
        const top = r() * 100;
        const h = 2 + r() * 9;
        const dx = (r() - 0.5) * 180;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${top}%`,
              height: `${h}%`,
              transform: `translateX(${dx}px)`,
              background:
                i % 3 === 0
                  ? "rgba(232,121,249,0.30)"
                  : i % 3 === 1
                    ? "rgba(0,229,255,0.22)"
                    : "rgba(255,255,255,0.16)",
              clipPath: `inset(0 ${r() * 22}% 0 ${r() * 18}%)`,
              mixBlendMode: "screen",
            }}
          />
        );
      })}
    </div>
  );
};

/** RGB chromatic-aberration image double layer (screen blend, offset). */
export const RGBImageSplit: React.FC<{
  offset: number;
  children: React.ReactNode;
}> = ({ offset, children }) => {
  if (offset <= 0.15) return <>{children}</>;
  return (
    <>
      {/* base image stays intact */}
      <div style={{ position: "absolute", inset: 0 }}>{children}</div>
      {/* red-channel ghost shifted left, cyan-channel ghost shifted right */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${-offset}px)`,
          filter: "sepia(1) saturate(9) hue-rotate(-55deg) brightness(1.05)",
          mixBlendMode: "screen",
          opacity: 0.38,
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${offset}px)`,
          filter: "sepia(1) saturate(9) hue-rotate(150deg) brightness(1.05)",
          mixBlendMode: "screen",
          opacity: 0.38,
        }}
      >
        {children}
      </div>
    </>
  );
};

/** Square pixel sparks spraying outward from a point (sharp Canvas squares). */
export const SquareSparks: React.FC<{
  frame: number;
  start: number;
  count?: number;
  cx?: number;
  cy?: number;
  seed?: number;
  life?: number;
  colors?: string[];
  spread?: number;
  size?: number;
  gravity?: number;
}> = ({
  frame,
  start,
  count = 54,
  cx = W / 2,
  cy = H / 2,
  seed = 11,
  life = 34,
  colors = [C.magenta, C.rift, "#F5D0FE", "#C084FC"],
  spread = 920,
  size = 12,
  gravity = 180,
}) => {
  const dt = frame - start;
  if (dt < 0 || dt > life) return null;
  const r = rng(seed);
  const p = dt / life;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const ang = r() * Math.PI * 2;
    const spd = 0.35 + r() * 0.65;
    const sz = (0.4 + r() * 0.9) * size;
    const col = colors[Math.floor(r() * colors.length)];
    const spin = r() * 360;
    const x = cx + Math.cos(ang) * spread * spd * (1 - Math.pow(1 - p, 3));
    const y = cy + Math.sin(ang) * spread * spd * (1 - Math.pow(1 - p, 3)) * 0.72 + gravity * dt * dt * 0.01;
    const op = 1 - Math.pow(p, 2.2);
    // snap to whole pixels so squares stay crisp
    out.push(
      <div
        key={i}
        style={{
          position: "absolute",
          left: `${Math.round(x)}px`,
          top: `${Math.round(y)}px`,
          width: `${Math.max(2, Math.round(sz))}px`,
          height: `${Math.max(2, Math.round(sz))}px`,
          background: col,
          opacity: op,
          transform: `rotate(${(spin + dt * 9) % 360}deg)`,
          boxShadow: `0 0 8px ${col}`,
        }}
      />,
    );
  }
  return <div style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "screen" }}>{out}</div>;
};

/** Shockwave ring shattering outward. */
export const ShockwaveRing: React.FC<{
  frame: number;
  start: number;
  duration?: number;
  color?: string;
}> = ({ frame, start, duration = 40, color = C.amber }) => {
  const dt = frame - start;
  if (dt < 0 || dt > duration) return null;
  const p = dt / duration;
  const radius = mix(40, 1250, outExpo(p));
  const op = Math.pow(1 - p, 1.4);
  const th = mix(46, 4, p);
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: radius * 2,
        height: radius * 2,
        marginLeft: -radius,
        marginTop: -radius,
        borderRadius: "50%",
        border: `${th}px solid ${color}`,
        boxShadow: `0 0 50px ${C.amber}, inset 0 0 60px ${C.amber}`,
        opacity: op * 0.95,
        pointerEvents: "none",
        mixBlendMode: "screen",
      }}
    />
  );
};

/** Diagonal volumetric golden god-rays with radial mask. */
export const GodRays: React.FC<{ frame: number; opacity?: number; originX?: string }> = ({
  frame,
  opacity = 0.5,
  originX = "76%",
}) => {
  const drift = (frame * 0.18) % 360;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        mixBlendMode: "screen",
        opacity,
        background: `repeating-linear-gradient(108deg, rgba(255,214,120,0) 0px, rgba(255,214,120,0) 42px, rgba(255,214,120,0.34) 86px, rgba(255,236,180,0.5) 104px, rgba(255,214,120,0.34) 122px, rgba(255,214,120,0) 166px)`,
        backgroundPosition: `${drift}px 0px`,
        WebkitMaskImage: `radial-gradient(ellipse 62% 90% at ${originX} 24%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 38%, rgba(0,0,0,0) 78%)`,
        maskImage: `radial-gradient(ellipse 62% 90% at ${originX} 24%, rgba(0,0,0,1) 0%, rgba(0,0,0,65%) 38%, rgba(0,0,0,0) 78%)`,
        filter: "blur(0.4px)",
      }}
    />
  );
};

/** Pulsing magenta vignette used in Scene 3 (frame-based). */
export const PulseVignette: React.FC<{ frame: number; strength?: number }> = ({ frame, strength = 0.8 }) => {
  const pulse = 0.55 + 0.45 * Math.sin((frame / FPS) * Math.PI * 2 * 1.6);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 34%, rgba(30,11,54,0.55) 62%, rgba(232,121,249,${0.5 * strength * pulse + 0.18}) 92%, rgba(232,121,249,${0.8 * strength}) 140%)`,
      }}
    />
  );
};

/** Scanline/pip texture to keep frames alive without bokeh softness. */
export const PixelGrain: React.FC<{ frame: number; opacity?: number; seed?: number }> = ({
  frame,
  opacity = 0.06,
  seed = 3,
}) => {
  const r = rng(seed + Math.floor(frame / 2) * 131);
  const dots: React.ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(r() * W);
    const y = Math.floor(r() * H);
    const s = 2 + Math.floor(r() * 3);
    dots.push(
      <div
        key={i}
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: s,
          height: s,
          background: r() > 0.5 ? C.magenta : C.rift,
          opacity: 0.5 + r() * 0.5,
        }}
      />,
    );
  }
  return <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}>{dots}</div>;
};
