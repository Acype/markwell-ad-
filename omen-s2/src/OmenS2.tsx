import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { FONTS_WAIT } from "./fonts";
import { C, T, FPS } from "./theme";
import { Scene1, Scene2, Scene3, Scene4, Scene5, Scene6 } from "./scenes/Scenes";

// Block the first frame until all three Google fonts are loaded.
FONTS_WAIT.forEach((p) => p);

export const OmenS2: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: C.void, overflow: "hidden" }}>
      {/* Procedural 20.0 s score, frame-locked: 3.0/4.0/5.0 thuds, silence 8.7-9.0, drop 9.0, chime 17.0 */}
      <Audio src={staticFile("audio/omensmp-s2.wav")} />

      {frame < T.s2a && <Scene1 />}
      {frame >= T.s2a && frame < T.s3 && <Scene2 />}
      {frame >= T.s3 && frame < T.blackoutStart && <Scene3 />}

      {/* Frames 522-540: HARD CUT TO PURE BLACK + TOTAL AUDIO SILENCE */}
      {frame >= T.blackoutStart && frame < T.blackoutEnd && (
        <AbsoluteFill style={{ background: C.black }} />
      )}

      {frame >= T.drop && frame < T.s5 && <Scene4 />}
      {frame >= T.s5 && frame < T.s6 && <Scene5 />}
      {frame >= T.s6 && <Scene6 />}
    </AbsoluteFill>
  );
};

export const OMEN_CONFIG = { fps: FPS, width: 1920, height: 1080 };
