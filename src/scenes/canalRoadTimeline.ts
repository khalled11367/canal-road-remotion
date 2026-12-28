import { Easing, interpolate } from "remotion";

/**
 * Single source of truth for Scene 1 ("The Anklet on the Canal Road")
 * timing, world physics, camera cues, and synchronized SFX cue frames.
 */
export const SCENE1_CONFIG = {
  id: "CanalRoadScene1",
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 360,
  // Ground & vertical composition coordinates (in 1920x1080 world space)
  horizonY: 505,
  canalTopY: 575,
  canalWallY: 678,
  roadTopY: 716,
  roadBottomY: 1080,
  tireGroundY: 912,
  // World-space anchors (1 meter ≈ 200 px)
  stallWorldX: 1580,
  stallParallax: 0.86,
  ankletWorldX: 3775,
  ankletScreenOffsetY: 942,
  // Bicycle physical dimensions matching BIKE_GEOMETRY
  wheelRadius: 72,
  gearRatio: 0.43, // crank turns slightly under half a revolution per wheel turn
  // Story beat markers (frames)
  beats: {
    establishEnd: 90,
    trackEnd: 260,
    headlampEnterFrame: 58,
    stallPassFrame: 168,
    ankletSpotFrame: 262,
    slowDownStart: 256,
    slowDownEnd: 356,
    eyeWidenStart: 268,
    blinkFrames: [122, 206, 338] as readonly number[],
  },
  // Synchronized audio cues — mapped strictly to CC0 files in public/sfx/
  sfx: {
    // Subtle electrical dip/flicker on the tea-stall tungsten bulb
    bulbFlickerOff1: 29,
    bulbFlickerOn1: 36,
    bulbFlickerOff2: 67,
    bulbFlickerOn2: 71,
    bulbFlickerOff3: 158,
    bulbFlickerOn3: 163,
    // Faint rush as Karthik enters frame and passes beneath the stall awning
    enterWhoosh: 98,
    stallPassWhoosh: 168,
    // Light mechanical chain / freewheel coast ticks as he stops pedaling and coasts
    coastTicks: [278, 286, 295, 305, 316, 329, 344] as readonly number[],
    // Delicate metallic glint sparkle cues on the wet silver anklet
    ankletGlint1: 264,
    ankletGlint2: 326,
    // Soft muted low thump marking the tense realization beat
    realizationSoftHit: 271,
    // Quiet brake lever / wet puddle drip taps
    brakeLeverClick: 266,
    puddleDrops: [18, 54, 118, 194, 242, 309, 351] as readonly number[],
  },
} as const;

export type SceneFrameState = {
  readonly frame: number;
  readonly speedPx: number;
  readonly bikeWorldX: number;
  readonly cameraWorldX: number;
  readonly bikeScreenX: number;
  readonly stallScreenX: number;
  readonly ankletScreenX: number;
  readonly wheelAngleDeg: number;
  readonly crankAngleDeg: number;
  readonly pedalCadenceNorm: number; // 0 = coasting/stopped, 1 = full cruising
  readonly rimLightAmount: number; // 0..1 warm amber rim from tea-stall bulb
  readonly bulbFlicker: number; // 0.65..1.04 subtle filament flicker
  readonly shadowShiftX: number; // cast shadow offset driven by stall bulb angle
  readonly shadowOpacity: number;
  readonly headlampFocus: number; // subtle bump when shining onto wet tarmac/anklet
  readonly ankletGlint1: number; // 0..1 sharp flash
  readonly ankletGlint2: number; // 0..1 softer echo glint
  readonly rainHeadlampFactor: number;
  readonly cameraScale: number;
  readonly cameraTx: number;
  readonly cameraTy: number;
};

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Smooth cruising/braking velocity profile (px per frame). */
const getSpeedAtFrame = (frame: number): number => {
  if (frame <= SCENE1_CONFIG.beats.slowDownStart) {
    return 12.2;
  }
  return interpolate(
    frame,
    [SCENE1_CONFIG.beats.slowDownStart, 318, SCENE1_CONFIG.beats.slowDownEnd, 360],
    [12.2, 4.4, 1.05, 0.72],
    {
      ...CLAMP,
      easing: Easing.bezier(0.28, 0.04, 0.25, 1),
    },
  );
};

/**
 * Deterministic bulb flicker multiplier combining gentle ambient AC wobble
 * with three short, realistic tungsten filament dips aligned with SFX cues.
 */
