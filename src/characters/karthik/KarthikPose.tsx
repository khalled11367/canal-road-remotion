import React from "react";
import { KARTHIK_COLORS as C } from "./palette";

export type KarthikAction =
  | "idle"
  | "walk"
  | "run"
  | "jump"
  | "crouch"
  | "wave"
  | "talk"
  | "pickup"
  | "hold"
  | "sad"
  | "angry"
  | "sit"
  | "sleep";

export interface KarthikActionProps {
  action: KarthikAction;
  /** Normalized progress or continuous phase (0..1 for jump/crouch/pickup, looping cycles for others) */
  t?: number;
  /** Whether to draw the cardboard parcel during `pickup` / `hold` (defaults to true) */
  showProp?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const degToRad = (d: number) => (d * Math.PI) / 180;

/**
 * Computes exact world-space hand center (SVG coords) for the side rig's near arm
 * so held props stay 100% locked to the palms at every frame without drifting.
 */
function getSideHandWorldPos(opts: {
  hipX: number;
  hipY: number;
  torsoDeg: number;
  breathe: number;
  shoulderDeg: number;
  elbowDeg: number;
  armOriginX?: number;
  armOriginY?: number;
}): { x: number; y: number } {
  const {
    hipX,
    hipY,
    torsoDeg,
    breathe,
    shoulderDeg,
    elbowDeg,
    armOriginX = -4,
    armOriginY = -212,
  } = opts;
  const rT = degToRad(torsoDeg);
  const rS = degToRad(torsoDeg + shoulderDeg);
  const rE = degToRad(torsoDeg + shoulderDeg + elbowDeg);

  // Rotate shoulder origin (armOriginX, armOriginY + breathe) around hip pivot (0, 0)
  const localShY = armOriginY + breathe;
  const shX = hipX + armOriginX * Math.cos(rT) - localShY * Math.sin(rT);
  const shY = hipY + armOriginX * Math.sin(rT) + localShY * Math.cos(rT);

  // Upper arm vector (0, +132) rotated by rS
  const elX = shX - 132 * Math.sin(rS);
  const elY = shY + 132 * Math.cos(rS);

  // Forearm + palm center vector (0, +124) rotated by rE
  return {
    x: elX - 124 * Math.sin(rE),
    y: elY + 124 * Math.cos(rE),
  };
}

/** Flat cardboard parcel prop used in `pickup` & `hold` (zero shading gradients, clean tape seam) */
const ParcelBox: React.FC<{ cx: number; cy: number; rot?: number }> = ({
  cx,
  cy,
  rot = 0,
}) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
    <rect x="-38" y="-32" width="76" height="64" rx="5" fill="#C9975B" />
    <rect x="-38" y="-32" width="76" height="16" rx="4" fill="#D9AB73" />
    <rect x="-7" y="-32" width="14" height="64" fill="#B58146" opacity="0.55" />
    <rect x="-7" y="-32" width="14" height="18" fill="#E9CFA6" />
    <line x1="-38" y1="-16" x2="38" y2="-16" stroke="#9B6C37" strokeWidth="2" />
    <rect x="14" y="6" width="16" height="12" rx="2" fill="#F1ECE1" />
    <line x1="17" y1="10" x2="27" y2="10" stroke="#9B6C37" strokeWidth="1.6" />
    <line x1="17" y1="14" x2="24" y2="14" stroke="#9B6C37" strokeWidth="1.4" />
  </g>
);

interface GaitKeyframe {
  nearThigh: number;
  nearKnee: number;
  nearFootWorld: number;
  farThigh: number;
  farKnee: number;
  farFootWorld: number;
  nearShoulder: number;
  nearElbow: number;
  farShoulder: number;
  farElbow: number;
  torsoDeg: number;
  headDeg: number;
  lift?: number; // extra airborne height in px (used only in Run flight phase)
}

function sampleGaitKeyframes(frames: GaitKeyframe[], t: number): GaitKeyframe {
  const n = frames.length;
  const wrapped = ((t % 1) + 1) % 1;
  const pos = wrapped * n;
  const i0 = Math.floor(pos) % n;
  const i1 = (i0 + 1) % n;
  const u = pos - Math.floor(pos);
  // Smooth cubic ease within keyframe interval keeps poses crisp & organic
  const k = u * u * (3 - 2 * u);
  const a = frames[i0];
  const b = frames[i1];
  return {
    nearThigh: lerp(a.nearThigh, b.nearThigh, k),
    nearKnee: lerp(a.nearKnee, b.nearKnee, k),
    nearFootWorld: lerp(a.nearFootWorld, b.nearFootWorld, k),
    farThigh: lerp(a.farThigh, b.farThigh, k),
    farKnee: lerp(a.farKnee, b.farKnee, k),
    farFootWorld: lerp(a.farFootWorld, b.farFootWorld, k),
    nearShoulder: lerp(a.nearShoulder, b.nearShoulder, k),
    nearElbow: lerp(a.nearElbow, b.nearElbow, k),
    farShoulder: lerp(a.farShoulder, b.farShoulder, k),
    farElbow: lerp(a.farElbow, b.farElbow, k),
    torsoDeg: lerp(a.torsoDeg, b.torsoDeg, k),
    headDeg: lerp(a.headDeg, b.headDeg, k),
    lift: lerp(a.lift ?? 0, b.lift ?? 0, k),
  };
}

/** Exact lowest Y coordinate below hip pivot including rotated heel (-24, 31) and toe (+58, 31). */
function legSoleDropY(thighDeg: number, kneeDeg: number, footWorldDeg: number): number {
  const rT = degToRad(thighDeg);
  const rK = degToRad(thighDeg + kneeDeg);
  const rF = degToRad(footWorldDeg);
  const ankleY = 186 * Math.cos(rT) + 166 * Math.cos(rK);
  const heelY = -24 * Math.sin(rF) + 31 * Math.cos(rF);
  const toeY = 58 * Math.sin(rF) + 31 * Math.cos(rF);
  return ankleY + Math.max(heelY, toeY);
}

/**
 * Richard Williams "Animator's Survival Kit" 8-keyframe Walk Cycle:
 * Contact -> Down -> Passing -> Up (then exact opposite step mirror).
 * Guarantees straight heel-strike, lifted bent-knee passing swing, and natural push-off (zero moonwalk!).
 */
