import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { KARTHIK_COLORS as K, NIGHT_RAIN as P } from "../style/bible";
import {
  buildBoneEnvelope,
  buildLoomisHead,
  catmullRomPath,
  vLerp,
  type EnvelopeStation,
  type Vec2,
} from "../rig/anatomyMath";
import { KarthikHandRelaxedSide } from "../characters/karthik/KarthikHands";

/**
 * 2-bone analytical IK solver in screen space (+X forward/right, +Y down).
 * Guaranteed forward-bending knee (K.x >= line H->A) with smooth clamping (zero snapping!).
 */
const solveKneeForwardIK = (hip: Vec2, ankle: Vec2, l1: number, l2: number): Vec2 => {
  const dx = ankle.x - hip.x;
  const dy = ankle.y - hip.y;
  const rawDist = Math.hypot(dx, dy);
  const d = Math.max(0.05, Math.min(l1 + l2 - 0.04, rawDist));
  const base = Math.atan2(dx, dy); // 0 = straight down (+Y), + = forward (+X)
  const cosA = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const alpha = Math.acos(cosA);
  const theta = base + alpha; // strictly bends knee FORWARD (+X)!
  return {
    x: hip.x + Math.sin(theta) * l1,
    y: hip.y + Math.cos(theta) * l1,
  };
};

const smoothstep = (t: number): number => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Computes exact foot ankle offset + sneaker roll angle for a normalized phase p in [0, 1). */
const sampleFoot = (pRaw: number, H: number) => {
  const p = ((pRaw % 1) + 1) % 1;
  const stepX = 0.72 * H; // stride length = 1.44 * H per step (matches ground scroll speed!)
  const flatAnkleY = -0.34 * H;

  if (p < 0.6) {
    // STANCE PHASE (60%): foot moves linearly backward relative to body -> ZERO moonwalking!
    const u = p / 0.6;
    const x = lerp(stepX, -stepX, u);
    let y = flatAnkleY;
    let rot = 0;
    if (u < 0.14) {
      // Heel strike rolling cleanly flat onto sole (lifted to -0.39*H so rotated heel kisses y=0!)
      const k = u / 0.14;
      y = lerp(-0.39 * H, flatAnkleY, k);
      rot = lerp(-15, 0, k);
    } else if (u > 0.76) {
      // Heel lifts, rolling smoothly onto ball of foot for push-off
      const k = (u - 0.76) / 0.24;
      y = lerp(flatAnkleY, -0.43 * H, k);
      rot = lerp(0, 22, k);
    }
    return { x, y, rot };
  }

  // SWING PHASE (40%): subtle natural toe clearance (~0.18*H, NOT flamingo high-knee march!)
  const u = (p - 0.6) / 0.4;
  const x = lerp(-stepX, stepX, smoothstep(u));
  const lift = Math.sin(u * Math.PI);
  const y = lerp(-0.43 * H, -0.39 * H, u) - lift * 0.18 * H;
  let rot = 0;
  if (u < 0.45) {
    rot = lerp(22, 6, u / 0.45);
  } else {
    rot = lerp(6, -15, (u - 0.45) / 0.55);
  }
  return { x, y, rot };
};

