import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Sfx } from "../coldframe-sound";
import { Bicycle } from "../components/Bicycle";
import {
  CanalWaterLayer,
  DistantPalmsLayer,
  RainAndRipples,
  SilverAnklet,
  TeaStall,
  TwilightSky,
  WetRoadLayer,
} from "../components/CanalEnvironment";
import { Karthik, type KarthikExpression } from "../components/Karthik";
import { getSceneFrameState, SCENE1_CONFIG } from "./canalRoadTimeline";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Natural 6-frame cartoon blink envelope (0 = open, 1 = fully shut). */
const getBlinkAmount = (frame: number, centers: readonly number[]): number => {
  for (const c of centers) {
    if (frame >= c - 2 && frame <= c + 3) {
      if (frame === c || frame === c + 1) return 1;
      if (frame === c - 1 || frame === c + 2) return 0.6;
      return 0.25;
    }
  }
  return 0;
};

/** Subtle layered CC0 SFX mapped exclusively to files that exist in public/sfx/. */
const SceneAudio: React.FC = () => {
  const { sfx } = SCENE1_CONFIG;
  return (
    <>
      {/* Subtle tungsten filament dip/recover ticks matching the hanging bulb flicker */}
      <Sfx role="toggle-off" at={sfx.bulbFlickerOff1} variant={0} volume={0.11} />
      <Sfx role="toggle-on" at={sfx.bulbFlickerOn1} variant={0} volume={0.1} />
      <Sfx role="toggle-off" at={sfx.bulbFlickerOff2} variant={0} volume={0.09} />
      <Sfx role="toggle-on" at={sfx.bulbFlickerOn2} variant={0} volume={0.09} />
      <Sfx role="toggle-off" at={sfx.bulbFlickerOff3} variant={0} volume={0.08} />
      <Sfx role="toggle-on" at={sfx.bulbFlickerOn3} variant={0} volume={0.08} />

      {/* Sparse muted wet puddle raindrop accents */}
      {sfx.puddleDrops.map((at, idx) => (
        <Sfx
          key={`drop-${at}`}
          role="drop"
          at={at}
          variant={idx % 3}
          volume={idx === 5 ? 0.14 : 0.1}
        />
      ))}

      {/* Soft air rush as Karthik enters frame and crosses through the warm stall pool */}
      <Sfx role="whoosh" at={sfx.enterWhoosh} variant={0} volume={0.16} />
      <Sfx role="whoosh" at={sfx.stallPassWhoosh} variant={1} volume={0.2} />

      {/* Light metallic glint chimes when the headlamp beam reveals the wet silver anklet */}
      <Sfx role="pop" at={sfx.ankletGlint1} variant={0} volume={0.26} rate={1.06} />
      <Sfx role="pop" at={sfx.ankletGlint2} variant={1} volume={0.17} rate={1.12} />

      {/* Subtle brake lever click & quiet tense realization thump */}
      <Sfx role="click-soft" at={sfx.brakeLeverClick} variant={1} volume={0.18} />
      <Sfx role="impact-soft" at={sfx.realizationSoftHit} variant={0} volume={0.24} />

      {/* Slowing bicycle freewheel coast ticks as Karthik stops pedaling */}
      {sfx.coastTicks.map((at, idx) => (
        <Sfx
          key={`tick-${at}`}
          role="tick"
          at={at}
          variant={idx % 2}
          volume={Math.max(0.06, 0.15 - idx * 0.014)}
        />
      ))}
    </>
  );
};