const WALK_FRAMES: GaitKeyframe[] = [
  // 0: Contact (near heel strikes straight ahead, far toe pushes behind)
  { nearThigh: -26, nearKnee: 2, nearFootWorld: -14, farThigh: 22, farKnee: 14, farFootWorld: 20, nearShoulder: 22, nearElbow: -14, farShoulder: -24, farElbow: -26, torsoDeg: 4, headDeg: -3 },
  // 1: Down (near knee absorbs weight, far heel lifts cleanly off ground)
  { nearThigh: -14, nearKnee: 15, nearFootWorld: 0, farThigh: 18, farKnee: 38, farFootWorld: 28, nearShoulder: 16, nearElbow: -16, farShoulder: -16, farElbow: -24, torsoDeg: 5, headDeg: -4 },
  // 2: Passing (near leg straight vertical supporting body, far knee bent & lifted clear of ground)
  { nearThigh: 0, nearKnee: 2, nearFootWorld: 0, farThigh: -4, farKnee: 56, farFootWorld: 14, nearShoulder: 0, nearElbow: -18, farShoulder: 0, farElbow: -18, torsoDeg: 3, headDeg: -2 },
  // 3: Up / High point (near leg rolls onto ball/toe, far shin unfolds forward in mid-air)
  { nearThigh: 15, nearKnee: 4, nearFootWorld: 14, farThigh: -20, farKnee: 20, farFootWorld: -6, nearShoulder: -16, nearElbow: -24, farShoulder: 15, farElbow: -15, torsoDeg: 2, headDeg: -1 },
  // 4: Opposite Contact (far heel strikes straight ahead, near toe pushes behind)
  { nearThigh: 22, nearKnee: 14, nearFootWorld: 20, farThigh: -26, farKnee: 2, farFootWorld: -14, nearShoulder: -24, nearElbow: -26, farShoulder: 22, farElbow: -14, torsoDeg: 4, headDeg: -3 },
  // 5: Opposite Down
  { nearThigh: 18, nearKnee: 38, nearFootWorld: 28, farThigh: -14, farKnee: 15, farFootWorld: 0, nearShoulder: -16, nearElbow: -24, farShoulder: 16, farElbow: -16, torsoDeg: 5, headDeg: -4 },
  // 6: Opposite Passing (near knee bent high clearing ground!)
  { nearThigh: -4, nearKnee: 56, nearFootWorld: 14, farThigh: 0, farKnee: 2, farFootWorld: 0, nearShoulder: 0, nearElbow: -18, farShoulder: 0, farElbow: -18, torsoDeg: 3, headDeg: -2 },
  // 7: Opposite Up
  { nearThigh: -20, nearKnee: 20, nearFootWorld: -6, farThigh: 15, farKnee: 4, farFootWorld: 14, nearShoulder: 15, nearElbow: -15, farShoulder: -16, farElbow: -24, torsoDeg: 2, headDeg: -1 },
];

/**
 * 8-keyframe Run Cycle: Contact -> Down (Squash) -> Drive (Push-off) -> Flight (Airborne!).
 */
const RUN_FRAMES: GaitKeyframe[] = [
  // 0: Contact (near foot lands under/ahead of hip, far heel kicks high behind)
  { nearThigh: -26, nearKnee: 14, nearFootWorld: -10, farThigh: 26, farKnee: 74, farFootWorld: 34, nearShoulder: 36, nearElbow: -86, farShoulder: -38, farElbow: -88, torsoDeg: 17, headDeg: -13, lift: 0 },
  // 1: Down (compression under hip, far knee tucks rapidly forward)
  { nearThigh: -6, nearKnee: 28, nearFootWorld: 0, farThigh: 4, farKnee: 92, farFootWorld: 22, nearShoulder: 14, nearElbow: -90, farShoulder: -14, farElbow: -86, torsoDeg: 19, headDeg: -14, lift: 0 },
  // 2: Drive / Push-off (near leg blasts straight back off toe, far knee drives high forward)
  { nearThigh: 30, nearKnee: 6, nearFootWorld: 26, farThigh: -34, farKnee: 66, farFootWorld: 10, nearShoulder: -34, nearElbow: -84, farShoulder: 34, farElbow: -90, torsoDeg: 20, headDeg: -15, lift: 6 },
  // 3: Flight (BOTH feet clearly airborne!)
  { nearThigh: 36, nearKnee: 56, nearFootWorld: 32, farThigh: -36, farKnee: 28, farFootWorld: -8, nearShoulder: -42, nearElbow: -86, farShoulder: 40, farElbow: -88, torsoDeg: 16, headDeg: -12, lift: 32 },
  // 4: Opposite Contact
  { nearThigh: 26, nearKnee: 74, nearFootWorld: 34, farThigh: -26, farKnee: 14, farFootWorld: -10, nearShoulder: -38, nearElbow: -88, farShoulder: 36, farElbow: -86, torsoDeg: 17, headDeg: -13, lift: 0 },
  // 5: Opposite Down
  { nearThigh: 4, nearKnee: 92, nearFootWorld: 22, farThigh: -6, farKnee: 28, farFootWorld: 0, nearShoulder: -14, nearElbow: -86, farShoulder: 14, farElbow: -90, torsoDeg: 19, headDeg: -14, lift: 0 },
  // 6: Opposite Drive
  { nearThigh: -34, nearKnee: 66, nearFootWorld: 10, farThigh: 30, farKnee: 6, farFootWorld: 26, nearShoulder: 34, nearElbow: -90, farShoulder: -34, farElbow: -84, torsoDeg: 20, headDeg: -15, lift: 6 },
  // 7: Opposite Flight
  { nearThigh: -36, nearKnee: 28, nearFootWorld: -8, farThigh: 36, farKnee: 56, farFootWorld: 32, nearShoulder: 40, nearElbow: -88, farShoulder: -42, farElbow: -86, torsoDeg: 16, headDeg: -12, lift: 32 },
];

/**
 * Pure-code flat-vector Karthik Side-Profile articulated 2-joint rig (no shading, no bag).
 * Joint caps sit directly on pivot centers so bending knees/elbows/hips stays 100% seamless.
 * Coordinate space: 420 x 900. Floor baseline: y = 855. Hip pivot neutral: (210, 472).
 */
interface SideAngles {
  hipX?: number;
  hipY?: number;
  torsoDeg?: number;
  headDeg?: number;
  nearThighDeg?: number;
  nearKneeDeg?: number;
  nearFootDeg?: number;
  farThighDeg?: number;
  farKneeDeg?: number;
  farFootDeg?: number;
  nearShoulderDeg?: number;
  nearElbowDeg?: number;
  farShoulderDeg?: number;
  farElbowDeg?: number;
  blink?: number;
  brow?: "neutral" | "focused" | "sad" | "angry";
  mouth?: "smile" | "closed" | "talk" | "effort" | "sleep";
  shadowScale?: number;
  shadowOpacity?: number;
  showFloorShadow?: boolean;
  breathe?: number;
  propBox?: { cx: number; cy: number; rot?: number } | null;
}

