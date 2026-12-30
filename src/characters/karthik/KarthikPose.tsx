import React from "react";
import { KARTHIK_COLORS as C } from "./palette";
import { KarthikHand, type KarthikHandKind } from "./hands";

export type KarthikAction =
  | "idle"
  | "walk"
  | "walkHappy"
  | "walkSad"
  | "walkAngry"
  | "walkSneak"
  | "run"
  | "jump"
  | "crouch"
  | "wave"
  | "talk"
  | "doubleTake"
  | "pickup"
  | "hold"
  | "holdHeavy"
  | "holdChai"
  | "sad"
  | "angry"
  | "sit"
  | "sitDown"
  | "sleep";

/** Phoneme / Viseme shapes for real audio-synced lip-sync (Richard Williams Ch. Dialogue) */
export type KarthikPhoneme = "rest" | "M" | "A" | "E" | "I" | "O" | "U" | "F" | "L";

export interface LipSyncCue {
  /** Frame when the vowel/consonant sound peaks in audio */
  frame: number;
  phoneme: KarthikPhoneme;
}

/**
 * Samples the active phoneme at `currentFrame` with classic 2-frame visual lead
 * (hitting mouth shapes slightly ahead of audio makes cartoon dialogue feel crisp & synced).
 */
export function sampleLipSyncAtFrame(
  cues: LipSyncCue[],
  currentFrame: number,
  leadFrames = 2,
): KarthikPhoneme {
  const probe = currentFrame + leadFrames;
  let active: KarthikPhoneme = "rest";
  for (const cue of cues) {
    if (probe >= cue.frame) active = cue.phoneme;
    else break;
  }
  return active;
}

