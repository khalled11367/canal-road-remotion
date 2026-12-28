import React from "react";
import { BIKE_GEOMETRY, getPedalPosition } from "./Bicycle";

export type KarthikExpression = "neutral" | "focused" | "alert" | "surprised" | "warm";

export type KarthikProps = {
  /** Crank angle (deg) driving exact IK-locked leg/foot pedaling positions. */
  readonly crankAngleDeg: number;
  /** Subtle riding cadence bounce intensity (0 = coasting upright, 1 = actively pedaling). */
  readonly pedalCadenceNorm?: number;
  /** Eye blink amount: 0 = open, 1 = fully closed. */
  readonly blink?: number;
  /** Eye widening amount: 0 = relaxed almond eye, 1 = startled wide open. */
  readonly eyeWidening?: number;
  /** Gaze shift offsets in local head px (e.g., { x: 2.5, y: 2.2 } looking down road ahead). */
  readonly lookOffset?: { readonly x: number; readonly y: number };
  /** Facial expression preset controlling eyebrows and mouth. */
  readonly expression?: KarthikExpression;
  /** Extra head tilt pitch in degrees (positive = nodding/looking down toward road). */
  readonly headPitchDeg?: number;
  /** Warm amber rim-light amount (0..1) when illuminated by roadside tea stall / lamp. */
  readonly rimLightAmount?: number;
  /** Deterministic animation frame for subtle breathing, shirt tail flutter, and sling bounce. */
  readonly animFrame?: number;
  /** Render pass so the bicycle frame naturally occludes Karthik's far leg & far arm. */
  readonly renderPass?: "all" | "far" | "near";
};

type Vec2 = { readonly x: number; readonly y: number };

/**
 * Analytical 2-bone Law-of-Cosines IK solver.
 * Guarantees Karthik's knees bend naturally forward and his feet/hands stay 100% locked
 * to the bicycle pedals and handlebars on every frame.
 */
export const solveTwoBoneIK = (
  root: Vec2,
  target: Vec2,
  lenA: number,
  lenB: number,
  bendSign: 1 | -1,
): { readonly mid: Vec2; readonly end: Vec2 } => {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const rawDist = Math.hypot(dx, dy);
  const maxDist = Math.max(0.001, lenA + lenB - 0.5);
  const minDist = Math.abs(lenA - lenB) + 0.5;
  const d = Math.max(minDist, Math.min(maxDist, rawDist));

  const baseAngle = Math.atan2(dy, dx);
  const cosAngle = (lenA * lenA + d * d - lenB * lenB) / (2 * lenA * d);
  const clampedCos = Math.max(-1, Math.min(1, cosAngle));
  const offsetAngle = Math.acos(clampedCos) * bendSign;

  const mid: Vec2 = {
    x: root.x + Math.cos(baseAngle + offsetAngle) * lenA,
    y: root.y + Math.sin(baseAngle + offsetAngle) * lenA,
  };

  const end: Vec2 =
    rawDist > maxDist
      ? {
          x: root.x + (dx / rawDist) * maxDist,
          y: root.y + (dy / rawDist) * maxDist,
        }
      : target;

  return { mid, end };
};

// Cohesive cel-shaded character palette (reusable across every episode scene!)
const INK = "#121426";
const SKIN = "#C68658";
const SKIN_SHADOW = "#9D613B";
const SKIN_RIM = "#F2B679";
const HAIR = "#191B2C";
const HAIR_SHEEN = "#343B5C";
const SHIRT = "#D9A02E";
const SHIRT_SHADOW = "#A77218";
const SHIRT_HIGHLIGHT = "#F2C65A";
const TROUSER = "#242A3E";
const TROUSER_SHADOW = "#171B2A";
const TROUSER_RIM = "#4A5678";
const BAG = "#744729";
const BAG_SHADOW = "#4E2E19";
const BAG_BRASS = "#CFA054";
const SHOE = "#292225";
const SHOE_SOLE = "#777A8C";
const RIM_AMBER = "#FFC363";

