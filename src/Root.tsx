import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { Shot01KarthikTest } from "./shots/Shot01KarthikTest";
import { KarthikWalkTest } from "./shots/KarthikWalkTest";

const MainVideo: React.FC = () => {
  return <AbsoluteFill style={{ backgroundColor: "#0b0f1b" }} />;
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={MainVideo}
        durationInFrames={90}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Shot01KarthikTest"
        component={Shot01KarthikTest}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="KarthikWalkTest"
        component={KarthikWalkTest}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