const SideLimbLeg: React.FC<{
  thighDeg: number;
  kneeDeg: number;
  footDeg: number;
  pantsCol: string;
  cuffCol: string;
  skinCol: string;
  shoeCol: string;
  accentCol: string;
  stripeCol: string;
  soleCol: string;
}> = ({
  thighDeg,
  kneeDeg,
  footDeg,
  pantsCol,
  cuffCol,
  skinCol,
  shoeCol,
  accentCol,
  stripeCol,
  soleCol,
}) => (
  <g transform={`rotate(${thighDeg} 0 0)`}>
    {/* Hip cap centered at (0, 0) + Thigh */}
    <circle cx="0" cy="0" r="26" fill={pantsCol} />
    <path d="M-26 0 L26 0 L21 186 L-21 186 Z" fill={pantsCol} />
    {/* Knee joint cap centered at (0, 186) */}
    <g transform="translate(0 186)">
      <circle cx="0" cy="0" r="21" fill={pantsCol} />
      <g transform={`rotate(${kneeDeg} 0 0)`}>
        {/* Shin */}
        <path d="M-21 0 L21 0 L17 154 L-17 154 Z" fill={pantsCol} />
        {/* Ankle skin stub */}
        <rect x="-10" y="144" width="20" height="28" rx="7" fill={skinCol} />
        {/* Rolled cuff */}
        <rect x="-21" y="138" width="42" height="17" rx="5" fill={cuffCol} />
        {/* Foot / Sneaker pivoted at ankle (0, 166) */}
        <g transform={`translate(0 166) rotate(${footDeg} 0 0)`}>
          <path
            d="M-22 2 C-26 6 -27 14 -27 22 L-27 25 C-27 28 -24 30 -20 30 L56 30 C62 30 65 26 63 20 C60 12 50 7 31 5 L8 -1 C0 3 -14 3 -22 2 Z"
            fill={shoeCol}
          />
          <path d="M-22 2 C-26 6 -27 14 -27 21 L-11 21 L-10 2 Z" fill={accentCol} />
          <path d="M22 6 L14 4 L7 21 L16 21 Z" fill={accentCol} />
          <path d="M10 3 L3 1 L-4 21 L4 21 Z" fill={stripeCol} />
          <path
            d="M-27 21 L63 21 L63 25 C63 29 60 31 56 31 L-21 31 C-25 31 -28 28 -27 23 Z"
            fill={soleCol}
          />
        </g>
      </g>
    </g>
  </g>
);

const SideLimbArm: React.FC<{
  shoulderDeg: number;
  elbowDeg: number;
  skinCol: string;
  shirtCol: string;
  cuffCol: string;
  fist?: boolean;
}> = ({ shoulderDeg, elbowDeg, skinCol, shirtCol, cuffCol, fist = false }) => (
  <g transform={`rotate(${shoulderDeg} 0 0)`}>
    <circle cx="0" cy="0" r="14" fill={skinCol} />
    <path d="M-13 8 L13 8 L11 132 L-11 132 Z" fill={skinCol} />
    <circle cx="0" cy="2" r="20" fill={shirtCol} />
    <path d="M-20 4 C-22 24 -22 46 -20 68 L20 68 C22 46 22 24 20 4 Z" fill={shirtCol} />
    <rect x="-21" y="60" width="42" height="13" rx="4" fill={cuffCol} />
    <g transform="translate(0 132)">
      <circle cx="0" cy="0" r="11" fill={skinCol} />
      <g transform={`rotate(${elbowDeg} 0 0)`}>
        <path d="M-11 0 L11 0 L8 112 L-8 112 Z" fill={skinCol} />
        {fist ? (
          <rect x="-12" y="106" width="25" height="24" rx="10" fill={skinCol} />
        ) : (
          <>
            <path
              d="M-9 106 C-11 116 -11 127 -9 135 C-7 141 -3 144 2 144 C6 144 9 140 10 134 C11 126 10 116 8 106 Z"
              fill={skinCol}
            />
            <path
              d="M6 112 C11 114 14 120 14 127 C14 131 11 133 8 133 L6 118 Z"
              fill={skinCol}
            />
          </>
        )}
      </g>
    </g>
  </g>
);

