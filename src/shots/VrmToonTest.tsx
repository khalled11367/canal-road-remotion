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
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { type VRM, VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";

type ShotSpec = {
  readonly cam: readonly [number, number, number];
  readonly look: readonly [number, number, number];
  readonly label: string;
};

const getShot = (t: number): ShotSpec => {
  if (t < 1.0) {
    return {
      cam: [1.05, 1.15, 3.35],
      look: [0, 0.92, 0],
      label: "1. FRONT 3/4 WALK + BLINK + LIP-SYNC",
    };
  }
  if (t < 2.0) {
    return {
      cam: [3.35, 1.05, 0.12],
      look: [0, 0.92, 0],
      label: "2. SIDE PROFILE WALK",
    };
  }
  if (t < 3.0) {
    return {
      cam: [0.65, 1.22, -3.25],
      look: [0, 0.92, 0],
      label: "3. BACK VIEW (WALKING AWAY)",
    };
  }
  return {
    cam: [-0.12, 1.46, 1.38],
    look: [-0.08, 1.38, 0],
    label: "4. CLOSE-UP: MTOON CEL FACE + 5-FINGER WAVE",
  };
};

const VrmSceneContent: React.FC<{
  readonly frame: number;
  readonly fps: number;
}> = ({ frame, fps }) => {
  const { camera } = useThree();
  const [vrm, setVrm] = useState<VRM | null>(null);
  const [handle] = useState(() => delayRender("Loading Seed-san.vrm"));
  const baseHipsY = useRef<number>(0.92);

  useEffect(() => {
    const loader = new GLTFLoader();
    loader.register((parser) => new VRMLoaderPlugin(parser));

    loader.load(
      staticFile("vrm/Seed-san.vrm"),
      (gltf) => {
        const loaded = gltf.userData.vrm as VRM | undefined;
        if (!loaded) {
          cancelRender(new Error("Loaded GLTF did not contain VRM data"));
          return;
        }
        VRMUtils.removeUnnecessaryVertices(gltf.scene);
        VRMUtils.combineSkeletons(gltf.scene);
        loaded.scene.traverse((obj) => {
          obj.frustumCulled = false;
        });
        const hips = loaded.humanoid.getNormalizedBoneNode("hips");
        if (hips) {
          baseHipsY.current = hips.position.y;
        }
        setVrm(loaded);
        continueRender(handle);
      },
      undefined,
      (err) => {
        cancelRender(err instanceof Error ? err : new Error(String(err)));
      },
    );
  }, [handle]);

  const t = frame / fps;
  const shot = getShot(t);
  const isWalking = t < 3.0;

  useLayoutEffect(() => {
    camera.position.set(shot.cam[0], shot.cam[1], shot.cam[2]);
    camera.lookAt(shot.look[0], shot.look[1], shot.look[2]);
    camera.updateMatrixWorld();

    if (!vrm) return;

    // 1. Walk cycle OR relaxed wave pose driven deterministically by frame/fps
    const phase = t * Math.PI * 2 * 1.45; // ~1.45 full strides/sec
    const legSwing = Math.sin(phase);
    const oppSwing = Math.sin(phase + Math.PI);

    const h = vrm.humanoid;
    const setRot = (
      bone: Parameters<typeof h.getNormalizedBoneNode>[0],
      x: number,
      y: number,
      z: number,
    ) => {
      const node = h.getNormalizedBoneNode(bone);
      if (!node) return;
      node.rotation.order = "YXZ";
      node.rotation.set(x, y, z);
    };

    const hips = h.getNormalizedBoneNode("hips");
    if (isWalking) {
      if (hips) {
        hips.position.y = baseHipsY.current + Math.abs(Math.cos(phase)) * 0.032 - 0.015;
        hips.rotation.set(0.03, Math.sin(phase) * 0.06, Math.cos(phase) * 0.02);
      }

      // Legs: negative X = forward (+Z), positive lowerLeg X = knee bend backward (-Z)!
      setRot("leftUpperLeg", legSwing * 0.44, 0, 0);
      setRot("leftLowerLeg", Math.max(0.04, -Math.sin(phase + 0.55) * 0.62 + 0.14), 0, 0);
      setRot("leftFoot", Math.max(-0.22, Math.sin(phase) * 0.18), 0, 0);

      setRot("rightUpperLeg", oppSwing * 0.44, 0, 0);
      setRot("rightLowerLeg", Math.max(0.04, -Math.sin(phase + Math.PI + 0.55) * 0.62 + 0.14), 0, 0);
      setRot("rightFoot", Math.max(-0.22, Math.sin(phase + Math.PI) * 0.18), 0, 0);

      // Opposite arm swing (leftUpperArm +X drops with -Z; rightUpperArm -X drops with +Z!)
      setRot("leftUpperArm", oppSwing * 0.34, 0, -1.24);
      setRot("leftLowerArm", 0, -0.18 - Math.max(0, -oppSwing) * 0.28, 0);
      setRot("rightUpperArm", legSwing * 0.34, 0, 1.24);
      setRot("rightLowerArm", 0, 0.18 + Math.max(0, -legSwing) * 0.28, 0);

      // Slight torso twist + relaxed neck/head
      setRot("spine", 0.04, -Math.sin(phase) * 0.08, 0);
      setRot("chest", 0.02, -Math.sin(phase) * 0.06, 0);
      setRot("head", Math.sin(phase * 2) * 0.025, 0, 0);
    } else {
      // Beat 4 (3.0–4.0 s): standing idle + happy 5-finger wave facing camera!
      const wt = t - 3.0;
      if (hips) {
        hips.position.y = baseHipsY.current;
        hips.rotation.set(0, -0.08, 0.02);
      }
      setRot("leftUpperLeg", 0, 0, -0.03);
      setRot("leftLowerLeg", 0.04, 0, 0);
      setRot("leftFoot", 0, 0, 0);
      setRot("rightUpperLeg", 0, 0, 0.03);
      setRot("rightLowerLeg", 0.04, 0, 0);
      setRot("rightFoot", 0, 0, 0);

      setRot("leftUpperArm", 0.05, 0, -1.26);
      setRot("leftLowerArm", 0, -0.18, 0);

      // Raise character's RIGHT arm (-X) cleanly beside face & wave side-to-side!
      setRot("rightUpperArm", -0.32, 0.12, -0.24);
      setRot("rightLowerArm", 0, 0.12, -1.18 + Math.sin(wt * 14) * 0.28);

      setRot("spine", 0, 0.05, -0.02);
      setRot("chest", 0, 0.05, 0);
      setRot("head", -0.04, 0.04, Math.sin(wt * 6) * 0.05);
    }

    // 2. Built-in VRM expressions: blinking, happy smile & lip-sync mouth vowels!
    const em = vrm.expressionManager;
    if (em) {
      const blinkWave =
        Math.abs(t - 0.55) < 0.09
          ? 1 - Math.abs(t - 0.55) / 0.09
          : Math.abs(t - 3.45) < 0.09
            ? 1 - Math.abs(t - 3.45) / 0.09
            : 0;
      em.setValue("blink", blinkWave);
      em.setValue("happy", t >= 3.0 ? 0.55 : 0.15);

      const talk = t < 1.0 || t >= 3.0 ? Math.max(0, Math.sin(t * 16)) : 0;
      em.setValue("aa", talk * 0.72);
      em.setValue("oh", t >= 3.2 && t <= 3.7 ? Math.max(0, Math.cos(t * 12)) * 0.4 : 0);
    }

    // Deterministic update (delta = 0 avoids cross-chunk physics mismatch!)
    vrm.update(0);
  }, [camera, isWalking, shot, t, vrm]);

  // Ground stripe scroll matching forward (+Z) walk speed!
  const scrollZ = isWalking ? (t * 1.45 * 0.95) % 0.6 : 0;

  return (
    <>
      <ambientLight intensity={0.85} color="#dbe5ff" />
      <directionalLight position={[2.5, 4.0, 3.0]} intensity={1.8} color="#fff1d8" />
      <directionalLight position={[-2.0, 2.5, -2.5]} intensity={0.75} color="#9db8f2" />

      {/* Ground plane with subtle moving planks so walking stride reads immediately */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshBasicMaterial color="#3c3f58" />
      </mesh>
      {Array.from({ length: 18 }).map((_, i) => {
        const z = -5.4 + i * 0.6 - scrollZ;
        return (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, z]}>
            <planeGeometry args={[10, 0.08]} />
            <meshBasicMaterial color="#555978" transparent opacity={0.45} />
          </mesh>
        );
      })}

      {/* VRM character */}
      {vrm && <primitive object={vrm.scene} />}
    </>
  );
};

export const VrmToonTest: React.FC = () => {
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
        camera={{ fov: 30, near: 0.1, far: 100, position: [1.05, 1.15, 3.35] }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      >
        <VrmSceneContent frame={frame} fps={fps} />
      </ThreeCanvas>

      {/* Clean corner shot indicator */}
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