/** Renders a single IK-driven side-profile leg + trouser cuff + grounded sneaker. */
const WalkLeg: React.FC<{
  readonly hip: Vec2;
  readonly ankle: Vec2;
  readonly footRotDeg: number;
  readonly H: number;
  readonly shaded: boolean;
  readonly clipId: string;
  readonly rimOpacity: number;
}> = ({ hip, ankle, footRotDeg, H, shaded, clipId, rimOpacity }) => {
  const l1 = 1.98 * H;
  const l2 = 1.56 * H;
  const knee = solveKneeForwardIK(hip, ankle, l1, l2);

  // Calf bulge strictly on BACK (-X = leftPts of downward leg), shin flatter on FRONT (+X)
  const stations: EnvelopeStation[] = [
    { pos: hip, rL: 0.34 * H, rR: 0.34 * H },
    { pos: vLerp(hip, knee, 0.28), rL: 0.33 * H, rR: 0.31 * H },
    { pos: vLerp(hip, knee, 0.65), rL: 0.25 * H, rR: 0.26 * H },
    { pos: knee, rL: 0.2 * H, rR: 0.22 * H },
    { pos: vLerp(knee, ankle, 0.28), rL: 0.275 * H, rR: 0.175 * H },
    { pos: vLerp(knee, ankle, 0.68), rL: 0.175 * H, rR: 0.145 * H },
    { pos: ankle, rL: 0.135 * H, rR: 0.13 * H },
  ];
  const env = buildBoneEnvelope(stations, true, true, 0.85);
  const shinAngle = Math.atan2(ankle.x - knee.x, ankle.y - knee.y) * (-180 / Math.PI);

  const upper = shaded ? "#191E2F" : "#252B3F";
  const toeCap = shaded ? "#B0BAC9" : "#DCE3EE";
  const sole = shaded ? "#C2CAD8" : "#EAEFF6";

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={env.d} />
        </clipPath>
      </defs>

      {/* Sneaker pivoting directly at ankle joint with exact flat sole 0.34*H below ankle */}
      <g transform={`translate(${ankle.x} ${ankle.y}) rotate(${footRotDeg.toFixed(2)})`}>
        <rect x={-0.1 * H} y={-0.06 * H} width={0.2 * H} height={0.18 * H} fill={shaded ? K.skinNightShadow : K.skin} />
        <path
          d={`M ${-0.22 * H} ${0.05 * H} C ${-0.28 * H} ${0.14 * H}, ${-0.28 * H} ${0.24 * H}, ${-0.25 * H} ${0.29 * H} L ${0.44 * H} ${0.29 * H} C ${0.46 * H} ${0.17 * H}, ${0.34 * H} ${0.11 * H}, ${0.14 * H} ${0.1 * H} L ${0.04 * H} ${0.03 * H} Z`}
          fill={upper}
        />
        <path d={`M ${0.28 * H} ${0.28 * H} Q ${0.42 * H} ${0.18 * H} ${0.44 * H} ${0.28 * H} Z`} fill={toeCap} />
        <path
          d={`M ${-0.26 * H} ${0.268 * H} L ${0.45 * H} ${0.268 * H} Q ${0.46 * H} ${0.34 * H} ${0.37 * H} ${0.34 * H} L ${-0.21 * H} ${0.34 * H} Q ${-0.26 * H} ${0.34 * H} ${-0.26 * H} ${0.268 * H} Z`}
          fill={sole}
        />
        <path
          d={`M ${0.06 * H} ${0.11 * H} L ${0.16 * H} ${0.1 * H} M ${0.1 * H} ${0.16 * H} L ${0.21 * H} ${0.15 * H}`}
          stroke={sole}
          strokeWidth={2.0}
          strokeLinecap="round"
        />
      </g>

      {/* IK trouser leg */}
      <path d={env.d} fill={shaded ? K.trouserShadow : K.trousers} />
      <g clipPath={`url(#${clipId})`}>
        {!shaded && (
          <path
            d={`M ${hip.x - H} ${hip.y - 0.3 * H} L ${hip.x - 0.04 * H} ${hip.y - 0.3 * H} L ${knee.x - 0.04 * H} ${knee.y} L ${ankle.x - 0.02 * H} ${ankle.y + 0.3 * H} L ${ankle.x - H} ${ankle.y + 0.3 * H} Z`}
            fill={K.trouserShadow}
            opacity={0.44}
          />
        )}
        {/* Subtle knee fold */}
        <path
          d={`M ${knee.x - 0.1 * H} ${knee.y} Q ${knee.x + 0.04 * H} ${knee.y + 0.05 * H} ${knee.x + 0.16 * H} ${knee.y - 0.01 * H}`}
          fill="none"
          stroke={K.trouserShadow}
          strokeWidth={2.0}
          strokeLinecap="round"
          opacity={0.62}
        />
      </g>

      {/* Crisp folded trouser ankle cuff wrapping right above shoe */}
      <g transform={`translate(${ankle.x} ${ankle.y}) rotate(${shinAngle.toFixed(1)})`}>
        <rect
          x={-0.15 * H}
          y={-0.06 * H}
          width={0.3 * H}
          height={0.14 * H}
          rx={0.04 * H}
          fill={shaded ? K.trouserShadow : K.trousers}
        />
        <line
          x1={-0.13 * H}
          y1={0.03 * H}
          x2={0.13 * H}
          y2={0.03 * H}
          stroke="#0C1120"
          strokeWidth={1.6}
          opacity={0.58}
        />
      </g>

      {/* Warm lantern edge rim along front-most leg */}
      {!shaded && rimOpacity > 0.02 && (
        <path
          d={`M ${hip.x + 0.25 * H} ${hip.y + 0.3 * H} Q ${knee.x + 0.22 * H} ${knee.y} ${ankle.x + 0.13 * H} ${ankle.y - 0.06 * H}`}
          fill="none"
          stroke={K.rimWarm}
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={rimOpacity * 0.56}
        />
      )}
    </g>
  );
};

