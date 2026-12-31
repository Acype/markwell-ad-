import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  C, H, T,
  prog, outExpo, outCubic, mix, shake, splitAt, slamScale, rng, clamp01,
} from "../theme";
import { FONT_DISPLAY, FONT_SANS, FONT_PIXEL } from "../fonts";
import { Shot, ArenaGrade, Vignette } from "../components/Shot";
import { RiftCrack } from "../components/RiftCrack";
import { SlamText } from "../components/TextFX";
import { GlitchTear, RGBImageSplit, SquareSparks, ShockwaveRing, GodRays, PulseVignette } from "../components/TechFX";
import { PixelIcon } from "../components/Icons";
import { Voxels } from "../three/Voxels";

const Full: React.FC<{ children: React.ReactNode; bg?: string; style?: React.CSSProperties }> = ({
  children,
  bg = C.void,
  style,
}) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden", ...style }}>{children}</AbsoluteFill>
);

/* =========================================================================
 * SCENE 1 — THE END (0:00–0:03 | frames 0–180)
 * ========================================================================= */
export const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  // Rift crack tears open at frame 10
  const tear = prog(f, T.rift, T.rift + 20, outExpo);
  // Reveal band widens diagonally from frame 10 to 62
  const band = prog(f, T.rift, 62, outCubic);
  const bandPct = mix(0, 190, band);
  // slow push-in on the darkened act1-rift
  const scale = mix(1.04, 1.15, clamp01(f / 180));
  // violent micro-shake while the crack tears
  const micro = f >= T.rift && f < 62 ? shake(f, T.rift, 18, 52, 5) : { x: 0, y: 0 };
  const hitShake = shake(f, T.s1Text, 12, 10, 2);
  const sx = micro.x + hitShake.x;
  const sy = micro.y + hitShake.y;

  const diagonalClip = `polygon(0% ${100 - bandPct}%, 100% ${0 - bandPct}%, 100% ${bandPct}%, 0% ${100 + bandPct}%)`;

  return (
    <Full bg={C.void}>
      {/* revealed, darkened act1-rift, masked by the expanding rift band */}
      <div style={{ position: "absolute", inset: 0, clipPath: band > 0 ? diagonalClip : "inset(100% 0 0 0)" }}>
        <Shot
          name="act1-rift"
          scale={scale + Math.abs(sx) * 0.001}
          origin="50% 50%"
          filter="brightness(0.66) saturate(1.2) contrast(1.08)"
          translateX={sx * 0.5}
          translateY={sy * 0.5}
          overlays={
            <>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "radial-gradient(ellipse at 50% 48%, rgba(124,58,237,0.14) 0%, rgba(30,11,54,0.55) 62%, rgba(9,5,16,0.92) 100%)",
                  mixBlendMode: "multiply",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(180deg, rgba(9,5,16,0.75) 0%, rgba(9,5,16,0.15) 30%, rgba(9,5,16,0.12) 68%, rgba(9,5,16,0.86) 100%)",
                }}
              />
            </>
          }
        />
      </div>

      {/* Three.js purple/magenta voxel embers */}
      <Voxels kind="rift" frame={f} opacity={Math.min(1, band * 1.3)} />

      {/* jagged glowing rift crack + square sparks */}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${micro.x}px, ${micro.y}px)` }}>
        <RiftCrack progress={tear} frame={f} glow={1.15} seed={7} thickness={1} />
        <SquareSparks frame={f} start={T.rift} seed={21} life={40} spread={760} size={13} />
        <SquareSparks frame={f} start={T.rift + 14} seed={22} life={34} spread={900} size={10} colors={[C.magenta, "#F5D0FE", C.rift]} />
      </div>

      <Vignette strength={0.85} color="rgba(124,58,237,0.45)" />

      {/* Hero slam at frame 42 */}
      <SlamText
        text="SEASON 1 IS OVER."
        frame={f}
        start={T.s1Text}
        end={180}
        fontSize={148}
        color={C.white}
        glow={C.magenta}
        shakeAmp={10}
        splitAmp={12}
        style={{ left: 0, right: 0, top: H / 2 - 100, height: 200, lineHeight: "200px" }}
      />
      {/* thin magenta rule that shoots out under the headline */}
      {f >= T.s1Text && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: H / 2 + 98,
            height: 4,
            width: mix(0, 760, prog(f, T.s1Text + 2, T.s1Text + 16, outExpo)),
            marginLeft: -mix(0, 380, prog(f, T.s1Text + 2, T.s1Text + 16, outExpo)),
            background: `linear-gradient(90deg, rgba(124,58,237,0), ${C.magenta}, rgba(124,58,237,0))`,
            boxShadow: `0 0 22px ${C.magenta}`,
            opacity: 1 - prog(f, 168, 180),
          }}
        />
      )}
    </Full>
  );
};

/* =========================================================================
 * SCENE 2 — THE RESET (0:03–0:06 | frames 180–360)
 * Three hard-cut glitch hits: 180, 240, 300
 * ========================================================================= */
const ShotPanel: React.FC<{
  frame: number;
  start: number;
  end: number;
  text: string;
  children: React.ReactNode;
  fontSize?: number;
  invertFlash?: boolean;
  shakeAmp?: number;
}> = ({ frame, start, end, text, children, fontSize = 140, invertFlash, shakeAmp = 14 }) => {
  if (frame < start || frame >= end) return null;
  const lf = frame - start;
  const dur = end - start;
  const sh = shake(frame, start, shakeAmp, 12, start);
  const sp = splitAt(frame, start, 14, 8);
  const ex = prog(lf, dur - 7, dur, (t) => t * t);
  const exScale = 1 + ex * 0.18;
  const exOp = 1 - ex * 0.9;
  const flash = invertFlash && lf < 2;

  return (
    <Full bg={C.void}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${sh.x + (lf < 2 ? (lf === 0 ? -16 : 14) : 0)}px, ${sh.y}px) scale(${exScale})`,
          opacity: exOp,
          filter: flash ? "invert(1) saturate(1.8) contrast(1.3)" : undefined,
        }}
      >
        <RGBImageSplit offset={sp * 0.8}>{children}</RGBImageSplit>
      </div>
      <GlitchTear frame={frame} start={start} duration={2} seed={start} />
      <GlitchTear frame={frame} start={start + 1} duration={2} seed={start + 7} opacity={0.75} />
      {flash && <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: 0.92 }} />}
      <SlamText
        text={text}
        frame={frame}
        start={start}
        end={end}
        fontSize={fontSize}
        color={C.white}
        glow={C.magenta}
        shakeAmp={10}
        splitAmp={12}
        style={{ left: 0, right: 0, top: H / 2 - fontSize * 0.62, height: fontSize * 1.3, lineHeight: `${fontSize * 1.3}px` }}
      />
      {/* accent bar on the slam */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: H / 2 + fontSize * 0.62,
          height: 5,
          width: mix(0, 820, prog(frame, start + 1, start + 14, outExpo)) * (1 - ex),
          marginLeft: -mix(0, 410, prog(frame, start + 1, start + 14, outExpo)) * (1 - ex),
          background: `linear-gradient(90deg, rgba(124,58,237,0), ${C.magenta}, rgba(124,58,237,0))`,
          boxShadow: `0 0 24px ${C.magenta}`,
        }}
      />
    </Full>
  );
};