const getBulbFlicker = (frame: number): number => {
  const ambient =
    0.96 +
    Math.sin(frame * 0.41) * 0.02 +
    Math.sin(frame * 1.13 + 0.7) * 0.015;

  const dip = (start: number, end: number, depth: number): number => {
    if (frame < start || frame > end) return 0;
    const mid = (start + end) * 0.5;
    const half = (end - start) * 0.5;
    return depth * Math.max(0, 1 - Math.abs(frame - mid) / Math.max(1, half));
  };

  const totalDip =
    dip(27, 36, 0.38) +
    dip(65, 72, 0.28) +
    dip(156, 163, 0.22) +
    dip(214, 219, 0.14);

  return Math.max(0.55, Math.min(1.04, ambient - totalDip));
};

/**
 * Clamps a virtual camera scale + focus point so the scaled 1920x1080 SVG
 * always covers the viewport completely with zero exposed edges.
 */
export const clampCameraTransform = (
  focusX: number,
  focusY: number,
  scale: number,
  width = SCENE1_CONFIG.width,
  height = SCENE1_CONFIG.height,
): { readonly tx: number; readonly ty: number } => {
  const safeScale = Math.max(1, scale);
  const rawTx = width * 0.5 - focusX * safeScale;
  const rawTy = height * 0.5 - focusY * safeScale;
  const minTx = width * (1 - safeScale);
  const minTy = height * (1 - safeScale);
  return {
    tx: Math.max(minTx, Math.min(0, rawTx)),
    ty: Math.max(minTy, Math.min(0, rawTy)),
  };
};

