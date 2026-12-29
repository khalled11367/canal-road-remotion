import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { VrmToonTest } from "./shots/VrmToonTest";
import { VrmMocapTest } from "./shots/VrmMocapTest";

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
        id="VrmToonTest"
        component={VrmToonTest}
        durationInFrames={120}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="VrmMocapTest"
        component={VrmMocapTest}
        durationInFrames={150}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