const ArticulatedSideBody: React.FC<SideAngles> = ({
  hipX = 210,
  hipY = 472,
  torsoDeg = 0,
  headDeg = 0,
  nearThighDeg = 0,
  nearKneeDeg = 0,
  nearFootDeg = 0,
  farThighDeg = 0,
  farKneeDeg = 0,
  farFootDeg = 0,
  nearShoulderDeg = 0,
  nearElbowDeg = 0,
  farShoulderDeg = 0,
  farElbowDeg = 0,
  blink = 0,
  brow = "neutral",
  mouth = "smile",
  shadowScale = 1,
  shadowOpacity = 0.16,
  showFloorShadow = true,
  breathe = 0,
  propBox = null,
}) => {
  const eyeScaleY = Math.max(0.06, 1 - blink);
  const sideBrowD =
    brow === "focused"
      ? "M13 -65 Q24 -66 34 -60"
      : brow === "angry"
        ? "M13 -67 Q24 -62 34 -59"
        : brow === "sad"
          ? "M13 -60 Q24 -64 34 -67"
          : "M13 -67 Q24 -71 34 -65";

  return (
    <>
      {showFloorShadow && (
        <ellipse
          cx={hipX + 2}
          cy="857"
          rx={86 * shadowScale}
          ry={12 * Math.max(0.6, shadowScale)}
          fill="#1E293B"
          opacity={shadowOpacity}
        />
      )}

      <g transform={`translate(${hipX} ${hipY})`}>
        {/* FAR LEG (slightly deeper flat navy for crisp silhouette separation at 720p) */}
        <g transform="translate(4 0)">
          <SideLimbLeg
            thighDeg={farThighDeg}
            kneeDeg={farKneeDeg}
            footDeg={farFootDeg}
            pantsCol="#151F30"
            cuffCol="#111A28"
            skinCol={C.skinShadow}
            shoeCol={C.shoeShade}
            accentCol="#1B2638"
            stripeCol="#C99224"
            soleCol="#243042"
          />
        </g>

        {/* FAR ARM (behind torso) */}
        <g transform={`rotate(${torsoDeg} 0 0) translate(8 ${-210 + breathe})`}>
          <SideLimbArm
            shoulderDeg={farShoulderDeg}
            elbowDeg={farElbowDeg}
            skinCol={C.skinShadow}
            shirtCol={C.shirtShadow}
            cuffCol={C.shirtDetail}
          />
        </g>

        {/* NEAR LEG */}
        <g transform="translate(-2 0)">
          <SideLimbLeg
            thighDeg={nearThighDeg}
            kneeDeg={nearKneeDeg}
            footDeg={nearFootDeg}
            pantsCol={C.pantsBase}
            cuffCol={C.pantsCuff}
            skinCol={C.skinBase}
            shoeCol={C.shoeUpper}
            accentCol={C.shoeAccent}
            stripeCol={C.shoeStripe}
            soleCol={C.shoeSole}
          />
        </g>

        {/* Pelvis / hip joint cap seated neatly inside shirt hem */}
        <ellipse cx="0" cy="10" rx="26" ry="20" fill={C.pantsBase} />

        {/* TORSO + NECK + HEAD pivoting cleanly at hip (0, 0) */}
        <g transform={`rotate(${torsoDeg} 0 0) translate(0 ${breathe})`}>
          {/* Flat mustard shirt torso with lowered hem covering hip cap cleanly */}
          <path
            d="M-24 -250 C-38 -240 -44 -216 -42 -186 C-40 -146 -34 -96 -34 -24 C-34 -6 -28 8 -18 10 L30 10 C38 8 42 -6 40 -22 C36 -60 32 -106 36 -148 C40 -196 38 -234 22 -250 Z"
            fill={C.shirtBase}
          />
          <path
            d="M-34 4 Q2 13 40 4"
            fill="none"
            stroke={C.shirtDetail}
            strokeWidth="1.8"
            opacity="0.45"
          />

          {/* Slanted neck + clean folded side collar band */}
          <path d="M-16 -288 L18 -286 L22 -246 L-22 -244 Z" fill={C.skinBase} />
          <path d="M-16 -286 C-6 -272 6 -266 20 -269 L18 -286 Z" fill={C.skinShadow} opacity="0.32" />
          <path d="M-24 -254 L22 -252 L28 -236 L12 -224 L-22 -242 Z" fill={C.shirtBase} />
          <path
            d="M-24 -254 L22 -252 L28 -236 L12 -224 L-22 -242 Z"
            fill="none"
            stroke={C.shirtDetail}
            strokeWidth="1.7"
            strokeLinejoin="round"
            opacity="0.52"
          />

          {/* PROFILE HEAD (pure flat) */}
          <g transform={`translate(0 -284) rotate(${headDeg} 0 0)`}>
            <path
              d="M-44 -54 C-49 -92 -34 -124 0 -126 C28 -126 40 -108 37 -84 L-16 -10 C-30 -12 -40 -30 -44 -54 Z"
              fill={C.hairBack}
            />
            <path
              d="M-22 -100 C12 -103 31 -90 34 -66 C35 -56 34 -50 37 -44 C42 -36 44 -30 41 -26 C39 -23 34 -23 33 -20 C33 -17 34 -14 32 -11 C32 -8 31 -5 29 -3 C30 2 27 8 16 10 C0 11 -14 0 -22 -20 C-30 -38 -32 -66 -22 -100 Z"
              fill={C.skinBase}
            />
            <path d="M30 -25 L41 -26 C36 -22 31 -21 28 -23 Z" fill={C.skinShadow} opacity="0.45" />

            {mouth === "sleep" || blink > 0.72 ? (
              <path
                d="M13 -47 Q22 -42 29 -47"
                fill="none"
                stroke={C.hairBase}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            ) : (
              <g transform={`translate(21 -48) scale(1 ${eyeScaleY}) translate(-21 48)`}>
                <ellipse cx="21" cy="-48" rx="8.6" ry="7.8" fill={C.sclera} />
                <circle cx="25.2" cy="-48" r="5.6" fill={C.iris} />
                <circle cx="27" cy="-50.2" r="1.5" fill={C.catchlight} />
                <path
                  d="M12 -49 Q22 -58 30 -49"
                  fill="none"
                  stroke={C.hairBase}
                  strokeWidth="2.9"
                  strokeLinecap="round"
                />
              </g>
            )}
            <path
              d={sideBrowD}
              fill="none"
              stroke={C.brow}
              strokeWidth="3.8"
              strokeLinecap="round"
            />
            {mouth === "talk" ? (
              <path d="M32 -15 L23 -14 Q25 -5 31 -5 Z" fill="#5B2A22" />
            ) : mouth === "effort" ? (
              <path d="M32 -14 L22 -13 Q24 -7 30 -8 Z" fill="#5B2A22" />
            ) : mouth === "sleep" ? (
              <path
                d="M31 -14 Q26 -13 22 -14"
                fill="none"
                stroke={C.skinLine}
                strokeWidth="2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M32 -14 Q26 -12 21 -15"
                fill="none"
                stroke={C.skinLine}
                strokeWidth="2.3"
                strokeLinecap="round"
              />
            )}
            <path
              d="M-44 -54 C-49 -86 -39 -116 -16 -126 C4 -135 28 -129 38 -110 C44 -100 42 -89 34 -84 C26 -94 13 -96 -2 -88 C-14 -81 -21 -67 -22 -50 C-23 -34 -23 -20 -26 -12 C-35 -22 -41 -36 -44 -54 Z"
              fill={C.hairBase}
            />
            <path
              d="M-34 -114 C-34 -128 -16 -134 6 -130 C18 -136 34 -128 38 -114 C22 -122 4 -120 -12 -112 Z"
              fill={C.hairBase}
            />
            <path
              d="M-23 -64 L-15 -63 L-17 -48 Q-20 -46 -23 -51 Z"
              fill={C.hairBase}
            />
            <ellipse cx="-19" cy="-41" rx="9" ry="13.5" fill={C.skinBase} />
            <path
              d="M-21 -48 C-25 -44 -24 -36 -19 -34"
              fill="none"
              stroke={C.skinShadow}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        </g>
      </g>

      {/* Optional cardboard box sits BEHIND the near arm so Karthik visually cradles it */}
      {propBox && <ParcelBox cx={propBox.cx} cy={propBox.cy} rot={propBox.rot ?? 0} />}

      {/* NEAR ARM rendered above torso & carried prop for clean overlap */}
      <g transform={`translate(${hipX} ${hipY}) rotate(${torsoDeg} 0 0) translate(-4 ${-212 + breathe})`}>
        <SideLimbArm
          shoulderDeg={nearShoulderDeg}
          elbowDeg={nearElbowDeg}
          skinCol={C.skinBase}
          shirtCol={C.shirtBase}
          cuffCol={C.shirtShadow}
        />
      </g>
    </>
  );
};

interface FrontPoseConfig {
  mood: "happy" | "talk" | "sad" | "angry";
  headTilt?: number;
  headDropY?: number;
  bodyDropY?: number;
  breathe?: number;
  blink?: number;
  talkPhase?: number; // 0..1 lip-sync mouth variation
  leftShoulderDeg?: number;
  leftElbowDeg?: number;
  rightShoulderDeg?: number;
  rightElbowDeg?: number;
  openWaveHand?: boolean;
  fists?: boolean;
  stanceSpread?: number;
  shakeX?: number;
}

/**
 * Shared Pure-Flat Front View Articulated Pose for Wave, Talk (lip-sync), Sad & Angry.
 * Exact same proportions, V-neck collar, placket, pocket, and baseline y = 855 as karthik-v7.
 */
