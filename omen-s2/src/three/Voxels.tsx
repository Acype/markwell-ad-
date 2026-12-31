import React from "react";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { H, W, C, rng } from "../theme";

export type VoxelKind =
  | "rift"      // Scene 1: rising purple/magenta embers
  | "shards"    // Scene 2c: falling violet/gold voxel shards
  | "monoliths" // Scene 3: orbiting obsidian + magenta rune monolith shards
  | "burst"     // Scene 4: golden ember burst on the drop
  | "dust"      // Scene 4: warm floating square dust motes
  | "end";      // Scene 6: drifting purple + gold square voxel embers

const Cube: React.FC<{
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  rotation: [number, number, number];
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
  metalness?: number;
  roughness?: number;
}> = ({
  position,
  size,
  color,
  rotation,
  emissive,
  emissiveIntensity = 0,
  opacity = 1,
  metalness = 0.15,
  roughness = 0.55,
}) => (
  <mesh position={position} rotation={rotation} scale={size}>
    <boxGeometry args={[1, 1, 1]} />
    <meshStandardMaterial
      color={color}
      emissive={emissive ?? "#000000"}
      emissiveIntensity={emissiveIntensity}
      transparent={opacity < 1}
      opacity={opacity}
      metalness={metalness}
      roughness={roughness}
      flatShading
    />
  </mesh>
);

/** Deterministic precomputed particle tables, built once per kind. */
type P = {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  s: number; rx: number; ry: number; rz: number;
  sp: number; phase: number; tint: number;
  sx?: number; sy?: number; sz?: number;
};

const cache = new Map<string, P[]>();
const table = (kind: VoxelKind): P[] => {
  const hit = cache.get(kind);
  if (hit) return hit;
  const r = rng(
    kind === "rift" ? 1101 :
    kind === "shards" ? 2202 :
    kind === "monoliths" ? 3303 :
    kind === "burst" ? 4404 :
    kind === "dust" ? 5505 : 6606
  );
  const count =
    kind === "monoliths" ? 16 :
    kind === "burst" ? 54 :
    kind === "dust" ? 64 :
    kind === "shards" ? 46 :
    kind === "rift" ? 70 : 74;
  const arr: P[] = [];
  for (let i = 0; i < count; i++) {
    arr.push({
      x: (r() - 0.5) * 8,
      y: (r() - 0.5) * 5,
      z: (r() - 0.5) * 4,
      vx: (r() - 0.5) * 2,
      vy: (r() - 0.5) * 2,
      vz: (r() - 0.5) * 2,
      s: 0.05 + r() * 0.14,
      rx: r() * 6.28,
      ry: r() * 6.28,
      rz: r() * 6.28,
      sp: 0.4 + r() * 1.8,
      phase: r() * 6.28,
      tint: r(),
      sx: 0.6 + r() * 1.8,
      sy: 0.4 + r() * 2.6,
      sz: 0.25 + r() * 0.8,
    });
  }
  cache.set(kind, arr);
  return arr;
};

const paletteFor = (kind: VoxelKind, tint: number): string => {
  if (kind === "rift") return tint < 0.45 ? C.rift : tint < 0.8 ? C.magenta : "#C084FC";
  if (kind === "shards") return tint < 0.4 ? C.rift : tint < 0.75 ? "#A855F7" : C.amber;
  if (kind === "monoliths") return tint < 0.55 ? "#1A1026" : C.rift;
  if (kind === "burst") return tint < 0.45 ? C.gold : tint < 0.8 ? C.amber : "#FFE9A8";
  if (kind === "dust") return tint < 0.5 ? C.amber : "#FFE7B0";
  return tint < 0.5 ? C.rift : tint < 0.82 ? C.gold : C.magenta;
};

/**
 * Shared Three.js voxel layer. All motion is driven by the passed frame
 * (deterministic, seek-safe). Every particle is a crisp 3D cube.
 */