export interface KarthikActionProps {
  action: KarthikAction;
  /** Normalized progress or continuous phase (0..1) */
  t?: number;
  /** Whether to draw the cardboard parcel/heavy crate during pickup / hold / holdHeavy */
  showProp?: boolean;
  /** Optional explicit phoneme override for audio-synced lip-sync in `talk` */
  phoneme?: KarthikPhoneme;
  className?: string;
  style?: React.CSSProperties;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const degToRad = (d: number) => (d * Math.PI) / 180;

// --- #1 Timing & Spacing Easing Library ---
const easeSmooth = (u: number) => u * u * (3 - 2 * u);
const easeOutCubic = (u: number) => 1 - Math.pow(1 - u, 3);
const easeInCubic = (u: number) => u * u * u;
const easeHeavySlam = (u: number) => (u < 0.65 ? easeInCubic(u / 0.65) * 0.92 : lerp(0.92, 1, easeOutCubic((u - 0.65) / 0.35)));
const easeSnappyOut = (u: number) => 1 - Math.pow(1 - u, 4);

/** Scripted demo cue sheet for `"Hey! Where's that box?"` over 60 frames (2.0 s @ 30 fps) */
export const DEMO_TALK_CUES: LipSyncCue[] = [
  { frame: 0, phoneme: "rest" },
  { frame: 4, phoneme: "A" },   // H-ey!
  { frame: 9, phoneme: "E" },
  { frame: 15, phoneme: "rest" },
  { frame: 20, phoneme: "U" },  // Wh-
  { frame: 23, phoneme: "E" },  // -ere's
  { frame: 29, phoneme: "I" },
  { frame: 34, phoneme: "L" },  // th-at
  { frame: 38, phoneme: "A" },
  { frame: 43, phoneme: "M" },  // b-
  { frame: 46, phoneme: "O" },  // -ox!
  { frame: 53, phoneme: "I" },
  { frame: 57, phoneme: "rest" },
];

/**
 * Exact world-space hand center for the side rig's near arm
 * so held parcels & heavy crates stay 100% locked to the palms.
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

  const localShY = armOriginY + breathe;
  const shX = hipX + armOriginX * Math.cos(rT) - localShY * Math.sin(rT);
  const shY = hipY + armOriginX * Math.sin(rT) + localShY * Math.cos(rT);

  const elX = shX - 132 * Math.sin(rS);
  const elY = shY + 132 * Math.cos(rS);

  return {
    x: elX - 124 * Math.sin(rE),
    y: elY + 124 * Math.cos(rE),
  };
}

/** Standard light parcel box */
const ParcelBox: React.FC<{ cx: number; cy: number; rot?: number; heavy?: boolean }> = ({
  cx,
  cy,
  rot = 0,
  heavy = false,
}) =>
  heavy ? (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      <rect x="-54" y="-43" width="108" height="86" rx="5" fill="#9E6E3E" />
      <rect x="-54" y="-43" width="108" height="20" rx="4" fill="#B5824E" />
      {/* Reinforced crate straps */}
      <rect x="-36" y="-43" width="10" height="86" fill="#5A3C22" opacity="0.68" />
      <rect x="26" y="-43" width="10" height="86" fill="#5A3C22" opacity="0.68" />
      <line x1="-54" y1="-23" x2="54" y2="-23" stroke="#6E4725" strokeWidth="2.4" />
      {/* Bold warning label */}
      <rect x="-20" y="-4" width="40" height="24" rx="3" fill="#FEF3C7" />
      <rect x="-20" y="-4" width="40" height="7" rx="2" fill="#B91C1C" />
      <line x1="-13" y1="9" x2="13" y2="9" stroke="#78350F" strokeWidth="2.4" />
      <line x1="-11" y1="15" x2="9" y2="15" stroke="#78350F" strokeWidth="2" />
    </g>
  ) : (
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

// --- #2 Textbook 8-Keyframe Gait Definitions (Contact -> Down -> Passing/Drive -> Up/Flight) ---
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
  lift?: number;
}

function sampleGaitKeyframes(
  frames: GaitKeyframe[],
  t: number,
  easeFn: (u: number) => number = easeSmooth,
): GaitKeyframe {
  const n = frames.length;
  const wrapped = ((t % 1) + 1) % 1;
  const pos = wrapped * n;
  const i0 = Math.floor(pos) % n;
  const i1 = (i0 + 1) % n;
  const u = pos - Math.floor(pos);
  const k = easeFn(u);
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

const WALK_NEUTRAL_FRAMES: GaitKeyframe[] = [
  { nearThigh: -26, nearKnee: 2, nearFootWorld: -14, farThigh: 22, farKnee: 14, farFootWorld: 20, nearShoulder: 22, nearElbow: -14, farShoulder: -24, farElbow: -26, torsoDeg: 4, headDeg: -3 },
  { nearThigh: -14, nearKnee: 15, nearFootWorld: 0, farThigh: 18, farKnee: 38, farFootWorld: 28, nearShoulder: 16, nearElbow: -16, farShoulder: -16, farElbow: -24, torsoDeg: 5, headDeg: -4 },
  { nearThigh: 0, nearKnee: 2, nearFootWorld: 0, farThigh: -4, farKnee: 56, farFootWorld: 14, nearShoulder: 0, nearElbow: -18, farShoulder: 0, farElbow: -18, torsoDeg: 3, headDeg: -2 },
  { nearThigh: 15, nearKnee: 4, nearFootWorld: 14, farThigh: -20, farKnee: 20, farFootWorld: -6, nearShoulder: -16, nearElbow: -24, farShoulder: 15, farElbow: -15, torsoDeg: 2, headDeg: -1 },
  { nearThigh: 22, nearKnee: 14, nearFootWorld: 20, farThigh: -26, farKnee: 2, farFootWorld: -14, nearShoulder: -24, nearElbow: -26, farShoulder: 22, farElbow: -14, torsoDeg: 4, headDeg: -3 },
  { nearThigh: 18, nearKnee: 38, nearFootWorld: 28, farThigh: -14, farKnee: 15, farFootWorld: 0, nearShoulder: -16, nearElbow: -24, farShoulder: 16, farElbow: -16, torsoDeg: 5, headDeg: -4 },
  { nearThigh: -4, nearKnee: 56, nearFootWorld: 14, farThigh: 0, farKnee: 2, farFootWorld: 0, nearShoulder: 0, nearElbow: -18, farShoulder: 0, farElbow: -18, torsoDeg: 3, headDeg: -2 },
  { nearThigh: -20, nearKnee: 20, nearFootWorld: -6, farThigh: 15, farKnee: 4, farFootWorld: 14, nearShoulder: 15, nearElbow: -15, farShoulder: -16, farElbow: -24, torsoDeg: 2, headDeg: -1 },
];

/** Happy bouncy walk: head up, chest proud, energetic double bounce & big arm swing! */
const WALK_HAPPY_FRAMES: GaitKeyframe[] = [
  { nearThigh: -30, nearKnee: 2, nearFootWorld: -16, farThigh: 25, farKnee: 16, farFootWorld: 24, nearShoulder: 36, nearElbow: -28, farShoulder: -38, farElbow: -42, torsoDeg: -3, headDeg: -6, lift: 4 },
  { nearThigh: -14, nearKnee: 20, nearFootWorld: 0, farThigh: 18, farKnee: 48, farFootWorld: 30, nearShoulder: 22, nearElbow: -32, farShoulder: -24, farElbow: -38, torsoDeg: -1, headDeg: -5, lift: 0 },
  { nearThigh: 0, nearKnee: 2, nearFootWorld: 0, farThigh: -8, farKnee: 68, farFootWorld: 14, nearShoulder: 0, nearElbow: -32, farShoulder: 0, farElbow: -32, torsoDeg: -4, headDeg: -7, lift: 8 },
  { nearThigh: 18, nearKnee: 3, nearFootWorld: 18, farThigh: -26, farKnee: 22, farFootWorld: -8, nearShoulder: -28, nearElbow: -40, farShoulder: 28, farElbow: -28, torsoDeg: -5, headDeg: -8, lift: 16 },
  { nearThigh: 25, nearKnee: 16, nearFootWorld: 24, farThigh: -30, farKnee: 2, farFootWorld: -16, nearShoulder: -38, nearElbow: -42, farShoulder: 36, farElbow: -28, torsoDeg: -3, headDeg: -6, lift: 4 },
  { nearThigh: 18, nearKnee: 48, nearFootWorld: 30, farThigh: -14, farKnee: 20, farFootWorld: 0, nearShoulder: -24, nearElbow: -38, farShoulder: 22, farElbow: -32, torsoDeg: -1, headDeg: -5, lift: 0 },
  { nearThigh: -8, nearKnee: 68, nearFootWorld: 14, farThigh: 0, farKnee: 2, farFootWorld: 0, nearShoulder: 0, nearElbow: -32, farShoulder: 0, farElbow: -32, torsoDeg: -4, headDeg: -7, lift: 8 },
  { nearThigh: -26, nearKnee: 22, nearFootWorld: -8, farThigh: 18, farKnee: 3, farFootWorld: 18, nearShoulder: 28, nearElbow: -28, farShoulder: -28, farElbow: -40, torsoDeg: -5, headDeg: -8, lift: 16 },
];

/** Sad shuffle: slumped torso, bowed head, low short steps, limp tiny arm sway! */
const WALK_SAD_FRAMES: GaitKeyframe[] = [
  { nearThigh: -15, nearKnee: 10, nearFootWorld: -4, farThigh: 14, farKnee: 14, farFootWorld: 10, nearShoulder: 6, nearElbow: -4, farShoulder: -6, farElbow: -6, torsoDeg: 14, headDeg: 14 },
  { nearThigh: -8, nearKnee: 18, nearFootWorld: 0, farThigh: 10, farKnee: 24, farFootWorld: 10, nearShoulder: 4, nearElbow: -6, farShoulder: -4, farElbow: -6, torsoDeg: 16, headDeg: 16 },
  { nearThigh: 0, nearKnee: 12, nearFootWorld: 0, farThigh: -2, farKnee: 30, farFootWorld: 4, nearShoulder: 0, nearElbow: -5, farShoulder: 0, farElbow: -5, torsoDeg: 14, headDeg: 14 },
  { nearThigh: 10, nearKnee: 10, nearFootWorld: 6, farThigh: -12, farKnee: 16, farFootWorld: -2, nearShoulder: -5, nearElbow: -6, farShoulder: 5, farElbow: -4, torsoDeg: 13, headDeg: 13 },
  { nearThigh: 14, nearKnee: 14, nearFootWorld: 10, farThigh: -15, farKnee: 10, farFootWorld: -4, nearShoulder: -6, nearElbow: -6, farShoulder: 6, farElbow: -4, torsoDeg: 14, headDeg: 14 },
  { nearThigh: 10, nearKnee: 24, nearFootWorld: 10, farThigh: -8, farKnee: 18, farFootWorld: 0, nearShoulder: -4, nearElbow: -6, farShoulder: 4, farElbow: -6, torsoDeg: 16, headDeg: 16 },
  { nearThigh: -2, nearKnee: 30, nearFootWorld: 4, farThigh: 0, farKnee: 12, farFootWorld: 0, nearShoulder: 0, nearElbow: -5, farShoulder: 0, farElbow: -5, torsoDeg: 14, headDeg: 14 },
  { nearThigh: -12, nearKnee: 16, nearFootWorld: -2, farThigh: 10, farKnee: 10, farFootWorld: 6, nearShoulder: 5, nearElbow: -4, farShoulder: -5, farElbow: -6, torsoDeg: 13, headDeg: 13 },
];

/** Angry stomp: aggressive forward lean, heavy knee lift, flat slam-down, tight clenched fists! */
const WALK_ANGRY_FRAMES: GaitKeyframe[] = [
  { nearThigh: -28, nearKnee: 4, nearFootWorld: -2, farThigh: 24, farKnee: 18, farFootWorld: 24, nearShoulder: 34, nearElbow: -64, farShoulder: -36, farElbow: -68, torsoDeg: 12, headDeg: -8 },
  { nearThigh: -12, nearKnee: 22, nearFootWorld: 0, farThigh: 16, farKnee: 52, farFootWorld: 28, nearShoulder: 18, nearElbow: -68, farShoulder: -20, farElbow: -66, torsoDeg: 14, headDeg: -10 },
  { nearThigh: 0, nearKnee: 6, nearFootWorld: 0, farThigh: -10, farKnee: 74, farFootWorld: 10, nearShoulder: 0, nearElbow: -68, farShoulder: 0, farElbow: -68, torsoDeg: 11, headDeg: -7 },
  { nearThigh: 18, nearKnee: 4, nearFootWorld: 16, farThigh: -28, farKnee: 36, farFootWorld: -4, nearShoulder: -26, nearElbow: -68, farShoulder: 26, farElbow: -64, torsoDeg: 10, headDeg: -6 },
  { nearThigh: 24, nearKnee: 18, nearFootWorld: 24, farThigh: -28, farKnee: 4, farFootWorld: -2, nearShoulder: -36, nearElbow: -68, farShoulder: 34, farElbow: -64, torsoDeg: 12, headDeg: -8 },
  { nearThigh: 16, nearKnee: 52, nearFootWorld: 28, farThigh: -12, farKnee: 22, farFootWorld: 0, nearShoulder: -20, nearElbow: -66, farShoulder: 18, farElbow: -68, torsoDeg: 14, headDeg: -10 },
  { nearThigh: -10, nearKnee: 74, nearFootWorld: 10, farThigh: 0, farKnee: 6, farFootWorld: 0, nearShoulder: 0, nearElbow: -68, farShoulder: 0, farElbow: -68, torsoDeg: 11, headDeg: -7 },
  { nearThigh: -28, nearKnee: 36, nearFootWorld: -4, farThigh: 18, farKnee: 4, farFootWorld: 16, nearShoulder: 26, nearElbow: -64, farShoulder: -26, farElbow: -68, torsoDeg: 10, headDeg: -6 },
];

/** Sneaky tiptoe: crouched stealth posture, heels lifted high on balls of feet, watchful eyes! */
const WALK_SNEAK_FRAMES: GaitKeyframe[] = [
  { nearThigh: -46, nearKnee: 42, nearFootWorld: 26, farThigh: 12, farKnee: 44, farFootWorld: 30, nearShoulder: 18, nearElbow: -82, farShoulder: -24, farElbow: -86, torsoDeg: 24, headDeg: -18 },
  { nearThigh: -26, nearKnee: 52, nearFootWorld: 24, farThigh: 14, farKnee: 64, farFootWorld: 34, nearShoulder: 10, nearElbow: -86, farShoulder: -14, farElbow: -88, torsoDeg: 26, headDeg: -20 },
  { nearThigh: -14, nearKnee: 36, nearFootWorld: 24, farThigh: -32, farKnee: 86, farFootWorld: 28, nearShoulder: 0, nearElbow: -90, farShoulder: 0, farElbow: -90, torsoDeg: 22, headDeg: -16 },
  { nearThigh: 2, nearKnee: 32, nearFootWorld: 28, farThigh: -46, farKnee: 62, farFootWorld: 26, nearShoulder: -14, nearElbow: -88, farShoulder: 12, farElbow: -84, torsoDeg: 20, headDeg: -14 },
  { nearThigh: 12, nearKnee: 44, nearFootWorld: 30, farThigh: -46, farKnee: 42, farFootWorld: 26, nearShoulder: -24, nearElbow: -86, farShoulder: 18, farElbow: -82, torsoDeg: 24, headDeg: -18 },
  { nearThigh: 14, nearKnee: 64, nearFootWorld: 34, farThigh: -26, farKnee: 52, farFootWorld: 24, nearShoulder: -14, nearElbow: -88, farShoulder: 10, farElbow: -86, torsoDeg: 26, headDeg: -20 },
  { nearThigh: -32, nearKnee: 86, nearFootWorld: 28, farThigh: -14, farKnee: 36, farFootWorld: 24, nearShoulder: 0, nearElbow: -90, farShoulder: 0, farElbow: -90, torsoDeg: 22, headDeg: -16 },
  { nearThigh: -46, nearKnee: 62, nearFootWorld: 26, farThigh: 2, farKnee: 32, farFootWorld: 28, nearShoulder: 12, nearElbow: -84, farShoulder: -14, farElbow: -88, torsoDeg: 20, headDeg: -14 },
];

/** 8-Keyframe Run Cycle: Contact -> Down (Squash) -> Drive -> Flight (Airborne!) */
const RUN_FRAMES: GaitKeyframe[] = [
  { nearThigh: -26, nearKnee: 14, nearFootWorld: -10, farThigh: 26, farKnee: 74, farFootWorld: 34, nearShoulder: 36, nearElbow: -86, farShoulder: -38, farElbow: -88, torsoDeg: 17, headDeg: -13, lift: 0 },
  { nearThigh: -6, nearKnee: 28, nearFootWorld: 0, farThigh: 4, farKnee: 92, farFootWorld: 22, nearShoulder: 14, nearElbow: -90, farShoulder: -14, farElbow: -86, torsoDeg: 19, headDeg: -14, lift: 0 },
  { nearThigh: 30, nearKnee: 6, nearFootWorld: 26, farThigh: -34, farKnee: 66, farFootWorld: 10, nearShoulder: -34, nearElbow: -84, farShoulder: 34, farElbow: -90, torsoDeg: 20, headDeg: -15, lift: 6 },
  { nearThigh: 36, nearKnee: 56, nearFootWorld: 32, farThigh: -36, farKnee: 28, farFootWorld: -8, nearShoulder: -42, nearElbow: -86, farShoulder: 40, farElbow: -88, torsoDeg: 16, headDeg: -12, lift: 32 },
  { nearThigh: 26, nearKnee: 74, nearFootWorld: 34, farThigh: -26, farKnee: 14, farFootWorld: -10, nearShoulder: -38, nearElbow: -88, farShoulder: 36, farElbow: -86, torsoDeg: 17, headDeg: -13, lift: 0 },
  { nearThigh: 4, nearKnee: 92, nearFootWorld: 22, farThigh: -6, farKnee: 28, farFootWorld: 0, nearShoulder: -14, nearElbow: -86, farShoulder: 14, farElbow: -90, torsoDeg: 19, headDeg: -14, lift: 0 },
  { nearThigh: -34, nearKnee: 66, nearFootWorld: 10, farThigh: 30, farKnee: 6, farFootWorld: 26, nearShoulder: 34, nearElbow: -90, farShoulder: -34, farElbow: -84, torsoDeg: 20, headDeg: -15, lift: 6 },
  { nearThigh: -36, nearKnee: 28, nearFootWorld: -8, farThigh: 36, farKnee: 56, farFootWorld: 32, nearShoulder: 40, nearElbow: -88, farShoulder: -42, farElbow: -86, torsoDeg: 16, headDeg: -12, lift: 32 },
];

interface SideAngles {
  hipX?: number;
  hipY?: number;
  torsoDeg?: number;
  headDeg?: number;
  hairLagDeg?: number;
  hairBounceY?: number;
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
  fists?: boolean;
  nearHand?: KarthikHandKind;
  farHand?: KarthikHandKind;
  showFarArm?: boolean;
  blink?: number;
  brow?: "neutral" | "focused" | "sad" | "angry" | "happy" | "surprised";
  mouth?: "smile" | "closed" | "talk" | "effort" | "sad" | "sleep";
  shadowScale?: number;
  shadowOpacity?: number;
  showFloorShadow?: boolean;
  breathe?: number;
  squashX?: number;
  squashY?: number;
  propBox?: { cx: number; cy: number; rot?: number; heavy?: boolean } | null;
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
    <circle cx="0" cy="0" r="24" fill={pantsCol} />
    {/* Straight-front vs curved-back thigh */}
    <path d="M-24 0 L24 0 L19 186 L-18 186 C-26 124 -27 62 -24 0 Z" fill={pantsCol} />
    <g transform="translate(0 186)">
      <circle cx="0" cy="0" r="19" fill={pantsCol} />
      <g transform={`rotate(${kneeDeg} 0 0)`}>
        {/* Sculpted calf taper -> slimmer ankle */}
        <path d="M-19 0 L19 0 L13 150 L-12 150 C-19 112 -25 56 -19 0 Z" fill={pantsCol} />
        <path d="M-16 8 Q-4 14 8 8" fill="none" stroke={C.pantsShadow} strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
        <rect x="-8" y="142" width="16" height="28" rx="6" fill={skinCol} />
        {/* 3D-wrapped curved trouser cuff */}
        <path d="M-16 138 Q0 145 17 138 L16 154 Q0 162 -17 154 Z" fill={cuffCol} />
        <g transform={`translate(0 166) rotate(${footDeg} 0 0)`}>
          {/* Chunkier balanced sneaker */}
          <path
            d="M-22 2 C-26 6 -27 14 -27 23 L-27 26 C-27 29 -24 31 -20 31 L60 31 C66 31 69 26 66 20 C62 12 52 7 32 5 L8 -1 C0 3 -14 3 -22 2 Z"
            fill={shoeCol}
          />
          <path d="M-22 2 C-26 6 -27 14 -27 21 L-11 21 L-10 2 Z" fill={accentCol} />
          <path d="M22 6 L14 4 L7 21 L16 21 Z" fill={accentCol} />
          <path d="M10 3 L3 1 L-4 21 L4 21 Z" fill={stripeCol} />
          <path d="M-27 21 L66 21 L66 26 C66 30 63 31 59 31 L-21 31 C-25 31 -28 28 -27 23 Z" fill={soleCol} />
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
  hand?: KarthikHandKind;
}> = ({ shoulderDeg, elbowDeg, skinCol, shirtCol, cuffCol, fist = false, hand }) => {
  const effectiveHand: KarthikHandKind = hand ?? (fist ? "fist" : "relaxed");
  return (
    <g transform={`rotate(${shoulderDeg} 0 0)`}>
      <circle cx="0" cy="0" r="13" fill={skinCol} />
      <path d="M-12 14 C-16 56 -15 96 -11 132 L11 132 C14 96 15 56 12 14 Z" fill={skinCol} />
      {/* 3D-wrapped curved short sleeve */}
      <circle cx="0" cy="2" r="19" fill={shirtCol} />
      <path d="M-18 -6 C-24 14 -23 40 -20 66 Q2 78 23 66 C25 40 24 14 16 -6 Z" fill={shirtCol} />
      <path d="M-20 62 Q2 76 23 62 L22 74 Q2 88 -21 74 Z" fill={cuffCol} />
      <g transform="translate(0 132)">
        <circle cx="0" cy="0" r="11" fill={skinCol} />
        <g transform={`rotate(${elbowDeg} 0 0)`}>
          <path d="M-11 0 L11 0 C13 38 9 76 6 112 L-6 112 C-9 76 -12 38 -11 0 Z" fill={skinCol} />
          <path d="M-7 1 Q-1 5 3 -1" fill="none" stroke={C.skinShadow} strokeWidth="1.6" strokeLinecap="round" opacity="0.48" />
          {effectiveHand === "chaiGrip" ? (
            <KarthikHand
              kind="chaiGrip"
              fill={skinCol}
              line={C.skinLine}
              transform="translate(2 128) rotate(90) scale(0.95)"
            />
          ) : effectiveHand === "wavePalm" ? (
            <KarthikHand
              kind="wavePalm"
              fill={skinCol}
              line={C.skinLine}
              mirrorX
              transform="translate(0 134) rotate(180) scale(0.68)"
            />
          ) : effectiveHand === "fist" ? (
            <KarthikHand
              kind="fist"
              fill={skinCol}
              line={C.skinLine}
              transform="translate(0 118) rotate(90) scale(0.84)"
            />
          ) : (
            <KarthikHand
              kind={effectiveHand}
              fill={skinCol}
              line={C.skinLine}
              transform="translate(0 112) scale(0.9)"
            />
          )}
        </g>
      </g>
    </g>
  );
};

const ArticulatedSideBody: React.FC<SideAngles> = ({
  hipX = 210,
  hipY = 472,
  torsoDeg = 0,
  headDeg = 0,
  hairLagDeg = 0,
  hairBounceY = 0,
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
  fists = false,
  nearHand,
  farHand,
  showFarArm = true,
  blink = 0,
  brow = "neutral",
  mouth = "smile",
  shadowScale = 1,
  shadowOpacity = 0.16,
  showFloorShadow = true,
  breathe = 0,
  squashX = 1,
  squashY = 1,
  propBox = null,
}) => {
  const eyeScaleY = Math.max(0.06, 1 - blink);
  const sideBrowD =
    brow === "focused"
      ? "M13 -65 Q24 -66 34 -60"
      : brow === "angry"
        ? "M12 -68 Q24 -61 35 -58"
        : brow === "sad"
          ? "M13 -59 Q24 -64 34 -68"
          : brow === "happy"
            ? "M13 -70 Q24 -76 34 -70"
            : brow === "surprised"
              ? "M13 -76 Q24 -84 34 -75"
              : "M13 -67 Q24 -71 34 -65";

  return (
    <>
      {showFloorShadow && (
        <ellipse
          cx={hipX + 2}
          cy="857"
          rx={86 * shadowScale * squashX}
          ry={12 * Math.max(0.6, shadowScale)}
          fill="#1E293B"
          opacity={shadowOpacity}
        />
      )}

      {/* #5 Floor-anchored Squash & Stretch wrapper keeps sneakers 100% locked to y=855! */}
      <g transform={`translate(${hipX} 855) scale(${squashX} ${squashY}) translate(${-hipX} -855)`}>
        <g transform={`translate(${hipX} ${hipY})`}>
          {/* FAR LEG */}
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

          {/* FAR ARM */}
          {showFarArm && (
            <g transform={`rotate(${torsoDeg} 0 0) translate(8 ${-210 + breathe})`}>
              <SideLimbArm
                shoulderDeg={farShoulderDeg}
                elbowDeg={farElbowDeg}
                skinCol={C.skinShadow}
                shirtCol={C.shirtShadow}
                cuffCol={C.shirtDetail}
                fist={fists}
                hand={farHand}
              />
            </g>
          )}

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

          {/* Pelvis cap tucked neatly under shirt hem */}
          <ellipse cx="0" cy="10" rx="26" ry="20" fill={C.pantsBase} />

          {/* S-CURVE v12 TORSO + NECK + HEAD */}
          <g transform={`rotate(${torsoDeg} 0 0) translate(0 ${breathe})`}>
            <path
              d="M-22 -248 C-40 -238 -46 -214 -42 -182 C-36 -142 -28 -96 -34 -22 C-36 -4 -30 8 -20 12 Q2 24 36 12 C42 8 42 -8 38 -24 C32 -62 32 -106 38 -150 C44 -198 38 -236 20 -250 Z"
              fill={C.shirtBase}
            />
            <path
              d="M-32 4 Q2 18 36 4"
              fill="none"
              stroke={C.shirtDetail}
              strokeWidth="1.6"
              opacity="0.45"
            />
            <path d="M-16 -288 L18 -286 L22 -246 L-22 -244 Z" fill={C.skinBase} />
            <path d="M-16 -286 C-6 -272 6 -266 20 -269 L18 -286 Z" fill={C.skinShadow} opacity="0.32" />
            <path d="M-24 -254 Q2 -258 24 -252 L28 -236 L10 -224 L-22 -242 Z" fill={C.shirtBase} />
            <path
              d="M-24 -254 Q2 -258 24 -252 L28 -236 L10 -224"
              fill="none"
              stroke={C.shirtDetail}
              strokeWidth="1.7"
              strokeLinejoin="round"
              opacity="0.55"
            />

            {/* PROFILE HEAD w/ thicker upper eyelid, lowered eye & follow-through hair spring! */}
            <g transform={`translate(0 -284) scale(1.06) rotate(${headDeg} 0 0)`}>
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
                  <ellipse cx="21" cy="-48" rx="8.6" ry={brow === "surprised" ? 9.8 : 7.8} fill={C.sclera} />
                  <circle cx="25.2" cy="-48" r={brow === "surprised" ? 4.4 : 5.6} fill={C.iris} />
                  <circle cx="27" cy="-50.2" r="1.5" fill={C.catchlight} />
                  <path
                    d={brow === "angry" ? "M11 -52 Q22 -55 31 -46" : "M12 -49 Q22 -58 30 -49"}
                    fill="none"
                    stroke={C.hairBase}
                    strokeWidth="4.4"
                    strokeLinecap="round"
                  />
                </g>
              )}
              <path
                d={sideBrowD}
                fill="none"
                stroke={C.brow}
                strokeWidth={brow === "angry" ? 4.4 : 3.8}
                strokeLinecap="round"
              />
              {mouth === "talk" ? (
                <path d="M32 -15 L23 -14 Q25 -5 31 -5 Z" fill="#5B2A22" />
              ) : mouth === "effort" ? (
                <path d="M32 -14 L21 -13 Q23 -7 30 -8 Z" fill="#5B2A22" />
              ) : mouth === "sad" ? (
                <path
                  d="M32 -10 Q26 -16 21 -12"
                  fill="none"
                  stroke={C.skinLine}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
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
                  d={brow === "happy" ? "M33 -15 Q26 -8 20 -13" : "M32 -14 Q26 -12 21 -15"}
                  fill="none"
                  stroke={C.skinLine}
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              )}

              {/* Crown hair w/ #4 secondary overlapping spring */}
              <g transform={`translate(0 ${hairBounceY}) rotate(${hairLagDeg} -4 -80)`}>
                <path
                  d="M-44 -54 C-49 -86 -39 -116 -16 -126 C4 -135 28 -129 38 -110 C44 -100 42 -89 34 -84 C26 -94 13 -96 -2 -88 C-14 -81 -21 -67 -22 -50 C-23 -34 -23 -20 -26 -12 C-35 -22 -41 -36 -44 -54 Z"
                  fill={C.hairBase}
                />
                <path
                  d="M-34 -114 C-34 -128 -16 -134 6 -130 C18 -136 34 -128 38 -114 C22 -122 4 -120 -12 -112 Z"
                  fill={C.hairBase}
                />
              </g>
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

        {propBox && (
          <ParcelBox cx={propBox.cx} cy={propBox.cy} rot={propBox.rot ?? 0} heavy={propBox.heavy} />
        )}

        <g transform={`translate(${hipX} ${hipY}) rotate(${torsoDeg} 0 0) translate(-4 ${-212 + breathe})`}>
          <SideLimbArm
            shoulderDeg={nearShoulderDeg}
            elbowDeg={nearElbowDeg}
            skinCol={C.skinBase}
            shirtCol={C.shirtBase}
            cuffCol={C.shirtShadow}
            fist={fists}
            hand={nearHand}
          />
        </g>
      </g>
    </>
  );
};

