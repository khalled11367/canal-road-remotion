import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { KarthikActionsTest } from "./shots/KarthikActionsTest";
import { KarthikFiveSecDemo } from "./shots/KarthikFiveSecDemo";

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
        id="KarthikActionsTest"
        component={KarthikActionsTest}
        durationInFrames={900}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="KarthikFiveSecDemo"
        component={KarthikFiveSecDemo}
        durationInFrames={150}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