const Leg: React.FC<{
  readonly hip: Vec2;
  readonly pedal: Vec2;
  readonly side: "near" | "far";
  readonly crankAngleDeg: number;
  readonly rimLightAmount: number;
}> = ({ hip, pedal, side, crankAngleDeg, rimLightAmount }) => {
  const isNear = side === "near";
  // Bend knee forward (+x). In SVG coords (x right, y down), vector hip→pedal is roughly
  // downward (+pi/2), so subtracting offsetAngle (bendSign = -1) pushes the knee to +x (forward).
  const ankleTarget: Vec2 = { x: pedal.x - 4, y: pedal.y - 12 };
  const { mid: knee, end: ankle } = solveTwoBoneIK(hip, ankleTarget, 90, 90, -1);

  const footPitch = Math.sin((crankAngleDeg * Math.PI) / 180 + (isNear ? 0 : Math.PI)) * 9;
  const trouserBase = isNear ? TROUSER : TROUSER_SHADOW;
  const trouserStroke = isNear ? "#1A1F30" : "#101320";

  return (
    <g>
      {/* Thigh */}
      <line
        x1={hip.x}
        y1={hip.y}
        x2={knee.x}
        y2={knee.y}
        stroke={INK}
        strokeWidth={isNear ? 31 : 28}
        strokeLinecap="round"
      />
      <line
        x1={hip.x}
        y1={hip.y}
        x2={knee.x}
        y2={knee.y}
        stroke={trouserBase}
        strokeWidth={isNear ? 25 : 22}
        strokeLinecap="round"
      />
      {/* Shin */}
      <line
        x1={knee.x}
        y1={knee.y}
        x2={ankle.x}
        y2={ankle.y}
        stroke={INK}
        strokeWidth={isNear ? 24 : 21.5}
        strokeLinecap="round"
      />
      <line
        x1={knee.x}
        y1={knee.y}
        x2={ankle.x}
        y2={ankle.y}
        stroke={trouserBase}
        strokeWidth={isNear ? 18.5 : 16}
        strokeLinecap="round"
      />
      {/* Cel-shade crease / dusk rim on near leg */}
      {isNear && (
        <>
          <line
            x1={hip.x + 6}
            y1={hip.y - 5}
            x2={knee.x + 6}
            y2={knee.y - 6}
            stroke={rimLightAmount > 0.15 ? RIM_AMBER : TROUSER_RIM}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={rimLightAmount > 0.15 ? 0.25 + rimLightAmount * 0.55 : 0.45}
          />
          <line
            x1={knee.x + 4}
            y1={knee.y + 4}
            x2={ankle.x + 4}
            y2={ankle.y - 5}
            stroke={rimLightAmount > 0.15 ? RIM_AMBER : TROUSER_RIM}
            strokeWidth={2.4}
            strokeLinecap="round"
            opacity={rimLightAmount > 0.15 ? 0.2 + rimLightAmount * 0.45 : 0.35}
          />
        </>
      )}
      {/* Rolled trouser cuff */}
      <circle
        cx={ankle.x}
        cy={ankle.y - 3}
        r={isNear ? 9.5 : 8.5}
        fill={trouserStroke}
        stroke={INK}
        strokeWidth={1.8}
      />
      {/* Visible ankle skin */}
      <rect
        x={ankle.x - 4.5}
        y={ankle.y - 2}
        width={9}
        height={10}
        rx={3}
        fill={isNear ? SKIN : SKIN_SHADOW}
      />
      {/* Commuter shoe planted squarely on the pedal */}
      <g transform={`translate(${pedal.x} ${pedal.y}) rotate(${footPitch})`}>
        <path
          d="M -16 -9 Q -15 -16 -5 -15 L 11 -8 Q 22 -5 22 0 L -15 0 Q -19 -2 -16 -9 Z"
          fill={isNear ? SHOE : "#1D181B"}
          stroke={INK}
          strokeWidth={2.3}
          strokeLinejoin="round"
        />
        {/* Crisp sole strip */}
        <path
          d="M -15 -1 L 21 -1"
          stroke={isNear ? SHOE_SOLE : "#4C4E5D"}
          strokeWidth={2.6}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
};

const Arm: React.FC<{
  readonly shoulder: Vec2;
  readonly grip: Vec2;
  readonly side: "near" | "far";
  readonly rimLightAmount: number;
}> = ({ shoulder, grip, side, rimLightAmount }) => {
  const isNear = side === "near";
  // Elbow bends softly DOWN/BACK (+1 sign gives downward arc on rightward reach)
  const { mid: elbow, end: hand } = solveTwoBoneIK(shoulder, grip, 64, 58, 1);

  const skinFill = isNear ? SKIN : SKIN_SHADOW;
  const shirtFill = isNear ? SHIRT : SHIRT_SHADOW;

  return (
    <g>
      {/* Upper rolled shirt sleeve */}
      <line
        x1={shoulder.x}
        y1={shoulder.y}
        x2={shoulder.x + (elbow.x - shoulder.x) * 0.72}
        y2={shoulder.y + (elbow.y - shoulder.y) * 0.72}
        stroke={INK}
        strokeWidth={isNear ? 25 : 22}
        strokeLinecap="round"
      />
      <line
        x1={shoulder.x}
        y1={shoulder.y}
        x2={shoulder.x + (elbow.x - shoulder.x) * 0.72}
        y2={shoulder.y + (elbow.y - shoulder.y) * 0.72}
        stroke={shirtFill}
        strokeWidth={isNear ? 19.5 : 17}
        strokeLinecap="round"
      />
      {/* Rolled cuff band */}
      <circle
        cx={shoulder.x + (elbow.x - shoulder.x) * 0.72}
        cy={shoulder.y + (elbow.y - shoulder.y) * 0.72}
        r={isNear ? 11.2 : 9.8}
        fill={isNear ? SHIRT_HIGHLIGHT : SHIRT}
        stroke={INK}
        strokeWidth={2.2}
      />
      {/* Exposed lower arm */}
      <line
        x1={shoulder.x + (elbow.x - shoulder.x) * 0.78}
        y1={shoulder.y + (elbow.y - shoulder.y) * 0.78}
        x2={elbow.x}
        y2={elbow.y}
        stroke={INK}
        strokeWidth={isNear ? 19.5 : 17}
        strokeLinecap="round"
      />
      <line
        x1={shoulder.x + (elbow.x - shoulder.x) * 0.78}
        y1={shoulder.y + (elbow.y - shoulder.y) * 0.78}
        x2={elbow.x}
        y2={elbow.y}
        stroke={skinFill}
        strokeWidth={isNear ? 14.5 : 12.5}
        strokeLinecap="round"
      />
      {/* Forearm reaching right onto handlebar grip */}
      <line
        x1={elbow.x}
        y1={elbow.y}
        x2={hand.x}
        y2={hand.y}
        stroke={INK}
        strokeWidth={isNear ? 18 : 16}
        strokeLinecap="round"
      />
      <line
        x1={elbow.x}
        y1={elbow.y}
        x2={hand.x}
        y2={hand.y}
        stroke={skinFill}
        strokeWidth={isNear ? 13 : 11}
        strokeLinecap="round"
      />
      {/* Subtle warm rim highlight on top of forearm & sleeve */}
      {isNear && rimLightAmount > 0.08 && (
        <>
          <line
            x1={shoulder.x + 2}
            y1={shoulder.y - 7}
            x2={shoulder.x + (elbow.x - shoulder.x) * 0.65}
            y2={shoulder.y + (elbow.y - shoulder.y) * 0.65 - 6}
            stroke={RIM_AMBER}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={rimLightAmount * 0.8}
          />
          <line
            x1={elbow.x + 2}
            y1={elbow.y - 4.5}
            x2={hand.x - 4}
            y2={hand.y - 5.5}
            stroke={SKIN_RIM}
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={rimLightAmount * 0.72}
          />
        </>
      )}
      {/* Hand wrapped snugly over grip */}
      <circle
        cx={hand.x + 1}
        cy={hand.y - 1}
        r={isNear ? 9.5 : 8.2}
        fill={skinFill}
        stroke={INK}
        strokeWidth={2.2}
      />
      {isNear && (
        <path
          d={`M ${hand.x - 3} ${hand.y - 4} Q ${hand.x + 4} ${hand.y - 4} ${hand.x + 6} ${hand.y + 1}`}
          fill="none"
          stroke={SKIN_SHADOW}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

/**
 * Separate jointed head rig with blinking eyes, subtle directional gaze shift,
 * widening reaction, eyebrows, and mouth expressions.
 */
const KarthikHead: React.FC<{
  readonly neckBase: Vec2;
  readonly headPitchDeg: number;
  readonly blink: number;
  readonly eyeWidening: number;
  readonly lookOffset: Vec2;
  readonly expression: KarthikExpression;
  readonly rimLightAmount: number;
}> = ({
  neckBase,
  headPitchDeg,
  blink,
  eyeWidening,
  lookOffset,
  expression,
  rimLightAmount,
}) => {
  // Compute eye openness cleanly so blink closes eyes regardless of widening
  const eyeScaleY = Math.max(
    0.06,
    (1 + eyeWidening * 0.42) * (1 - blink),
  );

  // Eyebrow lift/tilt driven by expression + widening reaction
  const browLift =
    expression === "surprised"
      ? -6.5
      : expression === "alert"
        ? -4.2
        : expression === "warm"
          ? -1.8
          : expression === "focused"
            ? 1.5
            : 0;
  const browTilt =
    expression === "surprised"
      ? -12
      : expression === "alert"
        ? -7
        : expression === "focused"
          ? 8
          : 0;

  return (
    <g transform={`translate(${neckBase.x} ${neckBase.y}) rotate(${headPitchDeg})`}>
      {/* Neck column */}
      <path
        d="M -11 8 L -9 -18 L 10 -16 L 8 10 Z"
        fill={SKIN_SHADOW}
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* Head profile (3/4 right-facing warm cartoon silhouette) */}
      <g transform="translate(3 -38)">
        {/* Back damp hair volume */}
        <path
          d="M -29 -6 C -33 -30, -10 -43, 12 -39 C 31 -35, 36 -18, 30 -2 C 25 9, -22 14, -29 -6 Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={2.8}
        />
        {/* Face contour */}
        <path
          d="M -20 -18 C -22 -30, 8 -34, 24 -22 C 30 -16, 30 -4, 33 2 C 35 6, 31 10, 27 11 C 28 21, 23 30, 12 33 C -2 36, -15 26, -18 12 C -21 2, -20 -10, -20 -18 Z"
          fill={SKIN}
          stroke={INK}
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
        {/* Soft cel shadow under cheek/jawline */}
        <path
          d="M -17 12 C -12 24, 1 32, 13 31 C 3 30, -7 23, -10 12 Z"
          fill={SKIN_SHADOW}
          opacity={0.55}
        />
        {/* Warm amber rim highlight along brow, nose bridge, and cheek edge */}
        {rimLightAmount > 0.06 && (
          <path
            d="M 16 -24 C 24 -18, 28 -8, 30 3 C 29 9, 25 16, 18 24"
            fill="none"
            stroke={RIM_AMBER}
            strokeWidth={3.2}
            strokeLinecap="round"
            opacity={rimLightAmount * 0.72}
          />
        )}
        {/* Ear with inner curve */}
        <ellipse
          cx={-14}
          cy={2}
          rx={7.2}
          ry={10.2}
          transform="rotate(-10 -14 2)"
          fill={SKIN}
          stroke={INK}
          strokeWidth={2.4}
        />
        <path
          d="M -16 -2 Q -11 0 -13 7"
          fill="none"
          stroke={SKIN_SHADOW}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        {/* Damp wavy hair crown & forehead locks */}
        <path
          d="M -25 2 C -32 -18, -22 -42, 4 -41 C 22 -41, 35 -28, 32 -11 C 27 -17, 19 -17, 13 -13 C 9 -18, 2 -18, -4 -12 C -7 -17, -14 -14, -14 -4 C -17 -3, -21 -2, -25 2 Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        {/* Dynamic hair tuft on forehead (monsoon damp lock) */}
        <path
          d="M 15 -22 C 25 -20, 32 -13, 28 -5 C 24 -11, 18 -14, 11 -14 Z"
          fill={HAIR}
          stroke={INK}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        {/* Crisp cel hair sheen arc */}
        <path
          d="M -15 -27 C -4 -36, 13 -35, 22 -28"
          fill="none"
          stroke={rimLightAmount > 0.25 ? RIM_AMBER : HAIR_SHEEN}
          strokeWidth={3.2}
          strokeLinecap="round"
          opacity={rimLightAmount > 0.25 ? 0.35 + rimLightAmount * 0.45 : 0.72}
        />
        {/* Subtle nose line */}
        <path
          d="M 27 4 Q 31 7 25 10"
          fill="none"
          stroke={SKIN_SHADOW}
          strokeWidth={1.9}
          strokeLinecap="round"
        />

        {/* Expressive front eyebrow */}
        <path
          d={`M ${8} ${-9 + browLift - eyeWidening * 2.5} Q ${17} ${-13 + browLift - eyeWidening * 3.5} ${26} ${-9 + browLift - eyeWidening * 2}`}
          transform={`rotate(${browTilt * 0.35} 17 ${-10 + browLift})`}
          fill="none"
          stroke={HAIR}
          strokeWidth={3.6}
          strokeLinecap="round"
        />
        {/* Far eyebrow hint */}
        <path
          d={`M ${25} ${-10 + browLift - eyeWidening * 2.2} Q ${29} ${-12 + browLift - eyeWidening * 2.8} ${32} ${-9 + browLift - eyeWidening * 1.5}`}
          fill="none"
          stroke={HAIR}
          strokeWidth={2.5}
          strokeLinecap="round"
          opacity={0.78}
        />

        {/* Near Almond Eye (with blink scale + startled widening) */}
        <g transform={`translate(17 -1)`}>
          {blink > 0.85 ? (
            <path
              d="M -6 1 Q 0 5 6 1"
              fill="none"
              stroke={INK}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          ) : (
            <g transform={`scale(1 ${eyeScaleY})`}>
              <ellipse
                cx={0}
                cy={0}
                rx={6.6 + eyeWidening * 1.4}
                ry={5.3 + eyeWidening * 1.6}
                fill="#F7F2E9"
                stroke={INK}
                strokeWidth={2}
              />
              {/* Iris + pupil shifting with gaze */}
              <g
                transform={`translate(${lookOffset.x} ${lookOffset.y}) scale(${1 - eyeWidening * 0.16})`}
              >
                <circle cx={1} cy={0.2} r={3.5} fill="#251A16" />
                <circle cx={1.3} cy={0.3} r={1.8} fill="#0D0A0C" />
                {/* Specular catchlight */}
                <circle cx={2.4} cy={-1.1} r={1.15} fill="#FFFFFF" />
              </g>
            </g>
          )}
        </g>

        {/* Subtle far eye sliver for authentic 3/4 view */}
        <g transform={`translate(29 -1.5)`}>
          {blink > 0.85 ? (
            <line x1={-2.5} y1={1} x2={2.5} y2={1} stroke={INK} strokeWidth={2} strokeLinecap="round" />
          ) : (
            <g transform={`scale(1 ${eyeScaleY})`}>
              <ellipse
                cx={0}
                cy={0}
                rx={3.2 + eyeWidening * 0.8}
                ry={4.8 + eyeWidening * 1.2}
                fill="#F7F2E9"
                stroke={INK}
                strokeWidth={1.7}
              />
              <circle
                cx={0.5 + lookOffset.x * 0.5}
                cy={0.2 + lookOffset.y * 0.6}
                r={2.2}
                fill="#1E1512"
              />
              <circle cx={1.2 + lookOffset.x * 0.5} cy={-1 + lookOffset.y * 0.6} r={0.75} fill="#FFFFFF" />
            </g>
          )}
        </g>

        {/* Mouth expression */}
        {expression === "surprised" ? (
          <ellipse
            cx={22.5}
            cy={20.5}
            rx={4.6}
            ry={3.8}
            fill="#472323"
            stroke={INK}
            strokeWidth={2}
          />
        ) : expression === "alert" ? (
          <path
            d="M 18 20 Q 22 18.5 26 20.5"
            fill="none"
            stroke={INK}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        ) : expression === "warm" ? (
          <path
            d="M 17 18.5 Q 22 22.5 27 18.5"
            fill="none"
            stroke={INK}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M 18 19.5 Q 22 20.4 26 19.2"
            fill="none"
            stroke={INK}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        )}
      </g>
    </g>
  );
};

export type KarthikLayer = "back" | "front";

/**
 * Reusable jointed SVG puppet for Karthik on his classic black bicycle.
 * Render `layer="back"` between `<Bicycle layer="back" />` and `<Bicycle layer="front" />`
 * so the near pedal cleanly overlaps his near shoe.
 */
export const Karthik: React.FC<KarthikProps> = ({
  crankAngleDeg,
  pedalCadenceNorm = 1,
  blink = 0,
  eyeWidening = 0,
  lookOffset = { x: 1.5, y: 0.4 },
  expression = "focused",
  headPitchDeg = 0,
  rimLightAmount = 0,
  animFrame = 0,
  renderPass = "all",
}) => {
  // Subtle natural cadence bob when pedaling; settles calmly when coasting
  const cadenceRad = (crankAngleDeg * Math.PI) / 180;
  const bobY = Math.sin(cadenceRad * 2) * 3.8 * pedalCadenceNorm;
  const breathY = Math.sin(animFrame * 0.11) * 1.4;
  const shirtFlutter = Math.sin(animFrame * 0.34) * (2.5 + 3.5 * pedalCadenceNorm);
  const bagBounce = Math.sin(cadenceRad * 2 - 0.7) * 3.2 * pedalCadenceNorm;

  // Anchored cleanly to BIKE_GEOMETRY
  const hipBase: Vec2 = {
    x: BIKE_GEOMETRY.saddleCenter.x + 8,
    y: BIKE_GEOMETRY.saddleCenter.y + bobY * 0.35,
  };
  const farHip: Vec2 = { x: hipBase.x + 4, y: hipBase.y - 3 };
  const nearHip: Vec2 = { x: hipBase.x - 2, y: hipBase.y + 1 };

  // Subtle forward lean while cruising; eases slightly taller when startled/slowing
  const torsoLean = 18 - (1 - pedalCadenceNorm) * 4;
  const shoulderNear: Vec2 = {
    x: hipBase.x + Math.sin((torsoLean * Math.PI) / 180) * 108,
    y: hipBase.y - Math.cos((torsoLean * Math.PI) / 180) * 108 + breathY,
  };
  const shoulderFar: Vec2 = {
    x: shoulderNear.x + 12,
    y: shoulderNear.y - 6,
  };
  const neckBase: Vec2 = {
    x: shoulderNear.x + 7,
    y: shoulderNear.y - 16,
  };

  const nearPedal = getPedalPosition(crankAngleDeg, "near");
  const farPedal = getPedalPosition(crankAngleDeg, "far");

  const drawFar = renderPass === "all" || renderPass === "far";
  const drawNear = renderPass === "all" || renderPass === "near";

  return (
    <g>
      {/* Far leg & arm behind bicycle frame and torso */}
      {drawFar && (
        <>
          <Leg
            hip={farHip}
            pedal={farPedal}
            side="far"
            crankAngleDeg={crankAngleDeg}
            rimLightAmount={rimLightAmount}
          />
          <Arm
            shoulder={shoulderFar}
            grip={BIKE_GEOMETRY.handleGripFar}
            side="far"
            rimLightAmount={rimLightAmount}
          />
        </>
      )}

      {drawNear && (
        <>
          {/* Torso (mustard-yellow button-up shirt with collar, placket, pocket, fluttering tail) */}
      <g>
        <path
          d={`M ${hipBase.x - 26} ${hipBase.y + 2}
              Q ${hipBase.x - 42 - shirtFlutter} ${hipBase.y - 6} ${hipBase.x - 36 - shirtFlutter * 0.8} ${hipBase.y - 26}
              L ${shoulderNear.x - 26} ${shoulderNear.y - 8}
              Q ${shoulderNear.x + 6} ${shoulderNear.y - 28} ${shoulderNear.x + 30} ${shoulderNear.y - 12}
              L ${hipBase.x + 34} ${hipBase.y - 10}
              Q ${hipBase.x + 22} ${hipBase.y + 12} ${hipBase.x - 26} ${hipBase.y + 2} Z`}
          fill={SHIRT}
          stroke={INK}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        {/* Back/lower cel-shadow band on shirt */}
        <path
          d={`M ${hipBase.x - 26} ${hipBase.y + 2}
              Q ${hipBase.x - 42 - shirtFlutter} ${hipBase.y - 6} ${hipBase.x - 36 - shirtFlutter * 0.8} ${hipBase.y - 26}
              L ${shoulderNear.x - 26} ${shoulderNear.y - 8}
              L ${shoulderNear.x - 8} ${shoulderNear.y + 4}
              L ${hipBase.x - 6} ${hipBase.y + 2} Z`}
          fill={SHIRT_SHADOW}
        />
        {/* Crisp front highlight along chest edge */}
        <path
          d={`M ${shoulderNear.x + 22} ${shoulderNear.y - 8} L ${hipBase.x + 27} ${hipBase.y - 12}`}
          stroke={rimLightAmount > 0.12 ? RIM_AMBER : SHIRT_HIGHLIGHT}
          strokeWidth={rimLightAmount > 0.12 ? 4.2 : 3.2}
          strokeLinecap="round"
          opacity={rimLightAmount > 0.12 ? 0.55 + rimLightAmount * 0.4 : 0.72}
        />
        {/* Warm amber rim over shoulder when passing tea stall */}
        {rimLightAmount > 0.06 && (
          <path
            d={`M ${shoulderNear.x - 24} ${shoulderNear.y - 9} Q ${shoulderNear.x + 6} ${shoulderNear.y - 27} ${shoulderNear.x + 28} ${shoulderNear.y - 11}`}
            fill="none"
            stroke={RIM_AMBER}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={rimLightAmount * 0.85}
          />
        )}
        {/* Pointed button-up collar */}
        <path
          d={`M ${neckBase.x - 18} ${neckBase.y + 10} L ${neckBase.x + 4} ${neckBase.y + 26} L ${neckBase.x + 20} ${neckBase.y + 14} L ${neckBase.x + 12} ${neckBase.y + 2} Z`}
          fill={SHIRT_HIGHLIGHT}
          stroke={INK}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        {/* Front button placket & buttons */}
        <line
          x1={neckBase.x + 8}
          y1={neckBase.y + 24}
          x2={hipBase.x + 22}
          y2={hipBase.y - 8}
          stroke={SHIRT_SHADOW}
          strokeWidth={2.2}
        />
        {[0.2, 0.45, 0.7].map((t) => {
          const bx = neckBase.x + 8 + (hipBase.x + 22 - (neckBase.x + 8)) * t;
          const by = neckBase.y + 24 + (hipBase.y - 8 - (neckBase.y + 24)) * t;
          return (
            <circle
              key={t}
              cx={bx}
              cy={by}
              r={2.1}
              fill="#F6E5B2"
              stroke={INK}
              strokeWidth={1.1}
            />
          );
        })}
        {/* Breast pocket */}
        <path
          d={`M ${shoulderNear.x + 2} ${shoulderNear.y + 22} L ${shoulderNear.x + 20} ${shoulderNear.y + 26} L ${shoulderNear.x + 17} ${shoulderNear.y + 44} L ${shoulderNear.x - 1} ${shoulderNear.y + 40} Z`}
          fill="none"
          stroke={SHIRT_SHADOW}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </g>

      {/* Brown sling bag resting on back/hip + diagonal crossbody strap */}
      <g>
        <path
          d={`M ${shoulderNear.x - 8} ${shoulderNear.y - 14} L ${hipBase.x - 24} ${hipBase.y - 26 + bagBounce}`}
          stroke={INK}
          strokeWidth={11}
          strokeLinecap="round"
        />
        <path
          d={`M ${shoulderNear.x - 8} ${shoulderNear.y - 14} L ${hipBase.x - 24} ${hipBase.y - 26 + bagBounce}`}
          stroke={BAG_SHADOW}
          strokeWidth={6.5}
          strokeLinecap="round"
        />
        {/* Messenger bag body resting behind hip */}
        <g transform={`translate(${hipBase.x - 36} ${hipBase.y - 18 + bagBounce}) rotate(-10)`}>
          <rect
            x={-26}
            y={-22}
            width={44}
            height={38}
            rx={6}
            fill={BAG}
            stroke={INK}
            strokeWidth={2.8}
          />
          <path
            d="M -26 -14 Q -4 -4 18 -14 L 18 -20 Q 18 -22 12 -22 L -20 -22 Q -26 -22 -26 -14 Z"
            fill={BAG_SHADOW}
            stroke={INK}
            strokeWidth={2.2}
          />
          {/* Flap shadow & brass buckle */}
          <rect
            x={-7}
            y={-6}
            width={7}
            height={11}
            rx={1.5}
            fill={BAG_BRASS}
            stroke={INK}
            strokeWidth={1.6}
          />
        </g>
      </g>

      {/* Jointed head rig */}
      <KarthikHead
        neckBase={neckBase}
        headPitchDeg={headPitchDeg}
        blink={blink}
        eyeWidening={eyeWidening}
        lookOffset={lookOffset}
        expression={expression}
        rimLightAmount={rimLightAmount}
      />

      {/* Near leg locked to near pedal */}
      <Leg
        hip={nearHip}
        pedal={nearPedal}
        side="near"
        crankAngleDeg={crankAngleDeg}
        rimLightAmount={rimLightAmount}
      />

          {/* Near arm with rolled sleeve locked to handlebar grip */}
          <Arm
            shoulder={shoulderNear}
            grip={BIKE_GEOMETRY.handleGripNear}
            side="near"
            rimLightAmount={rimLightAmount}
          />
        </>
      )}
    </g>
  );
};
