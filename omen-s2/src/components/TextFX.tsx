import React from "react";
import { C, outExpo, prog, shake, slamScale, splitAt, mix } from "../theme";
import { FONT_DISPLAY } from "../fonts";

export type SlamTextProps = {
  text: string;
  frame: number;
  start: number;
  end: number;
  /** position style for the container */
  style?: React.CSSProperties;
  fontSize: number;
  color?: string;
  from?: number;
  glow?: string;
  letterSpacing?: string;
  shakeAmp?: number;
  splitAmp?: number;
  exitFrames?: number;
  sweep?: boolean;
};

/**
 * Hero slam text: slams 135% -> 100% in 5 frames (outExpo), decaying camera
 * shake, RGB chromatic split on the hit, and accelerates out on the cut.
 */
export const SlamText: React.FC<SlamTextProps> = ({
  text,
  frame,
  start,
  end,
  style,
  fontSize,
  color = C.white,
  from = 1.35,
  glow,
  letterSpacing = "-0.02em",
  shakeAmp = 10,
  splitAmp = 10,
  exitFrames = 7,
  sweep = false,
}) => {
  if (frame < start || frame >= end) return null;
  const sc = slamScale(frame, start, from, 5);
  const sh = shake(frame, start, shakeAmp, 10, start);
  const sp = splitAt(frame, start, splitAmp, 8);
  // outgoing accelerando: scale up + drift up in the final frames
  const ex = prog(frame, end - exitFrames, end, (t) => t * t);
  const exitScale = 1 + ex * 0.22;
  const exitOpacity = 1 - ex * 0.85;
  const inP = prog(frame, start, start + 4, outExpo);

  return (
    <div
      style={{
        position: "absolute",
        textAlign: "center",
        pointerEvents: "none",
        ...style,
        transform: `translate(${sh.x}px, ${sh.y}px) scale(${sc * exitScale})`,
        opacity: exitOpacity,
        transformOrigin: "center center",
      }}
    >
      {sp > 0.2 && (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              fontFamily: FONT_DISPLAY,
              fontWeight: 900,
              fontSize,
              letterSpacing,
              lineHeight: 1,
              color: "#FF2D6F",
              mixBlendMode: "screen",
              transform: `translateX(${-sp}px)`,
              opacity: 0.85,
              whiteSpace: "nowrap",
              textAlign: "center",
            }}
          >
            {text}
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              fontFamily: FONT_DISPLAY,
              fontWeight: 900,
              fontSize,
              letterSpacing,
              lineHeight: 1,
              color: "#22E5FF",
              mixBlendMode: "screen",
              transform: `translateX(${sp}px)`,
              opacity: 0.85,
              whiteSpace: "nowrap",
              textAlign: "center",
            }}
          >
            {text}
          </div>
        </>
      )}
      <div
        style={{
          position: "relative",
          fontFamily: FONT_DISPLAY,
          fontWeight: 900,
          fontSize,
          letterSpacing,
          lineHeight: 1,
          color,
          whiteSpace: "nowrap",
          opacity: inP,
          textShadow: [
            glow ? `0 0 26px ${glow}` : "",
            glow ? `0 0 70px ${glow}` : "",
            "0 8px 0 rgba(0,0,0,0.55)",
            "0 16px 34px rgba(0,0,0,0.65)",
          ].filter(Boolean).join(", "),
          WebkitTextStroke: "0px transparent",
        }}
      >
        {text}
        {sweep && <LightSweep frame={frame} start={start} width={520} />}
      </div>
    </div>
  );
};

/** Animated white light band sweeping across text (used on metallic gold). */
export const LightSweep: React.FC<{
  frame: number;
  start: number;
  width?: number;
  duration?: number;
  delay?: number;
}> = ({ frame, start, width = 520, duration = 44, delay = 0 }) => {
  const p = ((frame - start - delay) % duration) / duration;
  if (frame < start + delay) return null;
  const x = mix(-width, 1920, p);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-10%",
          left: 0,
          width,
          height: "120%",
          transform: `translateX(${x}px) skewX(-22deg)`,
          background:
            "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 45%, rgba(255,255,255,0.95) 50%, rgba(255,255,255,0.85) 55%, rgba(255,255,255,0) 100%)",
          opacity: 0.75,
        }}
      />
    </div>
  );
};