export const Voxels: React.FC<{
  kind: VoxelKind;
  frame: number;       // local frame inside the scene
  opacity?: number;
  cameraZ?: number;
}> = ({ kind, frame, opacity = 1, cameraZ = 6 }) => {
  const ps = table(kind);
  const t = frame / 60;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}>
      <ThreeCanvas
        width={W}
        height={H}
        camera={{ fov: 48, position: [0, 0, cameraZ], near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true }}
        style={{ position: "absolute", inset: 0 }}
      >
        <ambientLight intensity={0.55} />
        <pointLight position={[0, 0, 3]} intensity={36} color={kind === "burst" || kind === "dust" ? C.amber : C.magenta} distance={20} />
        <directionalLight position={[4, 6, 8]} intensity={1.35} color="#ffffff" />

        {ps.map((p, i) => {
          if (kind === "rift") {
            // rising embers, swaying, drifting toward camera
            const y = ((p.y + t * (0.35 + p.tint * 0.9) + 4) % 6) - 2.4;
            const x = p.x + Math.sin(t * p.sp + p.phase) * 0.35;
            const z = (((p.z + t * (0.5 + p.tint * 0.8) + 3) % 5) - 2.5);
            const s = p.s * (0.8 + 0.5 * p.tint);
            return (
              <Cube
                key={i}
                position={[x, y, z]}
                size={[s, s, s]}
                color={paletteFor(kind, p.tint)}
                rotation={[p.rx + t * p.sp, p.ry + t * p.sp * 1.4, p.rz]}
                emissive={paletteFor(kind, p.tint)}
                emissiveIntensity={0.85}
                opacity={0.95}
              />
            );
          }
          if (kind === "shards") {
            // falling voxel shards + sideways drift
            const fall = ((p.y + 3 + 5 - ((t * (1.1 + p.tint * 1.6)) % 8) + 8) % 8) - 4;
            const x = p.x * 1.1 + Math.sin(t * 0.7 + p.phase) * 0.2;
            const s = p.s * 1.15;
            return (
              <Cube
                key={i}
                position={[x, fall, p.z]}
                size={[s * p.sx!, s * 1.5, s * p.sz!]}
                color={paletteFor(kind, p.tint)}
                rotation={[p.rx + t * p.sp * 1.8, p.ry + t * p.sp, p.rz + t * 0.8]}
                emissive={paletteFor(kind, p.tint)}
                emissiveIntensity={0.35}
                opacity={0.92}
              />
            );
          }
          if (kind === "monoliths") {
            // orbiting obsidian slabs + glowing magenta rune cores spinning closer
            const orbit = p.phase + t * (0.28 + p.tint * 0.22) * (i % 2 === 0 ? 1 : -1);
            const radius = 3.25 - Math.min(1.05, t * 0.085) + p.z * 0.26;
            const x = Math.cos(orbit) * radius * 1.35;
            const z = Math.sin(orbit) * radius * 0.7;
            const y = p.y * 0.42 + Math.sin(t * 0.9 + p.phase) * 0.25;
            const sx = 0.075 + p.tint * 0.09;
            const sy = 0.42 + p.sy! * 0.52;
            const sz = 0.24 + p.sz! * 0.3;
            const rotY = -orbit + Math.PI / 2 + Math.sin(t * 0.5 + p.phase) * 0.25;
            const core = paletteFor(kind, p.tint);
            const isRune = i % 3 === 0;
            return (
              <group key={i} position={[x, y, z]} rotation={[0.12 * Math.sin(t + p.phase), rotY, 0.22 * Math.cos(t * 0.6 + p.phase)]}>
                <mesh scale={[sx * 1.25, sy, sz * 1.15]}>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial
                    color={isRune ? C.rift : "#170E26"}
                    emissive={isRune ? C.magenta : C.rift}
                    emissiveIntensity={isRune ? 1.5 + 0.5 * Math.sin(t * 5 + p.phase) : 0.22}
                    metalness={0.65}
                    roughness={0.25}
                    flatShading
                    transparent
                    opacity={0.96}
                  />
                </mesh>
                {/* rune glyph strip on the front face */}
                <mesh position={[0, 0, sz * 0.58]}>
                  <boxGeometry args={[sx * 0.42, sy * 0.62, 0.03]} />
                  <meshStandardMaterial
                    color={C.magenta}
                    emissive={C.magenta}
                    emissiveIntensity={1.8 + 0.7 * Math.sin(t * 6 + p.phase * 2)}
                  />
                </mesh>
                <mesh position={[0, sy * 0.28, sz * 0.58]}>
                  <boxGeometry args={[sx * 0.36, sy * 0.08, 0.03]} />
                  <meshStandardMaterial color={core} emissive={core} emissiveIntensity={1.4} />
                </mesh>
                <mesh position={[0, -sy * 0.28, sz * 0.58]}>
                  <boxGeometry args={[sx * 0.36, sy * 0.08, 0.03]} />
                  <meshStandardMaterial color={core} emissive={core} emissiveIntensity={1.4} />
                </mesh>
              </group>
            );
          }
          if (kind === "burst") {
            // radial golden ember burst on the drop (frames 540-546 + tail)
            const dir = [p.x, p.y, p.z];
            const len = Math.max(0.2, Math.hypot(dir[0], dir[1], dir[2]));
            const speed = 2.6 + p.tint * 2.6;
            const travel = (1 - Math.exp(-t * 5.2)) * speed + t * 0.1;
            const x = (dir[0] / len) * travel * 2.0;
            const y = (dir[1] / len) * travel * 1.25;
            const z = -0.5 - p.tint * 1.7 - travel * 0.12;
            const s = p.s * (0.55 + p.tint * 0.55) * (0.6 + 0.4 * Math.exp(-t * 1.2));
            return (
              <Cube
                key={i}
                position={[x, y, z]}
                size={[s, s, s]}
                color={paletteFor(kind, p.tint)}
                rotation={[p.rx + t * p.sp * 4, p.ry + t * p.sp * 3, p.rz + t * p.sp * 2]}
                emissive={paletteFor(kind, p.tint)}
                emissiveIntensity={1.6}
                opacity={Math.max(0, 1 - t / 1.15)}
              />
            );
          }
          if (kind === "dust") {
            // warm floating square motes, very gentle drift
            const x = p.x * 1.1 + Math.sin(t * (0.25 + p.tint * 0.3) + p.phase) * 0.45;
            const y = ((p.y + t * (0.12 + p.tint * 0.24) + 3) % 5.2) - 2.4;
            const z = p.z * 0.55 - 1.4;
            const s = p.s * (0.62 + 0.22 * Math.sin(t * 1.2 + p.phase) + 0.2);
            return (
              <Cube
                key={i}
                position={[x, y, z]}
                size={[s, s, s]}
                color={paletteFor(kind, p.tint)}
                rotation={[p.rx + t * 0.5, p.ry + t * 0.4, p.rz]}
                emissive={paletteFor(kind, p.tint)}
                emissiveIntensity={1.1}
                opacity={0.5 + p.tint * 0.4}
              />
            );
          }
          // "end": slow drifting purple + gold square voxel embers
          const x = p.x + Math.sin(t * (0.35 + p.tint * 0.25) + p.phase) * 0.5;
          const y = ((p.y + t * (0.18 + p.tint * 0.3) + 3.4) % 5.6) - 2.7;
          const z = p.z * 0.9;
          const s = p.s * (0.85 + p.tint * 0.55);
          return (
            <Cube
              key={i}
              position={[x, y, z]}
              size={[s, s, s]}
              color={paletteFor(kind, p.tint)}
              rotation={[p.rx + t * p.sp * 0.9, p.ry + t * p.sp * 1.1, p.rz + t * p.sp * 0.5]}
              emissive={paletteFor(kind, p.tint)}
              emissiveIntensity={1.25}
              opacity={0.55 + p.tint * 0.4}
            />
          );
        })}
      </ThreeCanvas>
    </div>
  );
};

export const THREE_COLORS = { rift: C.rift, magenta: C.magenta, gold: C.gold, void: C.void };
export const _THREE = THREE;