/** Renders a single side-profile swinging arm with inward-facing KarthikHandRelaxedSide! */
const WalkArm: React.FC<{
  readonly shoulder: Vec2;
  readonly shDeg: number; // + = back (-X), - = forward (+X)
  readonly elRelDeg: number; // strictly <= 0 (forward bend only!)
  readonly wrRelDeg: number;
  readonly H: number;
  readonly shaded: boolean;
  readonly rimOpacity: number;
}> = ({ shoulder, shDeg, elRelDeg, wrRelDeg, H, shaded, rimOpacity }) => {
  const uLen = 1.42 * H;
  const fLen = 1.12 * H;
  const handScale = (0.8 * H) / 186;

  // Compute exact shoulder -> elbow -> wrist positions for smooth 2-pass seamless bone envelope
  const shRad = (-shDeg * Math.PI) / 180; // -shDeg -> +X forward!
  const el: Vec2 = {
    x: shoulder.x + Math.sin(shRad) * uLen,
    y: shoulder.y + Math.cos(shRad) * uLen,
  };
  const fRad = (-(shDeg + elRelDeg) * Math.PI) / 180;
  const wr: Vec2 = {
    x: el.x + Math.sin(fRad) * fLen,
    y: el.y + Math.cos(fRad) * fLen,
  };

  const skinStations: EnvelopeStation[] = [
    { pos: vLerp(shoulder, el, 0.28), rL: 0.22 * H, rR: 0.22 * H },
    { pos: vLerp(shoulder, el, 0.62), rL: 0.2 * H, rR: 0.2 * H },
    { pos: el, rL: 0.175 * H, rR: 0.175 * H },
    { pos: vLerp(el, wr, 0.34), rL: 0.185 * H, rR: 0.185 * H },
    { pos: wr, rL: 0.125 * H, rR: 0.125 * H },
  ];
  const armEnv = buildBoneEnvelope(skinStations, false, true, 0.85);
  const handAngle = shDeg + elRelDeg + wrRelDeg;

  const sleeveD = catmullRomPath(
    [
      { x: -0.22 * H, y: -0.06 * H },
      { x: 0, y: -0.14 * H },
      { x: 0.22 * H, y: -0.06 * H },
      { x: 0.26 * H, y: 0.72 * H },
      { x: -0.26 * H, y: 0.72 * H },
    ],
    true,
    0.72,
  );

  return (
    <g>
      {/* Inward-facing relaxed hand pivoting smoothly at wrist! */}
      <g transform={`translate(${wr.x} ${wr.y}) rotate(${handAngle.toFixed(1)})`} opacity={shaded ? 0.78 : 1}>
        <KarthikHandRelaxedSide scale={handScale} rimWarmOpacity={shaded ? 0 : rimOpacity * 0.72} />
      </g>

      {/* Seamless bone-envelope bare arm */}
      <path d={armEnv.d} fill={K.skin} />
      {shaded ? (
        <path d={armEnv.d} fill={K.skinNightShadow} opacity={0.44} />
      ) : (
        <path
          d={catmullRomPath(armEnv.leftPts, false, 0.85)}
          fill="none"
          stroke={K.skinNightShadow}
          strokeWidth={0.14 * H}
          strokeLinecap="round"
          opacity={0.3}
        />
      )}
      {!shaded && rimOpacity > 0.02 && (
        <path
          d={catmullRomPath(armEnv.rightPts.slice(1), false, 0.85)}
          fill="none"
          stroke={K.rimWarm}
          strokeWidth={2.0}
          strokeLinecap="round"
          opacity={rimOpacity * 0.72}
        />
      )}

      {/* Sloped relaxed short sleeve rotating cleanly with upper arm */}
      <g transform={`translate(${shoulder.x} ${shoulder.y}) rotate(${shDeg.toFixed(1)})`}>
        <path d={sleeveD} fill={shaded ? K.shirtShadow : K.shirt} />
        <line x1={-0.24 * H} y1={0.62 * H} x2={0.24 * H} y2={0.62 * H} stroke={K.shirtFold} strokeWidth={1.8} opacity={0.5} />
        {!shaded && rimOpacity > 0.02 && (
          <path
            d={`M ${0.1 * H} ${-0.1 * H} Q ${0.24 * H} ${0.24 * H} ${0.24 * H} ${0.68 * H}`}
            fill="none"
            stroke={K.rimWarm}
            strokeWidth={2.0}
            strokeLinecap="round"
            opacity={rimOpacity * 0.75}
          />
        )}
      </g>
    </g>
  );
};

