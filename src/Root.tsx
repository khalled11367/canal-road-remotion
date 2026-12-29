import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { KarthikTracedTest } from "./shots/KarthikTracedTest";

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
        id="KarthikTracedTest"
        component={KarthikTracedTest}
        durationInFrames={120}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