const FrontKarthikPose: React.FC<FrontPoseConfig> = ({
  mood,
  headTilt = 0,
  headDropY = 0,
  bodyDropY = 0,
  breathe = 0,
  blink = 0,
  talkPhase = 0,
  leftShoulderDeg = 6,
  leftElbowDeg = 0,
  rightShoulderDeg = -6,
  rightElbowDeg = 0,
  openWaveHand = false,
  fists = false,
  stanceSpread = 0,
  shakeX = 0,
}) => {
  const isBlink = blink > 0.72;
  const eyeRy = mood === "angry" ? 6.4 : mood === "sad" ? 6.2 : mood === "happy" ? 8.2 : 7.8;
  const pupilY = mood === "sad" ? 143 : 141;

  // Brows
  const leftBrowD =
    mood === "angry"
      ? "M180 116 L205 129"
      : mood === "sad"
        ? "M181 128 Q192 124 203 117"
        : mood === "talk"
          ? "M181 121 Q192 115 203 119"
          : "M181 120 Q192 114 203 118";
  const rightBrowD =
    mood === "angry"
      ? "M240 116 L215 129"
      : mood === "sad"
        ? "M239 128 Q228 124 217 117"
        : mood === "talk"
          ? "M239 121 Q228 115 217 119"
          : "M239 120 Q228 114 217 118";

  // 4-shape lip-sync cycling for Talk
  const talkMouth = (() => {
    const s = talkPhase % 1;
    if (s < 0.2) {
      return (
        <path
          d="M198 175 Q210 181 222 175"
          fill="none"
          stroke={C.skinLine}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      );
    }
    if (s < 0.45) {
      return (
        <g>
          <path d="M199 173 Q210 175 221 173 Q219 182 210 183 Q201 182 199 173 Z" fill="#5B2A22" />
          <path d="M201 174 Q210 176 219 174 L218 176.5 Q210 177.5 202 176.5 Z" fill="#FAF8F4" />
        </g>
      );
    }
    if (s < 0.72) {
      return (
        <g>
          <path d="M196 172 Q210 175 224 172 Q223 188 210 189 Q197 188 196 172 Z" fill="#5B2A22" />
          <path d="M198 173 Q210 176 222 173 L220 177 Q210 178.5 200 177 Z" fill="#FAF8F4" />
          <ellipse cx="210" cy="185" rx="7.5" ry="3.5" fill="#B85C54" />
        </g>
      );
    }
    return <ellipse cx="210" cy="179" rx="7.5" ry="6.2" fill="#5B2A22" />;
  })();

  const upperY = breathe + bodyDropY;
  const shoulderSlump = mood === "sad" ? 8 : mood === "angry" ? -2 : 0;

  return (
    <g transform={`translate(${shakeX} 0)`}>
      <ellipse cx="210" cy="857" rx={94 + stanceSpread * 0.8} ry="12" fill="#1E293B" opacity="0.16" />

      {/* Grounded Legs (wider firm stance for Angry) */}
      <g transform={`translate(${-stanceSpread} 0)`}>
        <rect x="159" y="806" width="21" height="32" rx="7" fill={C.skinBase} />
        <path
          d="M148 468 L207 468 L204 544 L192 664 L184 812 C183 817 179 820 173 820 L161 820 C155 820 151 816 151 811 L147 660 L144 532 Z"
          fill={C.pantsBase}
        />
        <path d="M156 656 Q169 663 183 655" fill="none" stroke={C.pantsShadow} strokeWidth="2.8" strokeLinecap="round" />
        <rect x="148" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
        <path d="M182 823 C187 826 189 834 189 845 L189 848 C189 852 186 854 182 854 L118 854 C112 854 109 850 110 844 C112 836 121 831 138 828 L156 821 C163 825 175 825 182 823 Z" fill={C.shoeUpper} />
        <path d="M182 823 C187 826 189 834 189 844 L176 844 L175 824 Z" fill={C.shoeAccent} />
        <path d="M146 829 L154 827 L161 845 L152 845 Z" fill={C.shoeAccent} />
        <path d="M158 826 L165 824 L172 845 L164 845 Z" fill={C.shoeStripe} />
        <path d="M110 845 L189 845 L189 849 C189 853 185 855 181 855 L117 855 C112 855 109 852 110 847 Z" fill={C.shoeSole} />
      </g>
      <g transform={`translate(${stanceSpread} 0)`}>
        <rect x="240" y="806" width="21" height="32" rx="7" fill={C.skinBase} />
        <path
          d="M213 468 L272 468 L276 532 L273 660 L269 811 C269 816 265 820 259 820 L247 820 C241 820 237 817 236 812 L228 664 L216 544 Z"
          fill={C.pantsBase}
        />
        <path d="M237 655 Q251 663 264 656" fill="none" stroke={C.pantsShadow} strokeWidth="2.8" strokeLinecap="round" />
        <rect x="232" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
        <path d="M238 823 C233 826 231 834 231 845 L231 848 C231 852 234 854 238 854 L302 854 C308 854 311 850 310 844 C308 836 299 831 282 828 L264 821 C257 825 245 825 238 823 Z" fill={C.shoeUpper} />
        <path d="M238 823 C233 826 231 834 231 844 L244 844 L245 824 Z" fill={C.shoeAccent} />
        <path d="M274 829 L266 827 L259 845 L268 845 Z" fill={C.shoeAccent} />
        <path d="M262 826 L255 824 L248 845 L256 845 Z" fill={C.shoeStripe} />
        <path d="M231 845 L310 845 L310 849 C310 853 307 855 303 855 L239 855 C234 855 231 852 231 847 Z" fill={C.shoeSole} />
      </g>
      <path
        d={`M${146 - stanceSpread * 0.5} 468 L${274 + stanceSpread * 0.5} 468 L${271 + stanceSpread * 0.5} 516 L216 516 L210 500 L204 516 L${149 - stanceSpread * 0.5} 516 Z`}
        fill={C.pantsBase}
      />

      <g transform={`translate(0 ${upperY})`}>
        {/* Character's Right Arm (viewer's LEFT) */}
        <g transform={`translate(140 ${258 + shoulderSlump}) rotate(${leftShoulderDeg})`}>
          <SideLimbArm
            shoulderDeg={0}
            elbowDeg={leftElbowDeg}
            skinCol={C.skinBase}
            shirtCol={C.shirtBase}
            cuffCol={C.shirtShadow}
            fist={fists}
          />
        </g>

        {/* Character's Left Arm (viewer's RIGHT) */}
        <g transform={`translate(280 ${258 + shoulderSlump}) rotate(${rightShoulderDeg})`}>
          <circle cx="0" cy="0" r="14" fill={C.skinBase} />
          <path d="M-13 8 L13 8 L11 132 L-11 132 Z" fill={C.skinBase} />
          <circle cx="0" cy="2" r="20" fill={C.shirtBase} />
          <path d="M-20 4 C-22 24 -22 46 -20 68 L20 68 C22 46 22 24 20 4 Z" fill={C.shirtBase} />
          <rect x="-21" y="60" width="42" height="13" rx="4" fill={C.shirtShadow} />
          <g transform={`translate(0 132) rotate(${rightElbowDeg})`}>
            <circle cx="0" cy="0" r="11" fill={C.skinBase} />
            <path d="M-11 0 L11 0 L8 112 L-8 112 Z" fill={C.skinBase} />
            {openWaveHand ? (
              <>
                <path
                  d="M-11 108 C-14 118 -13 130 -9 139 C-5 145 4 145 9 139 C13 131 13 118 9 108 Z"
                  fill={C.skinBase}
                />
                <path
                  d="M8 110 C15 112 20 119 19 126 C18 130 14 132 10 130 Z"
                  fill={C.skinBase}
                />
              </>
            ) : fists ? (
              <rect x="-12" y="106" width="25" height="24" rx="10" fill={C.skinBase} />
            ) : (
              <>
                <path
                  d="M-9 106 C-11 116 -11 127 -9 135 C-7 141 -3 144 2 144 C6 144 9 140 10 134 C11 126 10 116 8 106 Z"
                  fill={C.skinBase}
                />
                <path
                  d="M6 112 C11 114 14 120 14 127 C14 131 11 133 8 133 L6 118 Z"
                  fill={C.skinBase}
                />
              </>
            )}
          </g>
        </g>

        {/* Flat mustard tailored shirt torso */}
        <path
          d={`M180 222 L134 ${238 + shoulderSlump} C128 ${241 + shoulderSlump} 126 ${248 + shoulderSlump} 128 ${258 + shoulderSlump} L142 326 L146 472 C146 478 150 482 157 483 Q210 490 263 483 C270 482 274 478 274 472 L278 326 L292 ${258 + shoulderSlump} C294 ${248 + shoulderSlump} 292 ${241 + shoulderSlump} 286 ${238 + shoulderSlump} L240 222 Z`}
          fill={C.shirtBase}
        />
        <path d="M136 244 Q145 278 143 324" fill="none" stroke={C.shirtDetail} strokeWidth="2.1" opacity="0.62" />
        <path d="M284 244 Q275 278 277 324" fill="none" stroke={C.shirtDetail} strokeWidth="2.1" opacity="0.68" />
        <path d="M230 304 L261 304 L261 334 L245.5 341 L230 334 Z" fill={C.shirtShadow} opacity="0.34" />
        <path d="M230 304 L261 304" stroke={C.shirtDetail} strokeWidth="2.2" opacity="0.72" />
        <rect x="202" y="276" width="16" height="210" fill={C.shirtHighlight} opacity="0.24" />
        <line x1="202" y1="276" x2="202" y2="486" stroke={C.shirtDetail} strokeWidth="1.4" opacity="0.42" />
        <line x1="218" y1="276" x2="218" y2="486" stroke={C.shirtDetail} strokeWidth="1.4" opacity="0.52" />
        {[302, 344, 386, 428, 466].map((by) => (
          <circle key={by} cx="210" cy={by} r="3.6" fill={C.shirtDetail} />
        ))}

        {/* Neck & Open V-neck collar */}
        <path d="M180 218 Q210 207 240 218 L244 234 Q210 223 176 234 Z" fill={C.shirtDetail} />
        <path d="M191 184 L229 184 L232 222 L236 236 L210 282 L184 236 L188 222 Z" fill={C.skinBase} />
        <ellipse cx="210" cy="197" rx="20" ry="12" fill={C.skinShadow} opacity="0.35" />
        <path d="M184 226 L210 282 L236 226" fill="none" stroke={C.shirtCollarIn} strokeWidth="2.4" opacity="0.58" />
        <path d="M186 216 L168 234 L184 261 L209 278 L190 229 Z" fill={C.shirtBase} />
        <path d="M184 261 L209 278 L191 229" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.6" />
        <path d="M234 216 L252 234 L236 261 L211 278 L230 229 Z" fill={C.shirtBase} />
        <path d="M236 261 L211 278 L230 229" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.65" />

        {/* Expressive head */}
        <g transform={`translate(0 ${headDropY}) rotate(${headTilt} 210 192)`}>
          <path d="M165 126 C160 96 177 68 210 66 C244 65 260 93 255 126 C252 141 247 151 244 154 L176 154 C173 151 168 141 165 126 Z" fill={C.hairBack} />
          <ellipse cx="171" cy="145" rx="8.2" ry="13.2" fill={C.skinBase} />
          <ellipse cx="249" cy="145" rx="8.2" ry="13.2" fill={C.skinBase} />
          <path d="M172 126 C171 100 187 82 210 82 C233 82 249 100 248 126 C248 153 242 173 230 187 C222 196 216 199 210 199 C204 199 198 196 190 187 C178 173 172 153 172 126 Z" fill={C.skinBase} />
          {isBlink ? (
            <>
              <path d="M182 142 Q192 147 202 142" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
              <path d="M218 142 Q228 147 238 142" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx="192" cy="141" rx="10.8" ry={eyeRy} fill={C.sclera} />
              <circle cx="193.5" cy={pupilY} r="5.9" fill={C.iris} />
              <circle cx="196" cy={pupilY - 2.4} r="1.9" fill={C.catchlight} />
              <path
                d={
                  mood === "angry"
                    ? "M180 135 Q192 132 204 140"
                    : mood === "sad"
                      ? "M181 141 Q192 134 203 137"
                      : "M181 139.5 Q192 130.5 203 139"
                }
                fill="none"
                stroke={C.hairBase}
                strokeWidth="3"
                strokeLinecap="round"
              />
              <ellipse cx="228" cy="141" rx="10.8" ry={eyeRy} fill={C.sclera} />
              <circle cx="226.5" cy={pupilY} r="5.9" fill={C.iris} />
              <circle cx="229" cy={pupilY - 2.4} r="1.9" fill={C.catchlight} />
              <path
                d={
                  mood === "angry"
                    ? "M240 135 Q228 132 216 140"
                    : mood === "sad"
                      ? "M239 141 Q228 134 217 137"
                      : "M217 139 Q228 130.5 239 139.5"
                }
                fill="none"
                stroke={C.hairBase}
                strokeWidth="3"
                strokeLinecap="round"
              />
            </>
          )}
          <path d={leftBrowD} fill="none" stroke={C.brow} strokeWidth={mood === "angry" ? 4.8 : 4} strokeLinecap="round" />
          <path d={rightBrowD} fill="none" stroke={C.brow} strokeWidth={mood === "angry" ? 4.8 : 4} strokeLinecap="round" />
          <path d="M210 146 L213 161 Q211 165 204 163" fill="none" stroke={C.skinShadow} strokeWidth="2.7" strokeLinecap="round" />

          {/* Mouth per mood */}
          {mood === "talk" ? (
            talkMouth
          ) : mood === "sad" ? (
            <path
              d="M196 181 Q210 170 224 181"
              fill="none"
              stroke={C.skinLine}
              strokeWidth="3"
              strokeLinecap="round"
            />
          ) : mood === "angry" ? (
            <g>
              <path
                d="M194 180 Q210 172 226 180 L224 186 Q210 181 196 186 Z"
                fill="#5B2A22"
              />
              <line x1="196" y1="180" x2="224" y2="180" stroke="#FAF8F4" strokeWidth="3.2" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <path d="M197 173 Q210 176 223 173 Q221 185 210 186 Q199 185 197 173 Z" fill="#5B2A22" />
              <path d="M199 174 Q210 176 221 174 L219 177 Q210 179 201 177 Z" fill="#FAF8F4" />
            </g>
          )}

          <path d="M170 126 C165 104 168 83 177 72 C186 61 202 56 218 58 C234 59 247 67 254 80 C260 94 258 112 250 127 C246 122 244 114 241 107 C235 94 225 89 211 93 C202 95 195 102 186 103 C179 105 174 115 173 126 Z" fill={C.hairBase} />
          <path d="M176 74 C172 65 180 61 190 65 C187 56 201 52 216 58 C224 52 238 58 243 67 C252 65 259 74 255 85 C244 74 230 69 212 72 C195 74 184 75 176 74 Z" fill={C.hairBase} />
          <path d="M189 100 C201 94 213 88 222 87 C214 97 206 102 197 105 Z" fill={C.hairBase} />
          <path d="M171 118 L177 119 L175 135 Q173 137 171 131 Z" fill={C.hairBase} />
          <path d="M243 119 L249 118 L249 131 Q247 137 245 135 Z" fill={C.hairBase} />
        </g>
      </g>
    </g>
  );
};

