import React from "react";
import { Img, staticFile } from "remotion";
import { ASSETS, type AssetName } from "../assets.generated";
import { H, W, C } from "../theme";

/**
 * Real screenshot layer. `name` resolves through the generated manifest so
 * .jpg / .png / .webp are auto-detected. Always inside an overflow:hidden
 * frame so crops never leak HUD edges.
 */
export const Shot: React.FC<{
  name: AssetName;
  scale?: number;
  /** transform-origin, default center */
  origin?: string;
  /** CSS filter grade */
  filter?: string;
  opacity?: number;
  rotate?: number; // degrees (dutch tilt / roll)
  rotateX?: number;
  rotateY?: number;
  translateX?: number;
  translateY?: number;
  style?: React.CSSProperties;
  /** optional grade overlays rendered over the image */
  overlays?: React.ReactNode;
}> = ({
  name,
  scale = 1,
  origin = "50% 50%",
  filter,
  opacity = 1,
  rotate = 0,
  rotateX = 0,
  rotateY = 0,
  translateX = 0,
  translateY = 0,
  style,
  overlays,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        width: W,
        height: H,
        background: C.void,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          width: W,
          height: H,
          perspective: "1800px",
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile(ASSETS[name])}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            transformOrigin: origin,
            transform: `translate(${translateX}px, ${translateY}px) rotate(${rotate}deg) perspective(1800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`,
            filter,
            opacity,
          }}
        />
      </div>
      {overlays}
    </div>
  );
};

/** Cinematic purple/crimson high-contrast grade overlay for arena-pvp. */
export const ArenaGrade: React.FC<{ frame: number; crimson?: boolean }> = ({ crimson }) => (
  <>
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: crimson
          ? "radial-gradient(ellipse at 50% 48%, rgba(185,28,28,0.10) 0%, rgba(76,10,58,0.42) 55%, rgba(9,5,16,0.86) 100%)"
          : "radial-gradient(ellipse at 50% 48%, rgba(124,58,237,0.10) 0%, rgba(40,12,72,0.42) 55%, rgba(9,5,16,0.88) 100%)",
        mixBlendMode: "multiply",
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(180deg, rgba(9,5,16,0.62) 0%, rgba(9,5,16,0.10) 26%, rgba(9,5,16,0.06) 70%, rgba(9,5,16,0.72) 100%)",
      }}
    />
  </>
);

/** Vignette overlay (strong at edges). */
export const Vignette: React.FC<{ color?: string; strength?: number; pulse?: number }> = ({
  color = "rgba(232,121,249,0.55)",
  strength = 0.7,
  pulse = 1,
}) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 38%, rgba(0,0,0,${0.55 * strength}) 78%, ${color} 130%)`,
      opacity: Math.min(1, Math.max(0, pulse)),
      pointerEvents: "none",
    }}
  />
);
