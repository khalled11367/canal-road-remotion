import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { CanalRoadScene1 } from "./scenes/CanalRoadScene1";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CanalRoadScene1"
        component={CanalRoadScene1}
        durationInFrames={360}
        fps={30}
        width={1920}
        height={1080}
      />
      <MyComposition />
    </>
  );
};