export const Scene2: React.FC = () => {
  const f = useCurrentFrame();

  // 180-240: FRESH WORLD over deep purple graded spawn-hub
  if (f < T.s2b) {
    const p = prog(f, T.s2a, T.s2b, outCubic);
    return (
      <ShotPanel frame={f} start={T.s2a} end={T.s2b} text="FRESH WORLD." fontSize={156}>
        <Shot
          name="spawn-hub"
          scale={mix(1.08, 1.24, p)}
          rotate={mix(-2, 0, outExpo(prog(f, T.s2a, T.s2a + 26)))}
          filter="brightness(0.82) contrast(1.12) saturate(1.25)"
          overlays={
            <>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(135deg, rgba(30,11,54,0.6), rgba(76,29,149,0.36) 55%, rgba(9,5,16,0.55))",
                  mixBlendMode: "multiply",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "radial-gradient(ellipse at 50% 46%, rgba(124,58,237,0.16) 0%, rgba(9,5,16,0.3) 62%, rgba(9,5,16,0.78) 100%)",
                }}
              />
            </>
          }
        />
      </ShotPanel>
    );
  }

  // 240-300: ZERO HEAD STARTS over tightly cropped arena-pvp (scale 1.62 -> 1.78)
  if (f < T.s2c) {
    const p = prog(f, T.s2b, T.s2c, outCubic);
    return (
      <ShotPanel frame={f} start={T.s2b} end={T.s2c} text="ZERO HEAD STARTS." fontSize={128} invertFlash shakeAmp={16}>
        <Shot
          name="arena-pvp"
          scale={mix(1.62, 1.78, p)}
          origin="50% 52%"
          filter="contrast(1.28) saturate(1.3) brightness(0.9)"
          overlays={<ArenaGrade frame={f} crimson />}
        />
        {/* purple/crimson edge burn */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(ellipse at 50% 52%, rgba(0,0,0,0) 46%, rgba(185,28,28,0.26) 86%, rgba(9,5,16,0.72) 120%)",
            mixBlendMode: "multiply",
          }}
        />
      </ShotPanel>
    );
  }

  // 300-360: PURE VANILLA+ over violet-tinted close crop of act2-sunrise horizon & axe
  const p = prog(f, T.s2c, 360, outCubic);
  const sh = shake(f, T.s2c, 14, 12, 3);
  const sp = splitAt(f, T.s2c, 14, 8);
  const ex = prog(f, 353, 360, (t) => t * t);
  return (
    <Full bg={C.void}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${sh.x}px, ${sh.y}px) scale(${1 + ex * 0.18})`,
          opacity: 1 - ex * 0.9,
        }}
      >
        <RGBImageSplit offset={sp * 0.8}>
          <Shot
            name="act2-sunrise"
            scale={mix(1.25, 1.38, p)}
            origin="34% 44%"
            filter="brightness(0.98) contrast(1.1) saturate(1.2)"
            overlays={
              <>
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, rgba(46,16,101,0.58) 0%, rgba(88,28,135,0.32) 44%, rgba(9,5,16,0.62) 100%)",
                    mixBlendMode: "multiply",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "radial-gradient(ellipse at 62% 42%, rgba(245,158,11,0.18) 0%, rgba(124,58,237,0.16) 55%, rgba(9,5,16,0.5) 100%)",
                  }}
                />
              </>
            }
          />
        </RGBImageSplit>
      </div>
      {/* falling 3D voxel shards */}
      <Voxels kind="shards" frame={f - T.s2c} cameraZ={5.4} />
      <GlitchTear frame={f} start={T.s2c} duration={2} seed={300} />
      <GlitchTear frame={f} start={T.s2c + 1} duration={2} seed={307} opacity={0.75} />
      <SlamText
        text="PURE VANILLA+."
        frame={f}
        start={T.s2c}
        end={360}
        fontSize={140}
        color={C.white}
        glow={C.magenta}
        shakeAmp={10}
        splitAmp={12}
        style={{ left: 0, right: 0, top: H / 2 - 90, height: 180, lineHeight: "180px" }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: H / 2 + 86,
          height: 5,
          width: mix(0, 820, prog(f, T.s2c + 1, T.s2c + 14, outExpo)) * (1 - ex),
          marginLeft: -mix(0, 410, prog(f, T.s2c + 1, T.s2c + 14, outExpo)) * (1 - ex),
          background: `linear-gradient(90deg, rgba(124,58,237,0), ${C.magenta}, rgba(124,58,237,0))`,
          boxShadow: `0 0 24px ${C.magenta}`,
        }}
      />
    </Full>
  );
};

/* =========================================================================
 * SCENE 3 — THE TENSION (0:06–0:09 | frames 360–540; black 522–540)
 * ========================================================================= */
export const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const lf = f - T.s3; // 0..161 visible
  const p = clamp01(lf / 162);
  const scale = mix(1.10, 1.34, p);
  // escalating shake + rgb split from 360 to 521
  const ramp = Math.pow(clamp01(lf / 160), 2.2);
  const r = rng(900 + f * 53);
  const shX = Math.sin(f * 2.1) * (2 + 22 * ramp);
  const shY = Math.cos(f * 2.7) * (2 + 18 * ramp);
  const sp = 2 + 22 * ramp + (f % 3 === 0 ? r() * 4 : 0);
  const hitA = shake(f, T.s3TextA, 10, 10, 4);
  const hitB = shake(f, T.s3TextB, 12, 12, 6);
  const flip = f >= 505 && f % 4 === 0 ? 14 : 0;
  const flicker = f >= 500 ? (f % 2 === 0 ? 1 : 0.72) : 1;

  return (
    <Full bg={C.void} style={{ filter: `brightness(${flicker})` }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${shX + hitA.x + hitB.x + flip}px, ${shY + hitA.y + hitB.y}px) scale(${scale})`,
        }}
      >
        <RGBImageSplit offset={sp}>
          <Shot
            name="act1-rift"
            scale={1}
            origin="50% 50%"
            filter="brightness(0.95) contrast(1.12) saturate(1.3)"
            style={{ background: "transparent" }}
            overlays={
              <>
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "radial-gradient(ellipse at 50% 46%, rgba(124,58,237,0.0) 30%, rgba(30,11,54,0.5) 70%, rgba(9,5,16,0.9) 100%)",
                  }}
                />
              </>
            }
          />
        </RGBImageSplit>
      </div>

      {/* orbiting Three.js obsidian + magenta rune monolith shards */}
      <Voxels kind="monoliths" frame={lf} cameraZ={6.2} />

      {/* pulsing neon magenta vignette */}
      <PulseVignette frame={f} strength={0.75 + 0.25 * ramp} />

      {/* glitch slices building toward the cut */}
      {f >= 495 && f % 6 < 2 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${(f * 37) % 80}%`,
            height: `${4 + ramp * 14}%`,
            background: "rgba(232,121,249,0.22)",
            transform: `translateX(${(r() - 0.5) * 220}px)`,
            mixBlendMode: "screen",
          }}
        />
      )}

      <SlamText
        text="BIGGER STAKES."
        frame={f}
        start={T.s3TextA}
        end={T.s3TextB}
        fontSize={150}
        color={C.white}
        glow={C.magenta}
        shakeAmp={10}
        splitAmp={13}
        style={{ left: 0, right: 0, top: H / 2 - 95, height: 190, lineHeight: "190px" }}
      />
      <SlamText
        text="NEW SECRETS."
        frame={f}
        start={T.s3TextB}
        end={T.blackoutStart}
        fontSize={150}
        color={C.white}
        glow={C.magenta}
        shakeAmp={12}
        splitAmp={15}
        exitFrames={5}
        style={{ left: 0, right: 0, top: H / 2 - 95, height: 190, lineHeight: "190px" }}
      />
    </Full>
  );
};

/* =========================================================================
 * SCENE 4 — THE DROP (0:09–0:14 | frames 540–840)
 * ========================================================================= */
export const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const lf = f - T.drop; // 0..299
  const p = clamp01(lf / 300);

  // smooth 3D parallax zoom-out 1.24 -> 1.03
  const scale = mix(1.24, 1.03, outCubic(p));
  const tiltX = mix(7.5, 0, outExpo(clamp01(lf / 150)));
  const tiltY = mix(-5.5, 0, outExpo(clamp01(lf / 150)));
  const driftX = mix(16, 0, outCubic(p));

  // flashbang 540-546
  const flash = f < 546 ? Math.pow(1 - (f - T.drop) / 6, 1.4) : 0;
  // bass recoil shake at hero text 552
  const recoil = shake(f, T.heroText, 18, 14, 8);
  const heroSplit = splitAt(f, T.heroText, 16, 9);
  const exitP = prog(f, 832, 840, (t) => t * t);

  return (
    <Full bg={C.amber}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${recoil.x}px, ${recoil.y}px) scale(${1 + exitP * 0.14})`,
          opacity: 1 - exitP * 0.85,
        }}
      >
        <RGBImageSplit offset={heroSplit}>
          <Shot
            name="act2-sunrise"
            scale={scale}
            origin="50% 50%"
            rotateX={tiltX}
            rotateY={tiltY}
            translateX={driftX}
            filter="brightness(1.1) contrast(1.06) saturate(1.16)"
            overlays={
              <>
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "radial-gradient(ellipse at 72% 22%, rgba(255,224,150,0.28) 0%, rgba(255,190,80,0.06) 42%, rgba(0,0,0,0) 68%)",
                    mixBlendMode: "screen",
                  }}
                />
                {/* warm top/bottom vignette keeps the valley glowing */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, rgba(9,5,16,0.22) 0%, rgba(9,5,16,0) 22%, rgba(9,5,16,0) 76%, rgba(9,5,16,0.34) 100%)",
                  }}
                />
              </>
            }
          />
        </RGBImageSplit>
      </div>

      {/* volumetric golden god-rays */}
      <GodRays frame={f} opacity={mix(0.78, 0.4, clamp01(lf / 200))} />

      {/* warm floating square dust motes in Three.js */}
      <Voxels kind="dust" frame={lf} cameraZ={5.6} opacity={clamp01(lf / 30)} />

      {/* impact flashbang + shockwave + golden voxel burst at 540 */}
      <Voxels kind="burst" frame={lf} cameraZ={5.2} opacity={1} />
      <ShockwaveRing frame={f} start={T.drop} duration={42} />
      {f < 548 && (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(ellipse at 50% 50%, #FFFFFF 0%, #FFF3C4 38%, #FBBF24 72%, rgba(245,158,11,0) 100%)",
              opacity: flash,
              mixBlendMode: "screen",
            }}
          />
          <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: flash * 0.9 }} />
        </>
      )}

      {/* HERO LOCKUP — right-center safe zone left 44%..94%, never over the purple character */}
      <div
        style={{
          position: "absolute",
          left: "44%",
          width: "50%",
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {f >= T.heroText && (
          <>
            <HeroLine text="OMENSMP" frame={f} start={T.heroText} size={116} color={C.white} />
            <GoldSeason
              text="SEASON 2"
              frame={f}
              start={T.heroText + 3}
              size={174}
              end={840}
            />
          </>
        )}
      </div>

      {/* subtle bottom gradient so the lockup anchor reads */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "linear-gradient(90deg, rgba(9,5,16,0.34) 0%, rgba(9,5,16,0.08) 34%, rgba(9,5,16,0) 58%)",
        }}
      />
      <Vignette strength={0.5} color="rgba(120,53,15,0.55)" />
    </Full>
  );
};