/** Renders Karthik's locked Loomis side-profile head with subtle blink & rounded occipital hair. */
const WalkHead: React.FC<{
  readonly H: number;
  readonly blink: number;
  readonly rimOpacity: number;
}> = ({ H, blink, rimOpacity }) => {
  const hd = buildLoomisHead(H, "side");
  const { sphereR: sr, sphereCenter } = hd;
  const hairPts = [
    { x: -sr * 0.72, y: hd.noseBaseY + 0.08 * H },
    { x: -sr * 1.12, y: hd.noseBaseY - 0.16 * H },
    { x: -sr * 1.2, y: hd.browY - 0.08 * H },
    { x: -sr * 1.02, y: hd.hairlineY - 0.16 * H },
    { x: -sr * 0.56, y: sphereCenter.y - sr * 1.04 },
    { x: sr * 0.16, y: sphereCenter.y - sr * 1.16 },
    { x: sr * 0.68, y: sphereCenter.y - sr * 0.8 },
    { x: sr * 0.82, y: hd.hairlineY - 0.04 * H },
    { x: sr * 0.86, y: hd.hairlineY + 0.08 * H },
    { x: sr * 0.54, y: hd.hairlineY + 0.03 * H },
    { x: sr * 0.22, y: hd.hairlineY + 0.09 * H },
    { x: -sr * 0.16, y: hd.hairlineY + 0.02 * H },
    { x: -sr * 0.44, y: hd.browY + 0.14 * H },
    { x: -sr * 0.58, y: hd.noseBaseY - 0.04 * H },
  ];
  const hairOuter = catmullRomPath(hairPts, true, 0.78);
  const e = hd.leftEye!;

  return (
    <g>
      <defs>
        <clipPath id="wk-face-clip">
          <path d={hd.facePath} />
        </clipPath>
        <clipPath id="wk-hair-clip">
          <path d={hairOuter} />
        </clipPath>
      </defs>

      <circle cx={sphereCenter.x - 0.12 * H} cy={sphereCenter.y - 0.06 * H} r={sr * 1.04} fill={K.hair} />
      <path d={hd.facePath} fill={K.skin} />

      <g clipPath="url(#wk-face-clip)">
        <path
          d={`M ${-H} ${-H} L ${hd.centerLineX - 0.14 * H} ${-H} C ${hd.centerLineX - 0.12 * H} ${hd.browY}, ${hd.centerLineX - 0.14 * H} ${hd.noseBaseY}, ${hd.centerLineX - 0.02 * H} ${hd.chinY + 0.1 * H} L ${-H} ${hd.chinY + 0.1 * H} Z`}
          fill={K.skinNightShadow}
          opacity={0.28}
        />
        <rect x={-H} y={-H} width={2 * H} height={hd.hairlineY + 0.12 * H + H} fill={K.skinNightDeep} opacity={0.26} />

        {/* Side almond eye with natural blink */}
        <g transform={`translate(${e.cx} ${e.cy}) scale(1 ${(1 - blink * 0.92).toFixed(3)})`}>
          <path
            d={`M ${-e.rx * 0.9} 0 Q ${e.rx * 0.1} ${-e.ry * 0.95} ${e.rx * 1.08} ${-e.ry * 0.25} Q ${e.rx * 0.3} ${e.ry * 0.72} ${-e.rx * 0.9} 0 Z`}
            fill={K.sclera}
          />
          <ellipse cx={e.rx * 0.62} cy={0} rx={e.ry * 0.42} ry={e.ry * 0.64} fill={K.iris} />
          <ellipse cx={e.rx * 0.7} cy={0} rx={e.ry * 0.22} ry={e.ry * 0.34} fill={K.pupil} />
          <circle cx={e.rx * 0.76} cy={-e.ry * 0.2} r={e.ry * 0.16} fill="#FFF8EA" />
          <path
            d={`M ${-e.rx * 0.98} -0.5 Q ${e.rx * 0.15} ${-e.ry * 1.15} ${e.rx * 1.14} ${-e.ry * 0.32}`}
            fill="none"
            stroke={K.hair}
            strokeWidth={0.028 * H}
            strokeLinecap="round"
          />
        </g>

        {hd.browL && (
          <path
            d={`M ${hd.browL[0].x} ${hd.browL[0].y} Q ${hd.browL[1].x} ${hd.browL[1].y} ${hd.browL[2].x} ${hd.browL[2].y}`}
            fill="none"
            stroke={K.hair}
            strokeWidth={0.035 * H}
            strokeLinecap="round"
          />
        )}
        <path
          d={`M ${hd.mouthCenter.x - 0.075 * H} ${hd.mouthCenter.y + 0.01 * H} Q ${hd.mouthCenter.x - 0.01 * H} ${hd.mouthCenter.y + 0.015 * H} ${hd.mouthCenter.x + 0.02 * H} ${hd.mouthCenter.y}`}
          fill="none"
          stroke={K.skinCrease}
          strokeWidth={1.9}
          strokeLinecap="round"
        />
      </g>

      <ellipse cx={hd.earCenter.x} cy={hd.earCenter.y} rx={hd.earR.rx} ry={hd.earR.ry} fill={K.skin} />
      <path
        d={`M ${hd.earCenter.x - hd.earR.rx * 0.2} ${hd.earCenter.y - hd.earR.ry * 0.45} Q ${hd.earCenter.x - hd.earR.rx * 0.55} ${hd.earCenter.y} ${hd.earCenter.x} ${hd.earCenter.y + hd.earR.ry * 0.42}`}
        fill="none"
        stroke={K.skinNightDeep}
        strokeWidth={1.8}
        strokeLinecap="round"
        opacity={0.56}
      />

      <path d={hairOuter} fill={K.hair} />
      <g clipPath="url(#wk-hair-clip)">
        <path
          d={`M ${sphereCenter.x - sr * 0.72} ${sphereCenter.y - sr * 0.44} Q ${sphereCenter.x - sr * 0.04} ${sphereCenter.y - sr * 0.92} ${sphereCenter.x + sr * 0.56} ${sphereCenter.y - sr * 0.56}`}
          fill="none"
          stroke={K.hairStrandNight}
          strokeWidth={1.7}
          strokeLinecap="round"
          opacity={0.72}
        />
        <path
          d={catmullRomPath(hairPts.slice(5, 8), false, 0.78)}
          fill="none"
          stroke={K.rimWarm}
          strokeWidth={2.4}
          strokeLinecap="round"
          opacity={0.3 + rimOpacity * 0.65}
        />
        <path
          d={catmullRomPath(hairPts.slice(2, 5), false, 0.78)}
          fill="none"
          stroke={K.rimCool}
          strokeWidth={2.0}
          strokeLinecap="round"
          opacity={0.52}
        />
      </g>
    </g>
  );
};