interface FrontPoseConfig {
  mood: "happy" | "talk" | "sad" | "angry" | "neutral" | "surprised";
  headTilt?: number;
  headDropY?: number;
  bodyDropY?: number;
  jumpY?: number;
  breathe?: number;
  blink?: number;
  phoneme?: KarthikPhoneme;
  pupilOffsetX?: number;
  leftShoulderDeg?: number;
  leftElbowDeg?: number;
  rightShoulderDeg?: number;
  rightElbowDeg?: number;
  openWaveHand?: boolean;
  fists?: boolean;
  stanceSpread?: number;
  shakeX?: number;
  squashX?: number;
  squashY?: number;
  hairBounceY?: number;
}

/** 8 distinct crisp phoneme mouth shapes for real audio-synced lip-sync */
const renderPhonemeMouth = (p: KarthikPhoneme) => {
  switch (p) {
    case "M":
      return <line x1="198" y1="177" x2="222" y2="177" stroke={C.skinLine} strokeWidth="3.2" strokeLinecap="round" />;
    case "A":
      return (
        <g>
          <path d="M196 172 Q210 175 224 172 Q223 190 210 191 Q197 190 196 172 Z" fill="#5B2A22" />
          <path d="M198 173 Q210 176 222 173 L220 177 Q210 178.5 200 177 Z" fill="#FAF8F4" />
          <ellipse cx="210" cy="186" rx="8" ry="3.8" fill="#B85C54" />
        </g>
      );
    case "E":
      return (
        <g>
          <path d="M194 174 Q210 176 226 174 Q225 184 210 185 Q195 184 194 174 Z" fill="#5B2A22" />
          <path d="M196 175 Q210 177 224 175 L223 179 Q210 180 197 179 Z" fill="#FAF8F4" />
        </g>
      );
    case "I":
      return (
        <g>
          <rect x="197" y="174" width="26" height="8" rx="4" fill="#5B2A22" />
          <rect x="199" y="175" width="22" height="3.5" rx="1.5" fill="#FAF8F4" />
        </g>
      );
    case "O":
      return (
        <g>
          <ellipse cx="210" cy="180" rx="8.8" ry="10.2" fill="#5B2A22" />
          <ellipse cx="210" cy="186.5" rx="5.5" ry="2.8" fill="#B85C54" />
        </g>
      );
    case "U":
      return <ellipse cx="210" cy="179" rx="5.5" ry="6.2" fill="#5B2A22" />;
    case "F":
      return (
        <g>
          <path d="M197 175 Q210 180 223 175 L221 182 Q210 184 199 182 Z" fill="#FAF8F4" />
          <path d="M197 180 Q210 184 223 180" fill="none" stroke={C.skinLine} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    case "L":
      return (
        <g>
          <path d="M197 173 Q210 175 223 173 Q222 186 210 187 Q198 186 197 173 Z" fill="#5B2A22" />
          <path d="M199 174 Q210 176 221 174 L220 177.5 Q210 178.5 200 177.5 Z" fill="#FAF8F4" />
          <path d="M203 185 Q210 177 217 185 Z" fill="#D1746B" />
        </g>
      );
    case "rest":
    default:
      return <path d="M198 175 Q210 181 222 175" fill="none" stroke={C.skinLine} strokeWidth="2.6" strokeLinecap="round" />;
  }
};

const FrontKarthikPose: React.FC<FrontPoseConfig> = ({
  mood,
  headTilt = 0,
  headDropY = 0,
  bodyDropY = 0,
  jumpY = 0,
  breathe = 0,
  blink = 0,
  phoneme = "rest",
  pupilOffsetX = 0,
  leftShoulderDeg = 6,
  leftElbowDeg = 0,
  rightShoulderDeg = -6,
  rightElbowDeg = 0,
  openWaveHand = false,
  fists = false,
  stanceSpread = 0,
  shakeX = 0,
  squashX = 1,
  squashY = 1,
  hairBounceY = 0,
}) => {
  const isBlink = blink > 0.72;
  const eyeRy =
    mood === "surprised"
      ? 11.4
      : mood === "angry"
        ? 6.4
        : mood === "sad"
          ? 6.2
          : mood === "happy"
            ? 8.2
            : 7.8;
  const irisR = mood === "surprised" ? 3.9 : 5.9;
  const pupilY = mood === "sad" ? 143 : 141;

  const leftBrowD =
    mood === "surprised"
      ? "M179 112 Q192 98 205 109"
      : mood === "angry"
        ? "M180 116 L205 129"
        : mood === "sad"
          ? "M181 128 Q192 124 203 117"
          : mood === "talk"
            ? "M181 121 Q192 115 203 119"
            : mood === "neutral"
              ? "M181 124 Q192 119 203 122"
              : "M181 120 Q192 114 203 118";
  const rightBrowD =
    mood === "surprised"
      ? "M241 112 Q228 98 215 109"
      : mood === "angry"
        ? "M240 116 L215 129"
        : mood === "sad"
          ? "M239 128 Q228 124 217 117"
          : mood === "talk"
            ? "M239 121 Q228 115 217 119"
            : mood === "neutral"
              ? "M239 122 Q228 119 217 124"
              : "M239 120 Q228 114 217 118";

  const upperY = breathe + bodyDropY;
  const shoulderSlump = mood === "sad" ? 8 : mood === "angry" ? -2 : 0;

  return (
    <g>
      <ellipse
        cx={210 + shakeX}
        cy="857"
        rx={(94 + stanceSpread * 0.8) * (1 - Math.abs(jumpY) * 0.006)}
        ry="12"
        fill="#1E293B"
        opacity={0.16 * (1 - Math.abs(jumpY) * 0.01)}
      />

      <g transform={`translate(${210 + shakeX} ${855 + jumpY}) scale(${squashX} ${squashY}) translate(-210 -855)`}>
        {/* Grounded Legs */}
        <g transform={`translate(${-stanceSpread} 0)`}>
          <rect x="159" y="806" width="21" height="32" rx="7" fill={C.skinBase} />
          <path d="M148 468 L207 468 L204 544 L192 664 L184 812 C183 817 179 820 173 820 L161 820 C155 820 151 816 151 811 L147 660 L144 532 Z" fill={C.pantsBase} />
          <path d="M156 656 Q169 663 183 655" fill="none" stroke={C.pantsShadow} strokeWidth="2.8" strokeLinecap="round" />
          <rect x="148" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
          <g transform="translate(168.5 0)">
            <path d="M-21 820 Q0 815 21 820 L22 831 Q0 835 -22 831 Z" fill={C.shoeAccent} />
            <path d="M-12 817 Q0 813 12 817 L13 829 L-13 829 Z" fill={C.shoeUpper} />
            <line x1="-6" y1="818" x2="6" y2="818" stroke={C.shoeStripe} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M-21 822 L21 822 C25 829 23 838 22 847 L-28 847 C-29 838 -25 829 -21 822 Z" fill={C.shoeUpper} />
            <path d="M-22 827 L-15 828 L-18 845 L-24 845 Z" fill={C.shoeAccent} />
            <path d="M-16 832 L-11 832 L-13 845 L-17 845 Z" fill={C.shoeStripe} />
            <path d="M-26 845 C-23 836 17 836 20 845" fill="none" stroke={C.shoeShade} strokeWidth="2.0" strokeLinecap="round" />
            <path d="M-8 825 L8 825 M-9 829 L9 829 M-10 833 L10 833" stroke={C.shoeAccent} strokeWidth="2.0" strokeLinecap="round" />
            <path d="M-28 846 L22 846 L22 850 C22 853.5 19 855 15 855 L-21 855 C-25 855 -28 853.5 -28 850 Z" fill={C.shoeSole} />
          </g>
        </g>
        <g transform={`translate(${stanceSpread} 0)`}>
          <rect x="240" y="806" width="21" height="32" rx="7" fill={C.skinBase} />
          <path d="M213 468 L272 468 L276 532 L273 660 L269 811 C269 816 265 820 259 820 L247 820 C241 820 237 817 236 812 L228 664 L216 544 Z" fill={C.pantsBase} />
          <path d="M237 655 Q251 663 264 656" fill="none" stroke={C.pantsShadow} strokeWidth="2.8" strokeLinecap="round" />
          <rect x="232" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
          <g transform="translate(251.5 0)">
            <path d="M-21 820 Q0 815 21 820 L22 831 Q0 835 -22 831 Z" fill={C.shoeAccent} />
            <path d="M-12 817 Q0 813 12 817 L13 829 L-13 829 Z" fill={C.shoeUpper} />
            <line x1="-6" y1="818" x2="6" y2="818" stroke={C.shoeStripe} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M-21 822 L21 822 C25 829 29 838 28 847 L-22 847 C-23 838 -25 829 -21 822 Z" fill={C.shoeUpper} />
            <path d="M22 827 L15 828 L18 845 L24 845 Z" fill={C.shoeAccent} />
            <path d="M16 832 L11 832 L13 845 L17 845 Z" fill={C.shoeStripe} />
            <path d="M-20 845 C-17 836 23 836 26 845" fill="none" stroke={C.shoeShade} strokeWidth="2.0" strokeLinecap="round" />
            <path d="M-8 825 L8 825 M-9 829 L9 829 M-10 833 L10 833" stroke={C.shoeAccent} strokeWidth="2.0" strokeLinecap="round" />
            <path d="M-22 846 L28 846 L28 850 C28 853.5 25 855 21 855 L-15 855 C-19 855 -22 853.5 -22 850 Z" fill={C.shoeSole} />
          </g>
        </g>
        <path
          d={`M${146 - stanceSpread * 0.5} 468 L${274 + stanceSpread * 0.5} 468 L${271 + stanceSpread * 0.5} 516 L216 516 L210 500 L204 516 L${149 - stanceSpread * 0.5} 516 Z`}
          fill={C.pantsBase}
        />

        <g transform={`translate(0 ${upperY})`}>
          {/* Viewer's LEFT arm */}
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

          {/* Viewer's RIGHT arm */}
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
                <KarthikHand
                  kind="wavePalm"
                  fill={C.skinBase}
                  line={C.skinLine}
                  mirrorX
                  transform="translate(0 134) rotate(180) scale(0.7)"
                />
              ) : fists ? (
                <KarthikHand
                  kind="fist"
                  fill={C.skinBase}
                  line={C.skinLine}
                  transform="translate(0 118) rotate(90) scale(0.84)"
                />
              ) : (
                <KarthikHand
                  kind="relaxed"
                  fill={C.skinBase}
                  line={C.skinLine}
                  mirrorX
                  transform="translate(0 112) scale(0.9)"
                />
              )}
            </g>
          </g>

          {/* Torso */}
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

          {/* Expressive Head */}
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
                <circle cx={193.5 + pupilOffsetX} cy={pupilY} r={irisR} fill={C.iris} />
                <circle cx={195.8 + pupilOffsetX} cy={pupilY - 2.2} r={mood === "surprised" ? 1.4 : 1.9} fill={C.catchlight} />
                <path
                  d={mood === "angry" ? "M180 135 Q192 132 204 140" : mood === "sad" ? "M181 141 Q192 134 203 137" : "M181 139.5 Q192 130.5 203 139"}
                  fill="none"
                  stroke={C.hairBase}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <ellipse cx="228" cy="141" rx="10.8" ry={eyeRy} fill={C.sclera} />
                <circle cx={226.5 + pupilOffsetX} cy={pupilY} r={irisR} fill={C.iris} />
                <circle cx={228.8 + pupilOffsetX} cy={pupilY - 2.2} r={mood === "surprised" ? 1.4 : 1.9} fill={C.catchlight} />
                <path
                  d={mood === "angry" ? "M240 135 Q228 132 216 140" : mood === "sad" ? "M239 141 Q228 134 217 137" : "M217 139 Q228 130.5 239 139.5"}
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

            {mood === "talk" ? (
              renderPhonemeMouth(phoneme)
            ) : mood === "surprised" ? (
              <ellipse cx="210" cy="180" rx="10.5" ry="12" fill="#5B2A22" />
            ) : mood === "sad" ? (
              <path d="M196 181 Q210 170 224 181" fill="none" stroke={C.skinLine} strokeWidth="3" strokeLinecap="round" />
            ) : mood === "angry" ? (
              <g>
                <path d="M194 180 Q210 172 226 180 L224 186 Q210 181 196 186 Z" fill="#5B2A22" />
                <line x1="196" y1="180" x2="224" y2="180" stroke="#FAF8F4" strokeWidth="3.2" strokeLinecap="round" />
              </g>
            ) : mood === "neutral" ? (
              <path d="M199 175 Q210 180 221 175" fill="none" stroke={C.skinLine} strokeWidth="2.6" strokeLinecap="round" />
            ) : (
              <g>
                <path d="M197 173 Q210 176 223 173 Q221 185 210 186 Q199 185 197 173 Z" fill="#5B2A22" />
                <path d="M199 174 Q210 176 221 174 L219 177 Q210 179 201 177 Z" fill="#FAF8F4" />
              </g>
            )}

            <g transform={`translate(0 ${hairBounceY})`}>
              <path d="M170 126 C165 104 168 83 177 72 C186 61 202 56 218 58 C234 59 247 67 254 80 C260 94 258 112 250 127 C246 122 244 114 241 107 C235 94 225 89 211 93 C202 95 195 102 186 103 C179 105 174 115 173 126 Z" fill={C.hairBase} />
              <path d="M176 74 C172 65 180 61 190 65 C187 56 201 52 216 58 C224 52 238 58 243 67 C252 65 259 74 255 85 C244 74 230 69 212 72 C195 74 184 75 176 74 Z" fill={C.hairBase} />
              <path d="M189 100 C201 94 213 88 222 87 C214 97 206 102 197 105 Z" fill={C.hairBase} />
            </g>
            <path d="M171 118 L177 119 L175 135 Q173 137 171 131 Z" fill={C.hairBase} />
            <path d="M243 119 L249 118 L249 131 Q247 137 245 135 Z" fill={C.hairBase} />
          </g>
        </g>
      </g>
    </g>
  );
};

