import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { type VRM, VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";
import {
  createVRMAnimationClip,
  type VRMAnimation,
  VRMAnimationLoaderPlugin,
} from "@pixiv/three-vrm-animation";

type LoadedAssets = {
  readonly vrm: VRM;
  readonly helloClip: THREE.AnimationClip;
  readonly greetClip: THREE.AnimationClip;
};

type ShotSpec = {
  readonly cam: readonly [number, number, number];
  readonly look: readonly [number, number, number];
  readonly clip: "hello" | "greet";
  readonly clipStart: number;
  readonly label: string;
};

const getShot = (t: number): ShotSpec => {
  if (t < 2.2) {
    return {
      cam: [-0.35, 1.3, -2.55], // hello.vrma faces -Z, so camera looks straight at her front!
      look: [0, 1.15, 0],
      clip: "hello",
      clipStart: 0.0,
      label: "1. HELLO.VRMA (REAL MOCAP · FRONT + OPEN EYES + LIP-SYNC)",
    };
  }
  return {
    cam: [-0.18, 1.36, 2.15], // pulled slightly back so full waving arm + 5-finger hand + face are centered!
    look: [0, 1.22, 0],
    clip: "greet",
    clipStart: 0.9, // jump straight into the wave beat of greeting2.vrma!
    label: "2. GREETING2.VRMA (FRONT · REAL MOCAP WAVE + HANDS + EYES)",
  };
};

const MocapSceneContent: React.FC<{
  readonly frame: number;
  readonly fps: number;
}> = ({ frame, fps }) => {
  const { camera } = useThree();
  const [assets, setAssets] = useState<LoadedAssets | null>(null);
  const [handle] = useState(() => delayRender("Loading VRM + VRMA mocap clips"));
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<{
    hello: THREE.AnimationAction;
    greet: THREE.AnimationAction;
  } | null>(null);

  useEffect(() => {
    const loadAll = async () => {
      const vrmLoader = new GLTFLoader();
      vrmLoader.register((parser) => new VRMLoaderPlugin(parser));

      const vrmaLoader = new GLTFLoader();
      vrmaLoader.register((parser) => new VRMAnimationLoaderPlugin(parser));

      const [vrmGltf, helloGltf, greetGltf] = await Promise.all([
        vrmLoader.loadAsync(staticFile("vrm/Seed-san.vrm")),
        vrmaLoader.loadAsync(staticFile("animations/hello.vrma")),
        vrmaLoader.loadAsync(staticFile("animations/greeting2.vrma")),
      ]);

      const vrm = vrmGltf.userData.vrm as VRM | undefined;
      const helloAnim = (helloGltf.userData.vrmAnimations as VRMAnimation[] | undefined)?.[0];
      const greetAnim = (greetGltf.userData.vrmAnimations as VRMAnimation[] | undefined)?.[0];

      if (!vrm || !helloAnim || !greetAnim) {
        throw new Error("Missing VRM or VRMA data in loaded files");
      }

      VRMUtils.removeUnnecessaryVertices(vrmGltf.scene);
      VRMUtils.combineSkeletons(vrmGltf.scene);
      vrm.scene.traverse((obj) => {
        obj.frustumCulled = false;
      });

      const helloClip = createVRMAnimationClip(helloAnim, vrm);
      const greetClip = createVRMAnimationClip(greetAnim, vrm);

      const mixer = new THREE.AnimationMixer(vrm.scene);
      const helloAction = mixer.clipAction(helloClip);
      const greetAction = mixer.clipAction(greetClip);
      helloAction.setLoop(THREE.LoopRepeat, Infinity);
      greetAction.setLoop(THREE.LoopRepeat, Infinity);

      mixerRef.current = mixer;
      actionsRef.current = { hello: helloAction, greet: greetAction };

      setAssets({ vrm, helloClip, greetClip });
      continueRender(handle);
    };

    loadAll().catch((err) => {
      cancelRender(err instanceof Error ? err : new Error(String(err)));
    });
  }, [handle]);

  const t = frame / fps;
  const shot = getShot(t);

  useLayoutEffect(() => {
    camera.position.set(shot.cam[0], shot.cam[1], shot.cam[2]);
    camera.lookAt(shot.look[0], shot.look[1], shot.look[2]);
    camera.updateMatrixWorld();

    if (!assets || !mixerRef.current || !actionsRef.current) return;

    const { vrm, helloClip, greetClip } = assets;
    const mixer = mixerRef.current;
    const { hello, greet } = actionsRef.current;

    // Activate only the active clip cleanly & seek deterministically!
    const isHello = shot.clip === "hello";
    const activeAction = isHello ? hello : greet;
    const inactiveAction = isHello ? greet : hello;
    const dur = Math.max(0.1, isHello ? helloClip.duration : greetClip.duration);
    const localT = ((t - shot.clipStart) % dur + dur) % dur;

    inactiveAction.stop();
    activeAction.reset();
    activeAction.enabled = true;
    activeAction.setEffectiveWeight(1);
    activeAction.play();
    mixer.setTime(localT);

    // Override facial expressions deterministically (OPEN eyes, subtle blink, natural lip-sync!)
    const em = vrm.expressionManager;
    if (em) {
      const blinkWave =
        Math.abs(t - 1.1) < 0.08
          ? 1 - Math.abs(t - 1.1) / 0.08
          : Math.abs(t - 3.3) < 0.08
            ? 1 - Math.abs(t - 3.3) / 0.08
            : 0;
      em.setValue("happy", 0.0);
      em.setValue("relaxed", 0.14); // gentle warm smile without shutting eyes!
      em.setValue("blink", blinkWave);
      em.setValue("aa", Math.max(0, Math.sin(t * 15)) * (t < 4.2 ? 0.52 : 0));
      em.setValue("ih", Math.max(0, Math.cos(t * 11)) * (t < 4.2 ? 0.25 : 0));
    }

    // Flush normalized humanoid bones to rendered mesh deterministically across parallel chunks
    vrm.update(0);
  }, [assets, camera, shot, t]);

  return (
    <>
      <ambientLight intensity={0.85} color="#dbe5ff" />
      <directionalLight position={[2.5, 4.0, 3.0]} intensity={1.85} color="#fff1d8" />
      <directionalLight position={[-2.0, 2.5, -2.5]} intensity={0.75} color="#9db8f2" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshBasicMaterial color="#3c3f58" />
      </mesh>
      {Array.from({ length: 16 }).map((_, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.002, -4.5 + i * 0.6]}
        >
          <planeGeometry args={[10, 0.07]} />
          <meshBasicMaterial color="#555978" transparent opacity={0.42} />
        </mesh>
      ))}

      {assets && <primitive object={assets.vrm.scene} />}
    </>
  );
};

export const VrmMocapTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const shot = getShot(frame / fps);

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #1b2442 0%, #313c63 58%, #594b5b 100%)",
        overflow: "hidden",
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 32, near: 0.1, far: 100, position: [0.45, 1.32, 2.35] }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      >
        <MocapSceneContent frame={frame} fps={fps} />
      </ThreeCanvas>

      <div
        style={{
          position: "absolute",
          top: 22,
          left: 26,
          zIndex: 10,
          backgroundColor: "rgba(12, 16, 30, 0.78)",
          color: "#ffe3a8",
          padding: "8px 16px",
          borderRadius: 8,
          fontFamily: "Segoe UI, sans-serif",
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: "0.05em",
        }}
      >
        {shot.label}
      </div>
    </AbsoluteFill>
  );
};
