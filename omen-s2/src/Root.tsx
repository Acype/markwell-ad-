import React from "react";
import { Composition } from "remotion";
import { OmenS2 } from "./OmenS2";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="OmenSMPS2"
        component={OmenS2}
        durationInFrames={1200}
        fps={60}
        width={1920}
        height={1080}
      />
    </>
  );
};