/** Full 4-second (120f @ 30fps, 3 exact walk cycles) smooth Side-Profile Walk Cycle test on Canal Road. */
export const KarthikWalkTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const H = 104;
  const floorY = 918;
  const charX = 960;

  // 40 frames per full 2-step walk cycle -> 120 frames = 3 EXACT seamless cycles!
  const cycleFrames = 40;
  const phase = (frame % cycleFrames) / cycleFrames;
  const stepX = 0.72 * H;
  // Exact ground speed matched to stance phase (2 * stepX over 60% of cycleFrames -> ZERO moonwalking!)
  const scrollSpeed = (2 * stepX) / (0.6 * cycleFrames);
  const worldScroll = frame * scrollSpeed;

  // Dynamic hip bob at TRUE standing height (l1+l2 = 3.54*H -> 3.66-0.34 = 3.32*H, max 3.44*H < 3.54*H!)
  // Cures the crouching knee-walk completely while keeping knees naturally soft at passing!
  const bobWave = Math.cos((phase - 0.38) * Math.PI * 4); // +1 highest, -1 lowest
  const hipY = -3.66 * H - bobWave * 0.1 * H;

  // Feet strictly in ground-floor world relative to charX
  const nearFoot = sampleFoot(phase, H);
  const farFoot = sampleFoot(phase + 0.5, H);

  // Hip anchor subtly shifts with lean
  const nearHip: Vec2 = { x: 0.02 * H, y: hipY };
  const farHip: Vec2 = { x: -0.02 * H, y: hipY };

  // Opposite arm swing — natural relaxed street stroll (no reaching-for-doorknob -60° forearm!)
  const nearArmWave = Math.cos(phase * Math.PI * 2); // +1 at t=0 (near leg forward -> near arm BACK!)
  const nearShDeg = nearArmWave * 18;
  const nearElDeg = -6 - Math.max(0, -nearArmWave) * 12;
  const nearWrDeg = nearArmWave * 4;

  const farArmWave = -nearArmWave;
  const farShDeg = farArmWave * 18;
  const farElDeg = -6 - Math.max(0, -farArmWave) * 12;
  const farWrDeg = farArmWave * 4;

  // Subtle confident torso pitch & soft head lag
  const torsoLeanDeg = 2.8 + Math.sin(phase * Math.PI * 4) * 1.1;
  const headLagNod = Math.cos((phase - 0.44) * Math.PI * 4) * 1.4;
  const bagSwayDeg = 2.5 + Math.sin((phase - 0.15) * Math.PI * 4) * 3.5;

  // Natural eye blinks around f34 and f94
  const getBlink = (f: number, center: number) => {
    const d = Math.abs(f - center);
    return d < 4 ? 1 - d / 4 : 0;
  };
  const blink = Math.max(getBlink(frame, 34), getBlink(frame, 94));

  // Offset roadside streetlamps (+460 px) so frame 0 isn't pierced behind Karthik's head!
  const lampSpacing = 980;
  const lampOffsetWorld = worldScroll + 460;
  const lampScroll = ((lampOffsetWorld % lampSpacing) + lampSpacing) % lampSpacing;
  const nearestLampDist = Math.abs((((charX + lampScroll) + lampSpacing * 0.5) % lampSpacing) - lampSpacing * 0.5);
  const rimOpacity = Math.max(0.32, 1 - Math.min(1, nearestLampDist / 480));

  const torsoPts: Vec2[] = [
    { x: -0.16 * H, y: -2.38 * H },
    { x: -0.34 * H, y: -2.02 * H },
    { x: -0.39 * H, y: -1.62 * H },
    { x: -0.26 * H, y: -0.7 * H },
    { x: -0.33 * H, y: 0.04 * H },
    { x: 0.04 * H, y: 0.09 * H },
    { x: 0.34 * H, y: 0.04 * H },
    { x: 0.31 * H, y: -0.66 * H },
    { x: 0.43 * H, y: -1.64 * H },
    { x: 0.25 * H, y: -2.1 * H },
    { x: 0.08 * H, y: -2.36 * H },
  ];
  const torsoD = catmullRomPath(torsoPts, true, 0.78);
  const shoulderPivot: Vec2 = { x: -0.06 * H, y: -2.1 * H };
  const headPivot: Vec2 = { x: 0.06 * H, y: -2.98 * H };

  // Parallax elements
  const bgTreeOffset = -(worldScroll * 0.32) % 640;
  const midHouseOffset = -(worldScroll * 0.55) % 920;
  const pebbleOffset = -(worldScroll % 320);

  return (
    <AbsoluteFill style={{ backgroundColor: P.skyTop }}>
      <svg xmlns="http://www.w3.org/2000/svg" width={1920} height={1080} viewBox="0 0 1920 1080" style={{ display: "block" }}>
        <defs>
          <linearGradient id="wk-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={P.skyTop} />
            <stop offset="55%" stopColor={P.skyMid} />
            <stop offset="100%" stopColor={P.skyBottom} />
          </linearGradient>
          <radialGradient id="wk-lamp-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF2CB" stopOpacity="0.92" />
            <stop offset="22%" stopColor={P.accentLight} stopOpacity="0.46" />
            <stop offset="60%" stopColor={P.accentGlow} stopOpacity="0.12" />
            <stop offset="100%" stopColor={P.accentGlow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="wk-lamp-cone" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor={P.accentLight} stopOpacity="0.2" />
            <stop offset="100%" stopColor={P.accentGlow} stopOpacity="0" />
          </linearGradient>
          <clipPath id="wk-torso-clip">
            <path d={torsoD} />
          </clipPath>
        </defs>

        {/* LAYER 1: Evening Sky & Crescent Moon */}
        <rect x={0} y={0} width={1920} height={1080} fill="url(#wk-sky)" />
        <g opacity={0.85}>
          <circle cx={280} cy={176} r={50} fill="#D5E3FF" opacity={0.08} />
          <path d="M 288 144 C 262 150, 252 178, 266 200 C 276 216, 298 218, 312 208 C 288 212, 272 194, 274 172 C 276 158, 282 150, 288 144 Z" fill="#E8EEFF" opacity={0.8} />
        </g>

        {/* Subtle stars */}
        {[
          [160, 120], [420, 90], [640, 145], [880, 110], [1120, 130], [1360, 95],
          [1610, 150], [1780, 115], [520, 210], [1020, 220], [1480, 200],
        ].map(([sx, sy], i) => (
          <circle key={i} cx={sx} cy={sy} r={2.0} fill={P.starColor} opacity={0.45 + 0.3 * Math.sin(t * 2 + i)} />
        ))}

        {/* LAYER 2: Slow-Parallax Distant Trees, Houses & Canal Road */}
        <g opacity={0.9}>
          {[-1, 0, 1, 2, 3, 4].map((idx) => {
            const tx = bgTreeOffset + idx * 640;
            return (
              <g key={idx} transform={`translate(${tx} 560)`}>
                <ellipse cx={160} cy={70} rx={170} ry={110} fill={P.foliageFar} />
                <ellipse cx={300} cy={110} rx={130} ry={85} fill={P.foliageFar} />
                <rect x={148} y={130} width={24} height={130} fill={P.foliageFar} />
              </g>
            );
          })}
        </g>

        <g opacity={0.85}>
          {[-1, 0, 1, 2, 3].map((idx) => {
            const hx = midHouseOffset + idx * 920;
            return (
              <g key={idx} transform={`translate(${hx} 620)`}>
                <polygon points="0,80 120,14 240,80" fill="#182038" />
                <rect x={20} y={80} width={200} height={110} fill="#1D2642" />
                <rect x={88} y={108} width={22} height={26} rx={3} fill="#FFD07A" opacity={0.62} />
                <rect x={122} y={108} width={22} height={26} rx={3} fill="#FFD07A" opacity={0.5} />
              </g>
            );
          })}
        </g>

        {/* Ground road surface */}
        <rect x={0} y={805} width={1920} height={275} fill={P.groundFar} />
        <rect x={0} y={860} width={1920} height={220} fill={P.ground} />
        <line x1={0} y1={918} x2={1920} y2={918} stroke="#4B4B75" strokeWidth={2} opacity={0.5} />

        {/* Exact ground-locked scrolling pebbles & furrow ticks (proves ZERO moonwalking!) */}
        {Array.from({ length: 8 }).map((_, idx) => {
          const px = pebbleOffset + idx * 320;
          return (
            <g key={idx}>
              <ellipse cx={px + 60} cy={922} rx={18} ry={4} fill="#212340" opacity={0.65} />
              <ellipse cx={px + 200} cy={938} rx={11} ry={3.5} fill="#252748" opacity={0.55} />
              <line x1={px + 110} y1={918} x2={px + 150} y2={918} stroke="#595B88" strokeWidth={2.5} opacity={0.45} />
              <ellipse cx={px + 260} cy={978} rx={22} ry={5} fill="#212340" opacity={0.5} />
            </g>
          );
        })}

        {/* Scrolling roadside streetlamps (offset +460 so pole frames Karthik cleanly at f=0!) */}
        {[-1, 0, 1, 2, 3].map((idx) => {
          const lx = -(lampOffsetWorld % lampSpacing) + idx * lampSpacing;
          return (
            <g key={idx} transform={`translate(${lx} 0)`}>
              <polygon points="0,330 -180,960 180,960" fill="url(#wk-lamp-cone)" />
              <circle cx={0} cy={312} r={220} fill="url(#wk-lamp-halo)" />
              <rect x={-7} y={322} width={14} height={596} fill="#181F36" />
              <path d="M -22 308 L 0 288 L 22 308 Z" fill="#232844" />
              <rect x={-14} y={308} width={28} height={32} rx={4} fill="#FFF3CF" />
            </g>
          );
        })}

        {/* Soft ground contact shadow directly under Karthik */}
        <ellipse cx={charX} cy={floorY + 2} rx={104 + bobWave * 10} ry={9} fill="#080D1B" opacity={0.34} />

        {/* ============ LAYER 3: WALKING KARTHIK ============ */}
        <g transform={`translate(${charX} ${floorY})`}>
          {/* Far arm behind torso */}
          <g transform={`translate(0 ${hipY}) rotate(${torsoLeanDeg.toFixed(2)}) translate(0 ${-hipY})`}>
            <WalkArm
              shoulder={{ x: shoulderPivot.x + 0.06 * H, y: hipY + shoulderPivot.y }}
              shDeg={farShDeg}
              elRelDeg={farElDeg}
              wrRelDeg={farWrDeg}
              H={H}
              shaded
              rimOpacity={0}
            />
          </g>

          {/* Far leg behind pelvis */}
          <WalkLeg hip={farHip} ankle={{ x: farFoot.x, y: farFoot.y }} footRotDeg={farFoot.rot} H={H} shaded clipId="wk-far-leg" rimOpacity={0} />

          {/* Pelvis bridge */}
          <path d={`M ${-0.32 * H} ${hipY - 0.1 * H} L ${0.32 * H} ${hipY - 0.1 * H} L ${0.32 * H} ${hipY + 0.24 * H} Q 0 ${hipY + 0.34 * H} ${-0.32 * H} ${hipY + 0.24 * H} Z`} fill={K.trousers} />

          {/* Near leg in front of pelvis */}
          <WalkLeg hip={nearHip} ankle={{ x: nearFoot.x, y: nearFoot.y }} footRotDeg={nearFoot.rot} H={H} shaded={false} clipId="wk-near-leg" rimOpacity={rimOpacity} />

          {/* Upper body pivoting with gentle natural walk lean */}
          <g transform={`translate(0 ${hipY}) rotate(${torsoLeanDeg.toFixed(2)})`}>
            {/* Neck */}
            <path d={`M ${-0.14 * H} ${-2.48 * H} L ${0.14 * H} ${-2.48 * H} L ${0.16 * H} ${-2.08 * H} L ${-0.16 * H} ${-2.08 * H} Z`} fill={K.skin} />
            <path d={`M ${-0.14 * H} ${-2.48 * H} L ${0.14 * H} ${-2.48 * H} L ${0.12 * H} ${-2.32 * H} Q 0 ${-2.22 * H} ${-0.14 * H} ${-2.32 * H} Z`} fill={K.skinNightDeep} opacity={0.44} />

            {/* Shirt torso */}
            <path d={torsoD} fill={K.shirt} />
            <g clipPath="url(#wk-torso-clip)">
              <path d={`M ${-H} ${-2.6 * H} L ${-0.06 * H} ${-2.6 * H} L ${-0.06 * H} ${0.2 * H} L ${-H} ${0.2 * H} Z`} fill={K.shirtShadow} opacity={0.55} />
              {/* Diagonal sling strap */}
              <path d={`M ${0.1 * H} ${-2.2 * H} L ${-0.14 * H} ${0.14 * H} L ${-0.28 * H} ${0.14 * H} L ${-0.02 * H} ${-2.2 * H} Z`} fill={K.bag} />
            </g>
            {/* Shirt hem shadow */}
            <line x1={-0.3 * H} y1={0.07 * H} x2={0.31 * H} y2={0.07 * H} stroke="#0B1120" strokeWidth={0.07 * H} opacity={0.3} />

            {/* Collar wrapping neck base */}
            <path d={`M ${-0.18 * H} ${-2.24 * H} C ${-0.08 * H} ${-2.2 * H}, ${0.06 * H} ${-2.2 * H}, ${0.14 * H} ${-2.1 * H} L ${0.22 * H} ${-1.96 * H} L ${-0.12 * H} ${-2.04 * H} Z`} fill={K.shirtLit} />

            {/* Rear-hip satchel with subtle lagging pendulum bounce */}
            <g transform={`translate(${-0.26 * H} ${0.06 * H}) rotate(${bagSwayDeg.toFixed(2)})`}>
              <rect x={-0.24 * H} y={0} width={0.48 * H} height={0.54 * H} rx={0.1 * H} fill={K.bagShadow} />
              <rect x={-0.21 * H} y={-0.02 * H} width={0.44 * H} height={0.5 * H} rx={0.09 * H} fill={K.bag} />
              <path d={`M ${-0.21 * H} ${0.18 * H} Q 0 ${0.28 * H} ${0.23 * H} ${0.18 * H}`} fill="none" stroke={K.bagShadow} strokeWidth={2.0} />
              <rect x={-0.03 * H} y={0.26 * H} width={0.07 * H} height={0.1 * H} rx={0.02 * H} fill={K.brass} />
            </g>

            {/* Loomis side head with gentle lag nod */}
            <g transform={`translate(${headPivot.x} ${headPivot.y}) rotate(${headLagNod.toFixed(2)})`}>
              <WalkHead H={H} blink={blink} rimOpacity={rimOpacity} />
            </g>

            {/* Near swinging arm with inward-facing palm */}
            <WalkArm
              shoulder={shoulderPivot}
              shDeg={nearShDeg}
              elRelDeg={nearElDeg}
              wrRelDeg={nearWrDeg}
              H={H}
              shaded={false}
              rimOpacity={rimOpacity}
            />
          </g>
        </g>

        {/* LAYER 4: Subtle diagonal rain streaks */}
        <g pointerEvents="none">
          {Array.from({ length: 38 }).map((_, i) => {
            const x = (((i * 213.7 - frame * (28 + (i % 4) * 6) * 0.25) % 2100) + 2100) % 2100 - 80;
            const y = ((i * 157.3 + frame * (32 + (i % 5) * 5)) % 1240) - 80;
            const len = 46 + (i % 3) * 18;
            return <line key={i} x1={x} y1={y} x2={x - len * 0.2} y2={y + len} stroke="#C9D8FF" strokeWidth={1.7} opacity={0.1 + (i % 3) * 0.04} />;
          })}
        </g>

        {/* Subtle label chip */}
        <g transform="translate(42 38)">
          <rect x={0} y={0} width={372} height={44} rx={10} fill="#0C1326" opacity={0.72} />
          <text x={20} y={28} fontFamily="Segoe UI, sans-serif" fontSize={16} fontWeight={700} fill="#ffd07a" letterSpacing={0.8}>
            KARTHIK · SIDE WALK CYCLE (IK · 30 FPS)
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