// Precompute cumulative distance & angles deterministically once at module load
// so wheels never slip, cranks stay locked to motion, and deceleration is C1-smooth.
const buildTimelineCache = (): readonly SceneFrameState[] => {
  const total = SCENE1_CONFIG.durationInFrames;
  const speeds: number[] = [];
  const cumDist: number[] = [0];

  for (let f = 0; f <= total; f++) {
    const s = getSpeedAtFrame(f);
    speeds.push(s);
    if (f > 0) {
      cumDist.push(cumDist[f - 1] + (speeds[f - 1] + s) * 0.5);
    }
  }

  // Anchor Karthik so he passes directly in front of the glowing tea stall at frame 168.
  const passDist = cumDist[SCENE1_CONFIG.beats.stallPassFrame];
  const baseBikeX = SCENE1_CONFIG.stallWorldX - passDist;

  // Separate crank distance: he actively pedals while cruising, then smoothly eases
  // out of pedaling around frame 270 into a poised coast as he spots the anklet.
  const crankAngles: number[] = [18];
  for (let f = 1; f <= total; f++) {
    const pedalFactor = interpolate(f, [260, 294], [1, 0], {
      ...CLAMP,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });
    const dDist = cumDist[f] - cumDist[f - 1];
    const dWheelDeg = (dDist / (2 * Math.PI * SCENE1_CONFIG.wheelRadius)) * 360;
    crankAngles.push(crankAngles[f - 1] + dWheelDeg * SCENE1_CONFIG.gearRatio * pedalFactor);
  }

  const states: SceneFrameState[] = [];

  for (let f = 0; f <= total; f++) {
    const dist = cumDist[f];
    const bikeWorldX = baseBikeX + dist;
    const speedPx = speeds[f];
    const wheelAngleDeg = (dist / (2 * Math.PI * SCENE1_CONFIG.wheelRadius)) * 360;
    const crankAngleDeg = crankAngles[f];
    const pedalCadenceNorm = interpolate(f, [258, 296], [1, 0], CLAMP);

    // Beat 1 establishing camera slowly pushes right along the wet canal road
    // framing the glowing tea stall, then transitions smoothly into tracking Karthik.
    const establishCamX = interpolate(f, [0, 90], [1230, 1295], {
      ...CLAMP,
      easing: Easing.inOut(Easing.cubic),
    });

    const leadOffset = interpolate(f, [90, 220, 260, 350], [150, 195, 225, 270], {
      ...CLAMP,
      easing: Easing.inOut(Easing.cubic),
    });
    const trackCamX = bikeWorldX + leadOffset;

    const trackBlend = interpolate(f, [72, 132], [0, 1], {
      ...CLAMP,
      easing: Easing.inOut(Easing.cubic),
    });
    const cameraWorldX = establishCamX * (1 - trackBlend) + trackCamX * trackBlend;

    const bikeScreenX = SCENE1_CONFIG.width * 0.5 + (bikeWorldX - cameraWorldX);
    const stallScreenX =
      SCENE1_CONFIG.width * 0.5 +
      (SCENE1_CONFIG.stallWorldX - cameraWorldX) * SCENE1_CONFIG.stallParallax;
    const ankletScreenX =
      SCENE1_CONFIG.width * 0.5 + (SCENE1_CONFIG.ankletWorldX - cameraWorldX);

    // Warm rim-light wraps onto Karthik based on actual screen-space distance to bulb
    const distToStall = Math.abs(bikeScreenX - stallScreenX);
    const bulbFlicker = getBulbFlicker(f);
    const rimLightAmount =
      interpolate(distToStall, [0, 190, 420], [1, 0.62, 0], {
        ...CLAMP,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      }) * bulbFlicker;

    // Ground cast shadow shifts opposite the hanging bulb
    const shadowShiftX = Math.max(
      -95,
      Math.min(95, (bikeScreenX - stallScreenX) * 0.24),
    );
    const shadowOpacity = interpolate(distToStall, [0, 220, 520], [0.56, 0.44, 0.32], CLAMP);

    // Camera zoom pacing across the three beats
    const establishZoom = interpolate(f, [0, 90], [1.0, 1.065], {
      ...CLAMP,
      easing: Easing.inOut(Easing.cubic),
    });
    const trackRelax = interpolate(f, [90, 180], [0, -0.025], {
      ...CLAMP,
      easing: Easing.inOut(Easing.cubic),
    });
    const suspensePush = interpolate(f, [252, 358], [0, 0.115], {
      ...CLAMP,
      easing: Easing.inOut(Easing.cubic),
    });
    const cameraScale = establishZoom + trackRelax + suspensePush;

    // Camera focal point gently pans from tea stall → Karthik → midway between Karthik & anklet
    const focusEstablishX = interpolate(f, [0, 90], [1160, 1210], CLAMP);
    const focusTrackX = bikeScreenX + 210;
    const focusSuspenseX = bikeScreenX * 0.46 + ankletScreenX * 0.54;

    const focusXMid =
      focusEstablishX * (1 - trackBlend) + focusTrackX * trackBlend;
    const suspenseBlend = interpolate(f, [255, 340], [0, 1], {
      ...CLAMP,
      easing: Easing.inOut(Easing.cubic),
    });
    const focusX = focusXMid * (1 - suspenseBlend) + focusSuspenseX * suspenseBlend;

    const focusY = interpolate(
      f,
      [0, 90, 180, 260, 358],
      [585, 610, 648, 670, 745],
      {
        ...CLAMP,
        easing: Easing.inOut(Easing.cubic),
      },
    );

    const { tx: cameraTx, ty: cameraTy } = clampCameraTransform(
      focusX,
      focusY,
      cameraScale,
    );

    // Two sharp silver glint pulses as the headlamp beam lands across the anklet
    const glintPulse = (peak: number, halfWidth: number): number => {
      const d = Math.abs(f - peak);
      if (d > halfWidth) return 0;
      const t = 1 - d / halfWidth;
      return t * t * (3 - 2 * t);
    };

    const ankletGlint1 = glintPulse(265, 13);
    const ankletGlint2 = glintPulse(327, 15) * 0.78;

    const headlampFocus = interpolate(f, [245, 290, 360], [0.95, 1.12, 1.05], CLAMP);

    states.push({
      frame: f,
      speedPx,
      bikeWorldX,
      cameraWorldX,
      bikeScreenX,
      stallScreenX,
      ankletScreenX,
      wheelAngleDeg,
      crankAngleDeg,
      pedalCadenceNorm,
      rimLightAmount,
      bulbFlicker,
      shadowShiftX,
      shadowOpacity,
      headlampFocus,
      ankletGlint1,
      ankletGlint2,
      rainHeadlampFactor: 1,
      cameraScale,
      cameraTx,
      cameraTy,
    });
  }

  return states;
};

const TIMELINE_CACHE = buildTimelineCache();

export const getSceneFrameState = (frame: number): SceneFrameState => {
  const clamped = Math.max(
    0,
    Math.min(SCENE1_CONFIG.durationInFrames, Math.round(frame)),
  );
  return TIMELINE_CACHE[clamped];
};