/** Helper to render any 8-keyframe gait with true overlapping follow-through (#4) & timing ease (#1) */
function renderGaitWithOverlap(opts: {
  frames: GaitKeyframe[];
  t: number;
  easeFn?: (u: number) => number;
  brow?: SideAngles["brow"];
  mouth?: SideAngles["mouth"];
  fists?: boolean;
  stompSquash?: boolean;
  blink?: number;
}) {
  const {
    frames,
    t,
    easeFn = easeSmooth,
    brow = "neutral",
    mouth = "smile",
    fists = false,
    stompSquash = false,
    blink = 0,
  } = opts;
  const kf = sampleGaitKeyframes(frames, t, easeFn);
  // #4 Overlapping follow-through: elbows, head & hair trail slightly behind hips/shoulders!
  const kfLag = sampleGaitKeyframes(frames, t - 0.055, easeFn);
  const hairBounce = Math.sin(t * Math.PI * 4 - 0.8) * (stompSquash ? 3.5 : 2.2);
  const hairLagDeg = (kfLag.torsoDeg - kf.torsoDeg) * 0.7;

  const maxDrop = Math.max(
    legSoleDropY(kf.nearThigh, kf.nearKnee, kf.nearFootWorld),
    legSoleDropY(kf.farThigh, kf.farKnee, kf.farFootWorld),
  );
  const lift = kf.lift ?? 0;
  const hipY = 855 - maxDrop - lift;
  const shadowScale = 1 - Math.min(0.32, (lift / 32) * 0.28);

  // Subtle stomp impact squash when angry heel hits floor (t ≈ 0.04 & 0.54)
  const hitPulse = stompSquash
    ? Math.max(0, Math.cos(((t * 2) % 1) * Math.PI * 2 - 0.35)) * 0.045
    : 0;

  return (
    <ArticulatedSideBody
      hipX={210}
      hipY={hipY}
      torsoDeg={kf.torsoDeg}
      headDeg={kfLag.headDeg}
      hairLagDeg={hairLagDeg}
      hairBounceY={hairBounce}
      nearThighDeg={kf.nearThigh}
      nearKneeDeg={kf.nearKnee}
      nearFootDeg={kf.nearFootWorld - (kf.nearThigh + kf.nearKnee)}
      farThighDeg={kf.farThigh}
      farKneeDeg={kf.farKnee}
      farFootDeg={kf.farFootWorld - (kf.farThigh + kf.farKnee)}
      nearShoulderDeg={kf.nearShoulder}
      nearElbowDeg={kfLag.nearElbow}
      farShoulderDeg={kf.farShoulder}
      farElbowDeg={kfLag.farElbow}
      fists={fists}
      brow={brow}
      mouth={mouth}
      blink={blink}
      squashX={1 + hitPulse}
      squashY={1 - hitPulse}
      shadowScale={shadowScale}
      shadowOpacity={0.16 * shadowScale}
    />
  );
}

