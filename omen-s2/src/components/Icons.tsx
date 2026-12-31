import React from "react";

/**
 * Crisp 16x16 pixel-art icons rendered as SVG rects with crispEdges.
 * Each row is 16 characters; '.' is transparent.
 */

const EMERALD = [
  "................",
  "......gggg......",
  "....ggLLLLgg....",
  "...gLLWWLLLLg...",
  "..gLWWLLLLLLdg..",
  ".gLLWLLLLLLLddg.",
  ".gLLLLLLLLLLddg.",
  "gLLLLLLLLLLLdddg",
  "gLLLLLLLLLLLdddg",
  "gLLLLLLLLLLddddg",
  ".gLLLLLLLLddddg.",
  ".gLLLLLLLdddddg.",
  "..gLLLLLdddddg..",
  "...ggLdddddgg...",
  "....ggddddgg....",
  "......gggg......",
];
const EMERALD_PAL = { g: "#A7F3D0", L: "#34D399", W: "#D1FAE5", d: "#059669" };

const SKULL = [
  "................",
  "....ssssssss....",
  "..ssssssssssss..",
  ".ssssssssssssss.",
  ".ssssssssssssss.",
  ".ssssssssssssss.",
  ".sskkkssssskkks.",
  ".sskkkssssskkks.",
  ".sskkkssssskkks.",
  ".ssssssssssssss.",
  "..ssssskkkksss..",
  "..ssssskkkksss..",
  "...ssssssssss...",
  "....sksksksk....",
  "...ssssssssss...",
  "..sss.ssss.sss..",
];
const SKULL_PAL = {
  s: "#E5E7EB",
  k: "#111018",
  // crossed sword handles under the skull are drawn separately
};

const CROSSED_PAL = { b: "#93C5FD", W: "#F8FAFC", g: "#B45309" };

const ENDER_CHEST = [
  "................",
  ".dddddddddddddd.",
  ".dTTTTTTTTTTTTd.",
  ".dTllllTTtttttd.",
  ".dTlTTTTTTTTTtd.",
  ".dTlTTTTTTTTTtd.",
  ".dTlTTTTTTTTTtd.",
  ".dTTTTTGGTTTTTd.",
  ".dTTTTTGCTTTTTd.",
  ".dTTTTTGGTTTTTd.",
  ".dTtttttttttttd.",
  ".dTTTTTTTTTTTTd.",
  ".dTtttttttttttd.",
  ".dTTTTTTTTTTTTd.",
  ".dddddddddddddd.",
  "................",
];
const ENDER_PAL = {
  d: "#0B1F1C",
  T: "#134E4A",
  t: "#0F3B38",
  l: "#2DD4BF",
  G: "#F59E0B",
  C: "#FDE68A",
};

type IconDef = { rows: string[]; pal: Record<string, string>; extra?: "swords" };

const ICONS: Record<"emerald" | "skull" | "chest", IconDef> = {
  emerald: { rows: EMERALD, pal: EMERALD_PAL },
  skull: { rows: SKULL, pal: SKULL_PAL, extra: "swords" },
  chest: { rows: ENDER_CHEST, pal: ENDER_PAL },
};

export const PixelIcon: React.FC<{
  kind: "emerald" | "skull" | "chest";
  size?: number;
}> = ({ kind, size = 112 }) => {
  const def = ICONS[kind];
  const rects: React.ReactNode[] = [];
  let key = 0;
  if (def.extra === "swords") {
    // crossed swords behind the skull (pixel-aligned 16x16)
    for (const [r, c, col] of [
      [2, 2, CROSSED_PAL.b], [3, 3, CROSSED_PAL.b], [4, 4, CROSSED_PAL.b],
      [5, 5, CROSSED_PAL.b], [6, 6, CROSSED_PAL.W], [7, 7, CROSSED_PAL.W],
      [8, 8, CROSSED_PAL.W], [9, 9, CROSSED_PAL.W], [10, 10, CROSSED_PAL.b],
      [11, 11, CROSSED_PAL.b], [12, 12, CROSSED_PAL.b], [13, 13, CROSSED_PAL.g],
      [2, 13, CROSSED_PAL.b], [3, 12, CROSSED_PAL.b], [4, 11, CROSSED_PAL.b],
      [5, 10, CROSSED_PAL.b], [6, 9, CROSSED_PAL.W], [7, 8, CROSSED_PAL.W],
      [8, 7, CROSSED_PAL.W], [9, 6, CROSSED_PAL.W], [10, 5, CROSSED_PAL.b],
      [11, 4, CROSSED_PAL.b], [12, 3, CROSSED_PAL.b], [13, 2, CROSSED_PAL.g],
    ] as [number, number, string][]) {
      rects.push(<rect key={`x${key++}`} x={c} y={r} width={1} height={1} fill={col} />);
    }
  }
  def.rows.forEach((row, y) => {
    for (let x = 0; x < 16; x++) {
      const ch = row[x];
      if (ch === "." || !def.pal[ch]) continue;
      rects.push(<rect key={`p${key++}`} x={x} y={y} width={1} height={1} fill={def.pal[ch]} />);
    }
  });
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      style={{
        imageRendering: "pixelated",
        display: "block",
        filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.55))",
      }}
    >
      {rects}
    </svg>
  );
};