/** Frame-driven vector scene stage. */
const SceneStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const state = getSceneFrameState(frame);

  // Subtle natural blinks + startled eye widening spring when spotting the glint
  const blink = getBlinkAmount(frame, SCENE1_CONFIG.beats.blinkFrames);
  const widenSpring =
    frame >= SCENE1_CONFIG.beats.eyeWidenStart
      ? spring({
          frame: frame - SCENE1_CONFIG.beats.eyeWidenStart,
          fps,
          config: { damping: 16, stiffness: 125, mass: 0.9 },
        })
      : 0;
  const eyeWidening = Math.max(0, Math.min(1, widenSpring));

  const lookX = interpolate(frame, [260, 286], [1.6, 2.9], {
    ...CLAMP,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const lookY = interpolate(frame, [260, 286], [0.4, 2.6], {
    ...CLAMP,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const headPitchDeg = interpolate(frame, [260, 294], [1.5, 11.2], {
    ...CLAMP,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const expression: KarthikExpression =
    frame >= 282 ? "surprised" : frame >= 266 ? "alert" : "focused";

  // Tire spray tracks real forward speed
  const sprayIntensity = interpolate(state.speedPx, [1.5, 10.5], [0, 0.9], CLAMP);

  // Gentle fade-in over first 14 frames so cold open breathes cleanly
  const introOpacity = interpolate(frame, [0, 14], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#090D22", overflow: "hidden" }}>
      <svg
        width={SCENE1_CONFIG.width}
        height={SCENE1_CONFIG.height}
        viewBox={`0 0 ${SCENE1_CONFIG.width} ${SCENE1_CONFIG.height}`}
        style={{ display: "block", width: "100%", height: "100%", opacity: introOpacity }}
      >
        <defs>
          <radialGradient id="twilight-vignette" cx="50%" cy="52%" r="68%">
            <stop offset="56%" stopColor="#080B1A" stopOpacity={0} />
            <stop offset="100%" stopColor="#060814" stopOpacity={0.58} />
          </radialGradient>
        </defs>

        {/* Virtual camera container — mathematically clamped so edges never show */}
        <g
          transform={`translate(${state.cameraTx} ${state.cameraTy}) scale(${state.cameraScale})`}
        >
          {/* Layer 1: Deep indigo monsoon sky & drifting clouds */}
          <TwilightSky frame={frame} cameraWorldX={state.cameraWorldX} />

          {/* Layer 2: Distant swaying palm groves & utility poles */}
          <DistantPalmsLayer frame={frame} cameraWorldX={state.cameraWorldX} />

          {/* Layer 3: Shimmering canal water reflections & masonry parapet wall */}
          <CanalWaterLayer
            frame={frame}
            cameraWorldX={state.cameraWorldX}
            stallScreenX={state.stallScreenX}
            bulbFlicker={state.bulbFlicker}
          />

          {/* Layer 4: Far ambient rain streaks behind tea stall & cyclist */}
          <RainAndRipples
            frame={frame}
            cameraWorldX={state.cameraWorldX}
            stallScreenX={state.stallScreenX}
            bikeScreenX={state.bikeScreenX}
            bulbFlicker={state.bulbFlicker}
            layer="back"
          />

          {/* Layer 5: Mid-ground roadside Indian tea stall + flickering bulb pool */}
          <TeaStall
            x={state.stallScreenX}
            frame={frame}
            bulbFlicker={state.bulbFlicker}
          />

          {/* Layer 6: Wet tarmac road, puddles, lane markings, bike shadow & KM stone */}
          <WetRoadLayer
            cameraWorldX={state.cameraWorldX}
            stallScreenX={state.stallScreenX}
            bulbFlicker={state.bulbFlicker}
            bikeScreenX={state.bikeScreenX}
            shadowShiftX={state.shadowShiftX}
            shadowOpacity={state.shadowOpacity}
            headlampIntensity={state.headlampFocus}
          />

          {/* Layer 7: The clue — faint silver anklet glinting inside a rain puddle */}
          <SilverAnklet
            x={state.ankletScreenX}
            y={SCENE1_CONFIG.ankletScreenOffsetY}
            frame={frame}
            glint1={state.ankletGlint1}
            glint2={state.ankletGlint2}
          />

          {/* Layer 8: Hero cyclist & classic black bicycle (interleaved for true depth) */}
          <g transform={`translate(${state.bikeScreenX} ${SCENE1_CONFIG.tireGroundY})`}>
            <Karthik
              renderPass="far"
              crankAngleDeg={state.crankAngleDeg}
              pedalCadenceNorm={state.pedalCadenceNorm}
              rimLightAmount={state.rimLightAmount}
              animFrame={frame}
            />
            <Bicycle
              layer="back"
              wheelAngleDeg={state.wheelAngleDeg}
              crankAngleDeg={state.crankAngleDeg}
              sprayIntensity={sprayIntensity}
              sprayPhase={frame}
              rimLightAmount={state.rimLightAmount}
              headlampIntensity={state.headlampFocus}
              showHeadlampCone
              rearReflectorGlow={0.78}
              idPrefix="scene1-bike"
            />
            <Karthik
              renderPass="near"
              crankAngleDeg={state.crankAngleDeg}
              pedalCadenceNorm={state.pedalCadenceNorm}
              blink={blink}
              eyeWidening={eyeWidening}
              lookOffset={{ x: lookX, y: lookY }}
              expression={expression}
              headPitchDeg={headPitchDeg}
              rimLightAmount={state.rimLightAmount}
              animFrame={frame}
            />
            <Bicycle
              layer="front"
              wheelAngleDeg={state.wheelAngleDeg}
              crankAngleDeg={state.crankAngleDeg}
            />
          </g>

          {/* Layer 9: Mid/near angled rain streaks catching stall & headlamp + puddle ripples */}
          <RainAndRipples
            frame={frame}
            cameraWorldX={state.cameraWorldX}
            stallScreenX={state.stallScreenX}
            bikeScreenX={state.bikeScreenX}
            bulbFlicker={state.bulbFlicker}
            layer="front"
          />
        </g>

        {/* Subtle theatrical monsoon dusk vignette (stays fixed to viewport) */}
        <rect
          x={0}
          y={0}
          width={SCENE1_CONFIG.width}
          height={SCENE1_CONFIG.height}
          fill="url(#twilight-vignette)"
          pointerEvents="none"
        />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * "The Anklet on the Canal Road" — Scene 1 (12s, 1920x1080, 30fps, 360 frames).
 */
export const CanalRoadScene1: React.FC = () => {
  return (
    <>
      <SceneStage />
      <SceneAudio />
    </>
  );
};