export const KarthikAction: React.FC<KarthikActionProps> = ({
  action,
  t = 0,
  showProp = true,
  phoneme,
  className,
  style,
}) => {
  const renderBody = () => {
    switch (action) {
      case "walk":
        return renderGaitWithOverlap({
          frames: WALK_NEUTRAL_FRAMES,
          t,
          blink: t > 0.72 && t < 0.8 ? 1 : 0,
        });

      case "walkHappy":
        return renderGaitWithOverlap({
          frames: WALK_HAPPY_FRAMES,
          t,
          easeFn: easeSnappyOut,
          brow: "happy",
          mouth: "smile",
        });

      case "walkSad":
        return renderGaitWithOverlap({
          frames: WALK_SAD_FRAMES,
          t,
          easeFn: easeSmooth,
          brow: "sad",
          mouth: "sad",
          blink: t > 0.65 && t < 0.78 ? 1 : 0,
        });

      case "walkAngry":
        return renderGaitWithOverlap({
          frames: WALK_ANGRY_FRAMES,
          t,
          easeFn: easeHeavySlam,
          brow: "angry",
          mouth: "effort",
          fists: true,
          stompSquash: true,
        });

      case "walkSneak":
        return renderGaitWithOverlap({
          frames: WALK_SNEAK_FRAMES,
          t,
          easeFn: easeSmooth,
          brow: "focused",
          mouth: "closed",
        });

      case "run":
        return renderGaitWithOverlap({
          frames: RUN_FRAMES,
          t,
          brow: "focused",
          mouth: "effort",
        });

      case "wave": {
        // #4 Anticipation dip at start of wave + overlapping forearm lag
        const antic = t < 0.14 ? Math.sin((t / 0.14) * Math.PI) * 0.04 : 0;
        const waveCycle = Math.sin(t * Math.PI * 4 - 0.35);
        return (
          <FrontKarthikPose
            mood="happy"
            headTilt={-5 + Math.sin(t * Math.PI * 2 - 0.4) * 2.5}
            breathe={Math.sin(t * Math.PI * 2) * 2.5}
            hairBounceY={Math.sin(t * Math.PI * 4 - 0.9) * 1.5}
            blink={(t % 1) > 0.86 && (t % 1) < 0.96 ? 1 : 0}
            leftShoulderDeg={6 + Math.sin(t * Math.PI * 2) * 2}
            rightShoulderDeg={-112 + Math.sin(t * Math.PI * 2) * 3}
            rightElbowDeg={-62 + waveCycle * 16}
            squashX={1 + antic}
            squashY={1 - antic}
            openWaveHand
          />
        );
      }

      case "talk": {
        // #7 Real phoneme lip-sync cue sheet (2-frame visual lead!) + relaxed resting left arm
        const frameApprox = (t % 1) * 60;
        const activePhoneme = phoneme ?? sampleLipSyncAtFrame(DEMO_TALK_CUES, frameApprox, 2);
        const gA = Math.sin(t * Math.PI * 4);
        const gB = Math.sin(t * Math.PI * 2 - 0.4);
        return (
          <FrontKarthikPose
            mood="talk"
            headTilt={Math.sin(t * Math.PI * 2 - 0.3) * 3.5}
            breathe={Math.sin(t * Math.PI * 2) * 2}
            hairBounceY={Math.sin(t * Math.PI * 4 - 1.1) * 1.2}
            blink={(t % 1) > 0.78 && (t % 1) < 0.86 ? 1 : 0}
            phoneme={activePhoneme}
            leftShoulderDeg={4 + gB * 2}
            leftElbowDeg={4 + gA * 3}
            rightShoulderDeg={-22 - gA * 8}
            rightElbowDeg={-74 + gB * 14}
            openWaveHand
          />
        );
      }

      case "doubleTake": {
        // #6 Classic Cartoon Double-Take: Eyes dart right FIRST -> head follows -> anticipation squash -> HUGE shocked hop!
        const k = clamp(t, 0, 1);
        let mood: FrontPoseConfig["mood"] = "neutral";
        let pupilOffsetX = 0;
        let headTilt = 0;
        let headDropY = 0;
        let bodyDropY = 0;
        let jumpY = 0;
        let squashX = 1;
        let squashY = 1;
        let lSh = 6;
        let rSh = -6;
        let hairB = 0;

        if (k < 0.22) {
          mood = "neutral";
        } else if (k < 0.36) {
          // Eyes dart FIRST before head turns!
          const u = easeOutCubic((k - 0.22) / 0.14);
          pupilOffsetX = lerp(0, 5.2, u);
        } else if (k < 0.52) {
          // Head turns casually to follow eyes
          const u = easeSmooth((k - 0.36) / 0.16);
          pupilOffsetX = 5.2;
          headTilt = lerp(0, 8, u);
        } else if (k < 0.64) {
          // Anticipation squash recoil!
          const u = easeInCubic((k - 0.52) / 0.12);
          pupilOffsetX = 5.2;
          headTilt = lerp(8, 2, u);
          bodyDropY = lerp(0, 14, u);
          squashX = lerp(1, 1.09, u);
          squashY = lerp(1, 0.91, u);
          lSh = lerp(6, 18, u);
          rSh = lerp(-6, -18, u);
        } else if (k < 0.84) {
          // BIG shocked pop & stretch (clamped cleanly inside viewBox!)
          const air = (k - 0.64) / 0.2;
          const arc = Math.sin(air * Math.PI);
          mood = "surprised";
          pupilOffsetX = 4.6;
          jumpY = -arc * 22;
          squashX = 1 - arc * 0.045;
          squashY = 1 + arc * 0.045;
          headDropY = -arc * 2;
          hairB = -arc * 3;
          lSh = lerp(18, 52, easeSnappyOut(Math.min(1, air * 2.2)));
          rSh = lerp(-18, -52, easeSnappyOut(Math.min(1, air * 2.2)));
        } else {
          // Settle landing squash + wide-eyed stare
          const l = (k - 0.84) / 0.16;
          const settle = Math.sin(l * Math.PI);
          mood = "surprised";
          pupilOffsetX = 4.6;
          squashX = 1 + settle * 0.06;
          squashY = 1 - settle * 0.06;
          lSh = lerp(56, 30, l);
          rSh = lerp(-56, -30, l);
        }

        return (
          <FrontKarthikPose
            mood={mood}
            pupilOffsetX={pupilOffsetX}
            headTilt={headTilt}
            headDropY={headDropY}
            bodyDropY={bodyDropY}
            jumpY={jumpY}
            squashX={squashX}
            squashY={squashY}
            hairBounceY={hairB}
            leftShoulderDeg={lSh}
            leftElbowDeg={mood === "surprised" ? -18 : 0}
            rightShoulderDeg={rSh}
            rightElbowDeg={mood === "surprised" ? 18 : 0}
            openWaveHand={mood === "surprised"}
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

      case "jump": {
        // #1 Snappy spacing + #5 true squash/stretch + #4 hair overlap!
        const k = clamp(t, 0, 1);
        let hipY = 472;
        let torsoDeg = 0;
        let headDeg = 0;
        let thigh = 0;
        let knee = 0;
        let shoulder = 0;
        let elbow = -10;
        let squashX = 1;
        let squashY = 1;
        let hairB = 0;
        let shadowScale = 1;
        let shadowOpacity = 0.16;

        if (k < 0.22) {
          const u = easeInCubic(k / 0.22);
          hipY = lerp(472, 560, u);
          torsoDeg = lerp(0, 18, u);
          headDeg = lerp(0, -10, u);
          thigh = lerp(0, -48, u);
          knee = lerp(0, 92, u);
          shoulder = lerp(0, 26, u);
          elbow = lerp(-10, -24, u);
          squashX = lerp(1, 1.09, u);
          squashY = lerp(1, 0.91, u);
          hairB = u * 3;
        } else if (k < 0.76) {
          const air = (k - 0.22) / 0.54;
          const arc = Math.sin(air * Math.PI);
          // Stretch tall on launch & descend; neutral at hang-time apex!
          const launchStretch = Math.max(0, 1 - Math.abs(air - 0.12) * 5) * 0.055;
          hipY = 472 - arc * 48;
          torsoDeg = lerp(10, -6, arc);
          headDeg = -torsoDeg * 0.5 + (air > 0.5 ? 4 : -4);
          thigh = lerp(-10, -34, arc);
          knee = lerp(12, 72, arc);
          shoulder = lerp(-10, -104, arc);
          elbow = lerp(-24, -46, arc);
          squashX = 1 - launchStretch;
          squashY = 1 + launchStretch;
          hairB = air < 0.5 ? 4 : -5;
          shadowScale = 1 - arc * 0.4;
          shadowOpacity = 0.16 * (1 - arc * 0.62);
        } else {
          const l = (k - 0.76) / 0.24;
          const recover = Math.sin(l * Math.PI);
          hipY = 472 + recover * 70;
          torsoDeg = recover * 14;
          headDeg = recover * -6;
          thigh = -recover * 42;
          knee = recover * 78;
          shoulder = recover * 16;
          elbow = -18;
          squashX = 1 + recover * 0.095;
          squashY = 1 - recover * 0.09;
          hairB = recover * 4;
        }
        return (
          <ArticulatedSideBody
            hipX={210}
            hipY={hipY}
            torsoDeg={torsoDeg}
            headDeg={headDeg}
            hairBounceY={hairB}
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
            squashX={squashX}
            squashY={squashY}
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
            squashX={1 + depth * 0.04}
            squashY={1 - depth * 0.04}
            shadowScale={lerp(1, 1.15, depth)}
          />
        );
      }

      case "pickup": {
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
        const hipY = 855 - legSoleDropY(thigh, knee, 0);
        const torsoDeg = lerp(2, 54, depth);
        const headDeg = lerp(0, -22, depth);
        const shoulderDeg = lerp(-18, -50, depth);
        const elbowDeg = lerp(-72, -4, depth) * (1 - carry * 0.08);
        const breathe = carry > 0.9 ? Math.sin(k * Math.PI * 4) * 2 : 0;
        const hand = getSideHandWorldPos({ hipX, hipY, torsoDeg, breathe, shoulderDeg, elbowDeg });
        const boxPos = k < 0.42 ? { cx: 318, cy: 823 } : { cx: hand.x + 8, cy: hand.y - 12, rot: 0 };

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
        const hand = getSideHandWorldPos({ hipX: 196, hipY: 472, torsoDeg: 1, breathe, shoulderDeg, elbowDeg });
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

      case "holdHeavy": {
        // #3 Weight & Balance: backward counterbalance torso lean, braced bent knees, subtle strain shake!
        const strain = Math.sin(t * Math.PI * 10) * 1.2;
        const breathe = Math.sin(t * Math.PI * 4) * 3.2;
        const hipX = 186;
        const thigh = -12;
        const knee = 24;
        const hipY = 855 - legSoleDropY(thigh, knee, 0);
        const torsoDeg = -10 + Math.sin(t * Math.PI * 2) * 1.4;
        const shoulderDeg = -10;
        const elbowDeg = -54;
        const hand = getSideHandWorldPos({ hipX, hipY, torsoDeg, breathe, shoulderDeg, elbowDeg });
        return (
          <ArticulatedSideBody
            hipX={hipX + strain * 0.4}
            hipY={hipY}
            torsoDeg={torsoDeg}
            headDeg={12}
            hairBounceY={strain * 0.5}
            nearThighDeg={thigh}
            nearKneeDeg={knee}
            nearFootDeg={-(thigh + knee)}
            farThighDeg={thigh + 14}
            farKneeDeg={knee - 6}
            farFootDeg={-(thigh + 14 + knee - 6)}
            nearShoulderDeg={shoulderDeg}
            nearElbowDeg={elbowDeg}
            farShoulderDeg={shoulderDeg + 4}
            farElbowDeg={elbowDeg - 2}
            brow="angry"
            mouth="effort"
            breathe={breathe}
            squashX={1.03}
            squashY={0.97}
            shadowScale={1.18}
            propBox={showProp ? { cx: hand.x + 12, cy: hand.y - 16, heavy: true } : null}
          />
        );
      }

      case "holdChai": {
        // Locked v13 true RIGHT-hand dorsal chai grip (far arm tucked behind torso, clean elbow bend!)
        const breathe = Math.sin(t * Math.PI * 2) * 2.4;
        return (
          <ArticulatedSideBody
            hipX={192}
            hipY={472}
            torsoDeg={2}
            headDeg={-1 + Math.sin(t * Math.PI * 2) * 1.5}
            nearShoulderDeg={-14}
            nearElbowDeg={-78}
            nearHand="chaiGrip"
            showFarArm={false}
            breathe={breathe}
            brow="happy"
            mouth="smile"
            blink={t > 0.72 && t < 0.82 ? 1 : 0}
          />
        );
      }

      case "sitDown": {
        // #3 Animated stand -> lean forward weight shift -> hip drop onto bench -> upright settle!
        const k = clamp(t, 0, 1);
        let hipX = 212;
        let hipY = 472;
        let torsoDeg = 0;
        let headDeg = 0;
        let thigh = 0;
        let knee = 0;
        let shoulder = 0;
        let elbow = -10;
        let squashX = 1;
        let squashY = 1;

        if (k < 0.2) {
          const u = easeSmooth(k / 0.2);
          torsoDeg = lerp(0, 16, u);
          thigh = lerp(0, -14, u);
          knee = lerp(0, 22, u);
          shoulder = lerp(0, -16, u);
          elbow = lerp(-10, -24, u);
          hipY = 855 - legSoleDropY(thigh, knee, 0);
        } else if (k < 0.62) {
          const u = easeSmooth((k - 0.2) / 0.42);
          hipX = lerp(212, 142, u);
          thigh = lerp(-14, -90, u);
          knee = lerp(22, 90, u);
          hipY = 855 - legSoleDropY(thigh, knee, 0);
          torsoDeg = lerp(16, 30, Math.sin(u * Math.PI));
          headDeg = -torsoDeg * 0.45;
          shoulder = lerp(-16, -34, u);
          elbow = lerp(-24, -54, u);
        } else if (k < 0.8) {
          const u = easeOutCubic((k - 0.62) / 0.18);
          const bounce = Math.sin(u * Math.PI);
          hipX = 142;
          hipY = 656;
          thigh = -90;
          knee = 90;
          torsoDeg = lerp(10, 2, u);
          headDeg = lerp(6, 2, u);
          shoulder = lerp(-34, -24, u);
          elbow = lerp(-54, -58, u);
          squashX = 1 + bounce * 0.045;
          squashY = 1 - bounce * 0.045;
        } else {
          hipX = 142;
          hipY = 656;
          thigh = -90;
          knee = 90;
          torsoDeg = 2;
          headDeg = 2;
          shoulder = -24;
          elbow = -58;
        }

        return (
          <ArticulatedSideBody
            hipX={hipX}
            hipY={hipY}
            torsoDeg={torsoDeg}
            headDeg={headDeg}
            nearThighDeg={thigh}
            nearKneeDeg={knee}
            nearFootDeg={-(thigh + knee)}
            farThighDeg={thigh + 4}
            farKneeDeg={knee - 4}
            farFootDeg={-(thigh + knee)}
            nearShoulderDeg={shoulder}
            nearElbowDeg={elbow}
            farShoulderDeg={shoulder + 4}
            farElbowDeg={elbow + 4}
            squashX={squashX}
            squashY={squashY}
            showFloorShadow={false}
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
            headDeg={Math.sin(t * Math.PI * 2 - 0.35) * 1.5}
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
  const isMediumWide =
    action === "run" ||
    action === "pickup" ||
    action === "walkHappy" ||
    action === "walkAngry" ||
    action === "walkSneak" ||
    action === "holdHeavy" ||
    action === "holdChai" ||
    action === "wave" ||
    action === "talk" ||
    action === "doubleTake";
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
