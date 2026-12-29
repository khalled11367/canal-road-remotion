import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { CharAITest } from "./shots/CharAITest";
import { CharAIPropTest } from "./shots/CharAIPropTest";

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
        id="CharAITest"
        component={CharAITest}
        durationInFrames={240}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="CharAIPropTest"
        component={CharAIPropTest}
        durationInFrames={240}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