const HeroLine: React.FC<{ text: string; frame: number; start: number; size: number; color: string }> = ({
  text,
  frame,
  start,
  size,
  color,
}) => {
  const sc = slamScale(frame, start, 1.4, 5);
  const sh = shake(frame, start, 16, 12, 9);
  const sp = splitAt(frame, start, 16, 9);
  return (
    <div
      style={{
        position: "relative",
        fontFamily: FONT_DISPLAY,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: "-0.02em",
        lineHeight: 0.95,
        color,
        transform: `translate(${sh.x}px, ${sh.y}px) scale(${sc})`,
        transformOrigin: "center center",
        textShadow: `0 10px 0 rgba(0,0,0,0.55), 0 22px 46px rgba(0,0,0,0.62)${sp > 0.2 ? `, ${-sp}px 0 0 rgba(255,45,111,0.8), ${sp}px 0 0 rgba(34,229,255,0.8)` : ""}`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

const GoldSeason: React.FC<{ text: string; frame: number; start: number; size: number; end: number }> = ({
  text,
  frame,
  start,
  size,
  end,
}) => {
  const sc = slamScale(frame, start, 1.4, 5);
  const sh = shake(frame, start, 18, 14, 10);
  const ex = prog(frame, end - 7, end, (t) => t * t);
  const shimmerX = ((frame - start) * 26) % 2400;
  return (
    <div
      style={{
        position: "relative",
        fontSize: size,
        lineHeight: 0.95,
        transform: `translate(${sh.x}px, ${sh.y}px) scale(${sc * (1 + ex * 0.16)})`,
        transformOrigin: "center center",
        opacity: 1 - ex * 0.85,
      }}
    >
      <div
        style={{
          fontFamily: FONT_DISPLAY,
          fontWeight: 900,
          letterSpacing: "-0.02em",
          whiteSpace: "nowrap",
          background: `linear-gradient(180deg, #FFF4C2 0%, #FBBF24 26%, #F59E0B 55%, #B45309 78%, #FBBF24 100%)`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          filter: "drop-shadow(0 10px 0 rgba(0,0,0,0.5)) drop-shadow(0 24px 40px rgba(0,0,0,0.55)) drop-shadow(0 0 34px rgba(245,158,11,0.55))",
        }}
      >
        {text}
      </div>
      {/* bevel top highlight */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          fontFamily: FONT_DISPLAY,
          fontWeight: 900,
          letterSpacing: "-0.02em",
          whiteSpace: "nowrap",
          color: "transparent",
          WebkitTextStroke: "1px rgba(255,255,255,0.55)",
          transform: "translateY(-2px)",
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      >
        {text}
      </div>
      {/* animated light sweep clipped to the glyphs */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-20%",
            left: 0,
            width: "34%",
            height: "140%",
            transform: `translateX(${shimmerX}px) skewX(-24deg)`,
            background:
              "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.75) 44%, rgba(255,255,255,0.98) 50%, rgba(255,255,255,0.75) 56%, rgba(255,255,255,0) 100%)",
            mixBlendMode: "screen",
            WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,1), rgba(0,0,0,1))",
          }}
        />
      </div>
    </div>
  );
};

/* =========================================================================
 * SCENE 5 — THE TEASE (0:14–0:17 | frames 840–1020)
 * ========================================================================= */
const CARD_DATA = [
  { title: "PLAYER ECONOMY", icon: "emerald" as const, accent: "#34D399" },
  { title: "BOUNTIES • BLACK MARKET", icon: "skull" as const, accent: C.magenta },
  { title: "& MORE...", icon: "chest" as const, accent: C.amber },
];

export const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const lf = f - T.s5; // 0..179
  const arena = f >= T.s5b;
  const cross = prog(f, T.s5b - 6, T.s5b + 8, outCubic);

  // background push-ins
  const hubScale = mix(1.12, 1.3, clamp01(lf / 110));
  const arenaScale = mix(1.62, 1.76, clamp01((f - T.s5b) / 90));
  const bgMotion = 1 + prog(lf, 172, 180, (t) => t * t) * 0.16;

  return (
    <Full bg={C.void}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${bgMotion})` }}>
        {/* spawn-hub (840-930) */}
        <div style={{ position: "absolute", inset: 0, opacity: arena ? 0 : 1, filter: `brightness(${mix(1, 0.35, 1)})` }}>
          <Shot
            name="spawn-hub"
            scale={hubScale}
            filter="brightness(0.68) contrast(1.12) saturate(1.2)"
            overlays={
              <>
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(135deg, rgba(46,20,8,0.72), rgba(120,53,15,0.42) 50%, rgba(9,5,16,0.78))",
                    mixBlendMode: "multiply",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "radial-gradient(ellipse at 50% 50%, rgba(245,158,11,0.10) 0%, rgba(9,5,16,0.4) 60%, rgba(9,5,16,0.9) 100%)",
                  }}
                />
              </>
            }
          />
        </div>
        {/* arena-pvp (930-1020), tight scale >= 1.62, zero HUD */}
        <div style={{ position: "absolute", inset: 0, opacity: cross }}>
          <Shot
            name="arena-pvp"
            scale={arenaScale}
            origin="50% 52%"
            filter="contrast(1.24) saturate(1.22) brightness(0.96) sepia(0.16)"
            overlays={
              <>
                <ArenaGrade frame={f} crimson />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, rgba(9,5,16,0.72) 0%, rgba(9,5,16,0.22) 34%, rgba(9,5,16,0.28) 68%, rgba(9,5,16,0.86) 100%)",
                  }}
                />
              </>
            }
          />
        </div>
      </div>

      {/* Three fast-staggered obsidian beveled cards with 16x16 pixel icons */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 46,
          paddingLeft: 60,
          paddingRight: 60,
        }}
      >
        {CARD_DATA.map((c, i) => {
          const start = T.cards[i];
          if (f < start) return <div key={i} style={{ width: 520, height: 560 }} />;
          const inP = prog(f, start, start + 16, outExpo);
          const scaleIn = mix(1.22, 1, prog(f, start, start + 7, outExpo));
          // continuous parallax momentum across all 3 cards
          const drift = Math.sin((lf / 180) * Math.PI * 2 * 0.9 + i * 1.15) * 14;
          const bob = Math.cos((lf / 180) * Math.PI * 2 * 1.3 + i * 0.9) * 10;
          const push = 1 + clamp01(lf / 180) * 0.055;
          const rot = (i - 1) * Math.sin((lf / 180) * Math.PI * 2 * 0.7 + i) * 1.6 + (i - 1) * 1.2;
          const sh = shake(f, start, 12, 10, 30 + i);
          const ex = prog(lf, 170, 180, (t) => t * t);
          return (
            <div
              key={i}
              style={{
                width: 520,
                height: 560,
                position: "relative",
                opacity: Math.min(1, inP * 1.6) * (1 - ex * 0.8),
                transform: `translate(${sh.x + drift}px, ${sh.y + bob + mix(90, 0, inP)}px) scale(${scaleIn * push * (1 + ex * 0.14)}) rotate(${rot}deg)`,
                transformOrigin: "center center",
              }}
            >
              {/* dark obsidian beveled frame (2px stepped pixel highlight/shadow) */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(160deg, #1B1029 0%, #120A1E 44%, #0B0713 100%)",
                  borderRadius: 0,
                  boxShadow: [
                    "inset 3px 3px 0 #7A5BA6",
                    "inset -3px -3px 0 #04030A",
                    "inset 6px 6px 0 #2C1D42",
                    "inset -6px -6px 0 #0A0614",
                    "inset 9px 9px 0 rgba(124,58,237,0.18)",
                    "0 0 0 2px #05030B",
                    `0 24px 60px rgba(0,0,0,0.72)`,
                    `0 0 42px ${c.accent}33`,
                  ].join(", "),
                  overflow: "hidden",
                }}
              >
                {/* glass sheen */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(118deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.02) 28%, rgba(255,255,255,0) 52%, rgba(255,255,255,0.05) 76%, rgba(255,255,255,0) 100%)",
                    pointerEvents: "none",
                  }}
                />
                {/* pixel corner studs */}
                {[
                  [12, 12],
                  [12, 548 - 12 - 10],
                  [520 - 12 - 10, 12],
                  [520 - 12 - 10, 548 - 12 - 10],
                ].map(([x, y], j) => (
                  <div
                    key={j}
                    style={{
                      position: "absolute",
                      left: x,
                      top: y,
                      width: 10,
                      height: 10,
                      background: c.accent,
                      opacity: 0.85,
                      boxShadow: `0 0 10px ${c.accent}`,
                    }}
                  />
                ))}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 34,
                    padding: "48px 34px",
                  }}
                >
                  <div
                    style={{
                      width: 190,
                      height: 190,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background:
                        "linear-gradient(180deg, #0D0717 0%, #160C24 100%)",
                      boxShadow: [
                        "inset 3px 3px 0 #04030A",
                        "inset -3px -3px 0 #3A2758",
                        "0 10px 26px rgba(0,0,0,0.6)",
                      ].join(", "),
                    }}
                  >
                    <PixelIcon kind={c.icon} size={132} />
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_PIXEL,
                      fontWeight: 700,
                      fontSize: i === 1 ? 30 : 34,
                      lineHeight: 1.28,
                      textAlign: "center",
                      color: C.white,
                      letterSpacing: "0.02em",
                      textShadow: `0 3px 0 rgba(0,0,0,0.85), 0 0 18px ${c.accent}66`,
                      whiteSpace: "pre-line",
                    }}
                  >
                    {i === 1 ? "BOUNTIES\n• BLACK MARKET" : c.title}
                  </div>
                  <div
                    style={{
                      width: mix(0, 250, prog(f, start + 4, start + 22, outExpo)),
                      height: 4,
                      background: `linear-gradient(90deg, rgba(0,0,0,0), ${c.accent}, rgba(0,0,0,0))`,
                      boxShadow: `0 0 16px ${c.accent}`,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 44%, rgba(9,5,16,0.5) 82%, rgba(9,5,16,0.86) 120%)",
        }}
      />
    </Full>
  );
};

/* =========================================================================
 * SCENE 6 — END CARD (0:17–0:20 | frames 1020–1200)
 * ========================================================================= */
export const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const lf = f - T.s6; // 0..179
  const inP = prog(lf, 0, 16, outExpo);
  const sweepX = mix(-700, 2200, clamp01((lf - 4) / 46)) ;
  const glitchN = lf < 6 ? 14 * (1 - lf / 6) : 0;
  const r = rng(600 + f * 41);

  // date slam-in
  const dateSc = slamScale(f, T.s6 + 2, 1.24, 8);
  const sh = shake(f, T.s6, 12, 12, 12);

  return (
    <Full bg={C.void}>
      {/* rift-slash cut flash (opening frames) */}
      {lf < 8 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(115deg, rgba(232,121,249,0) ${42 - lf * 3}%, rgba(232,121,249,0.95) ${48 - lf * 3}%, rgba(255,255,255,1) ${50 - lf * 3}%, rgba(124,58,237,0.95) ${52 - lf * 3}%, rgba(124,58,237,0) ${58 - lf * 3}%)`,
            transform: `translate(${(r() - 0.5) * glitchN}px, 0)`,
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* void radial glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 42%, rgba(124,58,237,0.26) 0%, rgba(30,11,54,0.55) 46%, rgba(9,5,16,1) 82%)",
        }}
      />
      {/* drifting 3D purple + gold square voxel embers */}
      <Voxels kind="end" frame={lf} cameraZ={6} />

      {/* crystalline light sweep synced to the Amethyst chime at frame 1020 */}
      {lf >= 2 && lf <= 52 && (
        <div
          style={{
            position: "absolute",
            top: "-10%",
            left: 0,
            width: 620,
            height: "120%",
            transform: `translateX(${sweepX}px) skewX(-24deg)`,
            background:
              "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(232,121,249,0.16) 30%, rgba(255,255,255,0.5) 50%, rgba(251,191,36,0.22) 70%, rgba(255,255,255,0) 100%)",
            mixBlendMode: "screen",
            filter: "blur(2px)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* centered lockup */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: `translate(${sh.x}px, ${sh.y}px)`,
          opacity: inP,
        }}
      >
        {/* top badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 22,
            padding: "14px 38px",
            marginBottom: 44,
            background: "linear-gradient(180deg, #1B1029 0%, #0D0717 100%)",
            boxShadow: [
              "inset 2px 2px 0 #7A5BA6",
              "inset -2px -2px 0 #04030A",
              "0 0 0 2px #05030B",
              "0 0 34px rgba(232,121,249,0.35)",
            ].join(", "),
          }}
        >
          <div style={{ width: 12, height: 12, background: C.magenta, boxShadow: `0 0 14px ${C.magenta}` }} />
          <div
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 34,
              letterSpacing: "0.2em",
              color: C.white,
              whiteSpace: "nowrap",
              textShadow: `0 0 18px rgba(232,121,249,0.6)`,
            }}
          >
            OMENSMP • SEASON 2
          </div>
          <div style={{ width: 12, height: 12, background: C.gold, boxShadow: `0 0 14px ${C.gold}` }} />
        </div>

        {/* main date — huge, wide-tracked 0.2em */}
        <div
          style={{
            transform: `scale(${dateSc * mix(1, 1.035, clamp01(lf / 180))})`,
            transformOrigin: "center center",
            textAlign: "center",
          }}
        >
          <div
            style={{
              position: "relative",
              fontFamily: FONT_DISPLAY,
              fontWeight: 900,
              fontSize: 104,
              lineHeight: 1.1,
              letterSpacing: "0.2em",
              whiteSpace: "nowrap",
              color: C.white,
              textShadow: [
                "0 8px 0 rgba(0,0,0,0.55)",
                "0 22px 50px rgba(0,0,0,0.7)",
                `0 0 40px rgba(232,121,249,0.5)`,
              ].join(", "),
            }}
          >
            JAN 6 • 12:00 AM IST
            <div
              style={{
                position: "absolute",
                inset: 0,
                overflow: "hidden",
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "-20%",
                  left: 0,
                  width: "36%",
                  height: "140%",
                  transform: `translateX(${mix(-720, 1900, clamp01((lf - 10) / 54))}px) skewX(-22deg)`,
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.6) 42%, rgba(255,255,255,0.95) 50%, rgba(255,255,255,0.6) 58%, rgba(255,255,255,0) 100%)",
                  mixBlendMode: "screen",
                  opacity: lf < 70 ? 1 : 0,
                }}
              />
            </div>
          </div>
          {/* gold underline */}
          <div
            style={{
              width: mix(0, 1000, prog(lf, 6, 26, outExpo)),
              height: 4,
              margin: "26px auto 0",
              background: `linear-gradient(90deg, rgba(232,121,249,0), ${C.magenta} 28%, ${C.amber} 72%, rgba(245,158,11,0))`,
              boxShadow: `0 0 22px rgba(232,121,249,0.65)`,
            }}
          />
        </div>

        {/* sub-line */}
        <div
          style={{
            marginTop: 34,
            fontFamily: FONT_SANS,
            fontWeight: 700,
            fontSize: 36,
            letterSpacing: "0.2em",
            color: C.white,
            opacity: 0.94,
            whiteSpace: "nowrap",
            textShadow: "0 4px 18px rgba(0,0,0,0.8)",
          }}
        >
          JAVA &amp; BEDROCK CROSS-PLAY
        </div>

        {/* glowing gold/purple CTA bar */}
        <div
          style={{
            marginTop: 54,
            position: "relative",
            transform: `scale(${mix(0.72, 1, prog(lf, 12, 32, outExpo))})`,
            opacity: prog(lf, 12, 24, outExpo),
          }}
        >
          <div
            style={{
              padding: "26px 68px",
              background: "linear-gradient(100deg, #2A1350 0%, #1E0B36 38%, #7C3AED 100%)",
              boxShadow: [
                "inset 3px 3px 0 rgba(255,255,255,0.32)",
                "inset -3px -3px 0 rgba(0,0,0,0.55)",
                "0 0 0 3px #FBBF24",
                "0 0 28px rgba(245,158,11,0.75)",
                "0 0 60px rgba(232,121,249,0.55)",
                "0 18px 40px rgba(0,0,0,0.6)",
              ].join(", "),
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 42,
              letterSpacing: "0.04em",
              color: C.white,
              whiteSpace: "nowrap",
              textShadow: "0 3px 0 rgba(0,0,0,0.55)",
            }}
          >
            Join OmenSMP WhatsApp Channel
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, rgba(255,255,255,0.22), rgba(255,255,255,0) 46%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      <Vignette strength={0.7} color="rgba(124,58,237,0.5)" />
    </Full>
  );
};