/**
 * Pure-code flat-vector articulated action engine for Karthik (v9).
 * 13 actions total: idle, walk, run, jump, crouch, wave, talk, pickup, hold, sad, angry, sit, sleep.
 */
export const KarthikAction: React.FC<KarthikActionProps> = ({
  action,
  t = 0,
  showProp = true,
  className,
  style,
}) => {
  const renderBody = () => {
    switch (action) {
      case "wave": {
        const waveCycle = Math.sin(t * Math.PI * 4);
        return (
          <FrontKarthikPose
            mood="happy"
            headTilt={-5 + Math.sin(t * Math.PI * 2) * 2.5}
            breathe={Math.sin(t * Math.PI * 2) * 2.5}
            blink={(t % 1) > 0.86 && (t % 1) < 0.96 ? 1 : 0}
            leftShoulderDeg={6 + Math.sin(t * Math.PI * 2) * 2}
            rightShoulderDeg={-112 + Math.sin(t * Math.PI * 2) * 3}
            rightElbowDeg={-62 + waveCycle * 16}
            openWaveHand
          />
        );
      }

      case "talk": {
        // Rhythmic speech lip-sync + natural expressive gestures (neither arm disappears behind torso)
        const talkSpeed = (t * 2.5) % 1;
        const gA = Math.sin(t * Math.PI * 4);
        const gB = Math.sin(t * Math.PI * 2 + 0.8);
        return (
          <FrontKarthikPose
            mood="talk"
            headTilt={Math.sin(t * Math.PI * 2) * 3.5}
            breathe={Math.sin(t * Math.PI * 2) * 2}
            blink={(t % 1) > 0.78 && (t % 1) < 0.86 ? 1 : 0}
            talkPhase={talkSpeed}
            leftShoulderDeg={10 + gB * 3}
            leftElbowDeg={12 + gA * 6}
            rightShoulderDeg={-22 - gA * 8}
            rightElbowDeg={-74 + gB * 14}
            openWaveHand
          />
        );
      }

      case "sad": {
        const sigh = Math.sin(t * Math.PI * 2);
        return (
          <FrontKarthikPose
            mood="sad"
            headTilt={-4 + sigh * 1.5}
            headDropY={8 + sigh * 2}
            bodyDropY={4 + sigh * 1.5}
            breathe={sigh * 2.5}
            blink={(t % 1) > 0.65 && (t % 1) < 0.78 ? 1 : 0}
            leftShoulderDeg={2}
            leftElbowDeg={4}
            rightShoulderDeg={-2}
            rightElbowDeg={-4}
          />
        );
      }

      case "angry": {
        const huff = Math.sin(t * Math.PI * 4);
        const shake = Math.sin(t * Math.PI * 16) * (0.4 + 0.6 * Math.abs(Math.sin(t * Math.PI * 2)));
        return (
          <FrontKarthikPose
            mood="angry"
            headTilt={0}
            headDropY={4}
            breathe={huff * 3}
            shakeX={shake * 2.2}
            stanceSpread={10}
            fists
            leftShoulderDeg={26 + huff * 3}
            leftElbowDeg={-72 - huff * 4}
            rightShoulderDeg={-26 - huff * 3}
            rightElbowDeg={72 + huff * 4}
          />
        );
      }

      case "walk": {
        // True 8-keyframe Walk Cycle (exact rotated heel/toe sole clamping to floor y=855!)
        const kf = sampleGaitKeyframes(WALK_FRAMES, t);
        const maxDrop = Math.max(
          legSoleDropY(kf.nearThigh, kf.nearKnee, kf.nearFootWorld),
          legSoleDropY(kf.farThigh, kf.farKnee, kf.farFootWorld),
        );
        const hipY = 855 - maxDrop;

        return (
          <ArticulatedSideBody
            hipX={210}
            hipY={hipY}
            torsoDeg={kf.torsoDeg}
            headDeg={kf.headDeg}
            nearThighDeg={kf.nearThigh}
            nearKneeDeg={kf.nearKnee}
            nearFootDeg={kf.nearFootWorld - (kf.nearThigh + kf.nearKnee)}
            farThighDeg={kf.farThigh}
            farKneeDeg={kf.farKnee}
            farFootDeg={kf.farFootWorld - (kf.farThigh + kf.farKnee)}
            nearShoulderDeg={kf.nearShoulder}
            nearElbowDeg={kf.nearElbow}
            farShoulderDeg={kf.farShoulder}
            farElbowDeg={kf.farElbow}
            blink={t > 0.72 && t < 0.8 ? 1 : 0}
          />
        );
      }

      case "run": {
        // True 8-keyframe Run Cycle with real airborne flight phase & rotated sole clamping
        const kf = sampleGaitKeyframes(RUN_FRAMES, t);
        const maxDrop = Math.max(
          legSoleDropY(kf.nearThigh, kf.nearKnee, kf.nearFootWorld),
          legSoleDropY(kf.farThigh, kf.farKnee, kf.farFootWorld),
        );
        const lift = kf.lift ?? 0;
        const hipY = 855 - maxDrop - lift;
        const shadowScale = 1 - (lift / 32) * 0.28;

        return (
          <ArticulatedSideBody
            hipX={210}
            hipY={hipY}
            torsoDeg={kf.torsoDeg}
            headDeg={kf.headDeg}
            nearThighDeg={kf.nearThigh}
            nearKneeDeg={kf.nearKnee}
            nearFootDeg={kf.nearFootWorld - (kf.nearThigh + kf.nearKnee)}
            farThighDeg={kf.farThigh}
            farKneeDeg={kf.farKnee}
            farFootDeg={kf.farFootWorld - (kf.farThigh + kf.farKnee)}
            nearShoulderDeg={kf.nearShoulder}
            nearElbowDeg={kf.nearElbow}
            farShoulderDeg={kf.farShoulder}
            farElbowDeg={kf.farElbow}
            brow="focused"
            mouth="effort"
            shadowScale={shadowScale}
            shadowOpacity={0.16 * shadowScale}
          />
        );
      }

      case "jump": {
        const k = clamp(t, 0, 1);
        let hipY = 472;
        let torsoDeg = 0;
        let thigh = 0;
        let knee = 0;
        let shoulder = 0;
        let elbow = -10;
        let shadowScale = 1;
        let shadowOpacity = 0.16;
        if (k < 0.22) {
          const u = Math.sin((k / 0.22) * (Math.PI / 2));
          hipY = lerp(472, 560, u);
          torsoDeg = lerp(0, 18, u);
          thigh = lerp(0, -48, u);
          knee = lerp(0, 92, u);
          shoulder = lerp(0, 26, u);
          elbow = lerp(-10, -24, u);
        } else if (k < 0.76) {
          const air = (k - 0.22) / 0.54;
          const arc = Math.sin(air * Math.PI);
          hipY = 472 - arc * 56;
          torsoDeg = lerp(10, -6, arc);
          thigh = lerp(-10, -34, arc);
          knee = lerp(12, 72, arc);
          shoulder = lerp(-10, -104, arc);
          elbow = lerp(-24, -46, arc);
          shadowScale = 1 - arc * 0.4;
          shadowOpacity = 0.16 * (1 - arc * 0.62);
        } else {
          const l = (k - 0.76) / 0.24;
          const recover = Math.sin(l * Math.PI);
          hipY = 472 + recover * 70;
          torsoDeg = recover * 14;
          thigh = -recover * 42;
          knee = recover * 78;
          shoulder = recover * 16;
          elbow = -18;
        }
        return (
          <ArticulatedSideBody
            hipX={210}
            hipY={hipY}
            torsoDeg={torsoDeg}
            headDeg={-torsoDeg * 0.5}
            nearThighDeg={thigh}
            nearKneeDeg={knee}
            nearFootDeg={-(thigh + knee) * 0.75}
            farThighDeg={thigh * 0.85 - 6}
            farKneeDeg={knee * 0.9}
            farFootDeg={-(thigh * 0.85 - 6 + knee * 0.9) * 0.7}
            nearShoulderDeg={shoulder}
            nearElbowDeg={elbow}
            farShoulderDeg={shoulder * 0.92}
            farElbowDeg={elbow}
            shadowScale={shadowScale}
            shadowOpacity={shadowOpacity}
          />
        );
      }

      case "crouch": {
        const depth = clamp(t === 0 ? 1 : Math.sin(t * Math.PI), 0, 1);
        const hipY = lerp(472, 644, depth);
        const thigh = lerp(0, -62, depth);
        const knee = lerp(0, 118, depth);
        return (
          <ArticulatedSideBody
            hipX={lerp(210, 166, depth)}
            hipY={hipY}
            torsoDeg={lerp(0, 26, depth)}
            headDeg={lerp(0, -22, depth)}
            nearThighDeg={thigh}
            nearKneeDeg={knee}
            nearFootDeg={-(thigh + knee)}
            farThighDeg={thigh}
            farKneeDeg={knee}
            farFootDeg={-(thigh + knee)}
            nearShoulderDeg={lerp(0, -28, depth)}
            nearElbowDeg={lerp(-6, -46, depth)}
            farShoulderDeg={lerp(0, -24, depth)}
            farElbowDeg={lerp(-6, -42, depth)}
            shadowScale={lerp(1, 1.15, depth)}
          />
        );
      }

      case "pickup": {
        // 0..0.34 bend down to reach floor box -> 0.34..0.52 grasp -> 0.52..0.86 lift up -> 0.86..1 hold steady
        const k = clamp(t, 0, 1);
        const depth =
          k < 0.34
            ? Math.sin((k / 0.34) * (Math.PI / 2))
            : k < 0.52
              ? 1
              : k < 0.86
                ? Math.cos(((k - 0.52) / 0.34) * (Math.PI / 2))
                : 0;
        const carry = k < 0.42 ? 0 : Math.min(1, (k - 0.42) / 0.34);

        const hipX = lerp(200, 152, depth);
        const thigh = lerp(0, -68, depth);
        const knee = lerp(0, 128, depth);
        const legDrop =
          186 * Math.cos(degToRad(thigh)) + 166 * Math.cos(degToRad(thigh + knee)) + 31;
        const hipY = 855 - legDrop;
        const torsoDeg = lerp(2, 54, depth);
        const headDeg = lerp(0, -22, depth);
        const shoulderDeg = lerp(-18, -50, depth);
        const elbowDeg = lerp(-72, -4, depth) * (1 - carry * 0.08);
        const breathe = carry > 0.9 ? Math.sin(k * Math.PI * 4) * 2 : 0;

        // Compute exact world-space hand center so box locks perfectly onto palms once lifted
        const hand = getSideHandWorldPos({
          hipX,
          hipY,
          torsoDeg,
          breathe,
          shoulderDeg,
          elbowDeg,
        });
        const restPos = { cx: 318, cy: 823 };
        const boxPos =
          k < 0.42
            ? restPos
            : { cx: hand.x + 8, cy: hand.y - 12, rot: 0 };

        return (
          <ArticulatedSideBody
            hipX={hipX}
            hipY={hipY}
            torsoDeg={torsoDeg}
            headDeg={headDeg}
            nearThighDeg={thigh}
            nearKneeDeg={knee}
            nearFootDeg={-(thigh + knee)}
            farThighDeg={thigh * 0.96}
            farKneeDeg={knee * 0.96}
            farFootDeg={-(thigh + knee) * 0.96}
            nearShoulderDeg={shoulderDeg}
            nearElbowDeg={elbowDeg}
            farShoulderDeg={shoulderDeg + 4}
            farElbowDeg={elbowDeg - 2}
            breathe={breathe}
            shadowScale={lerp(1, 1.15, depth)}
            propBox={showProp ? boxPos : null}
          />
        );
      }

      case "hold": {
        const breathe = Math.sin(t * Math.PI * 2) * 2.5;
        const shoulderDeg = -18;
        const elbowDeg = -74;
        const hand = getSideHandWorldPos({
          hipX: 196,
          hipY: 472,
          torsoDeg: 1,
          breathe,
          shoulderDeg,
          elbowDeg,
        });
        return (
          <ArticulatedSideBody
            hipX={196}
            hipY={472}
            torsoDeg={1}
            headDeg={1 + Math.sin(t * Math.PI * 2) * 1.2}
            nearShoulderDeg={shoulderDeg}
            nearElbowDeg={elbowDeg}
            farShoulderDeg={shoulderDeg + 4}
            farElbowDeg={elbowDeg - 2}
            breathe={breathe}
            blink={t > 0.72 && t < 0.82 ? 1 : 0}
            propBox={showProp ? { cx: hand.x + 6, cy: hand.y - 12 } : null}
          />
        );
      }

      case "sit": {
        const breathe = Math.sin(t * Math.PI * 2) * 2;
        return (
          <ArticulatedSideBody
            hipX={142}
            hipY={656}
            torsoDeg={2}
            headDeg={2}
            nearThighDeg={-90}
            nearKneeDeg={90}
            nearFootDeg={0}
            farThighDeg={-86}
            farKneeDeg={86}
            farFootDeg={0}
            nearShoulderDeg={-24}
            nearElbowDeg={-58}
            farShoulderDeg={-20}
            farElbowDeg={-54}
            blink={t > 0.65 && t < 0.76 ? 1 : 0}
            breathe={breathe}
            showFloorShadow={false}
          />
        );
      }

      case "sleep": {
        const breathe = Math.sin(t * Math.PI * 2) * 2.5;
        return (
          <g transform="translate(460 245) rotate(-90) scale(0.92) translate(-210 -472)">
            <ArticulatedSideBody
              hipX={210}
              hipY={472}
              torsoDeg={0}
              headDeg={6}
              nearThighDeg={-2}
              nearKneeDeg={4}
              nearFootDeg={0}
              farThighDeg={0}
              farKneeDeg={2}
              farFootDeg={0}
              nearShoulderDeg={2}
              nearElbowDeg={-18}
              farShoulderDeg={0}
              farElbowDeg={-8}
              mouth="sleep"
              blink={1}
              showFloorShadow={false}
              breathe={breathe}
            />
          </g>
        );
      }

      case "idle":
      default: {
        const breathe = Math.sin(t * Math.PI * 2) * 3;
        return (
          <ArticulatedSideBody
            hipX={210}
            hipY={472}
            torsoDeg={0}
            headDeg={Math.sin(t * Math.PI * 2) * 1.5}
            nearShoulderDeg={Math.sin(t * Math.PI * 2) * 2.5}
            nearElbowDeg={-8}
            farShoulderDeg={-Math.sin(t * Math.PI * 2) * 2.5}
            farElbowDeg={-8}
            blink={t > 0.75 && t < 0.85 ? 1 : 0}
            breathe={breathe}
          />
        );
      }
    }
  };

  const isWide = action === "sleep";
  const isMediumWide = action === "run" || action === "pickup";
  const vbW = isWide ? 900 : isMediumWide ? 600 : 420;
  const vbH = isWide ? 460 : 900;
  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      width={String(vbW)}
      height={String(vbH)}
      className={className}
      style={style}
      xmlns="http://www.w3.org/2000/svg"
    >
      {isMediumWide ? <g transform="translate(90 0)">{renderBody()}</g> : renderBody()}
    </svg>
  );
};
