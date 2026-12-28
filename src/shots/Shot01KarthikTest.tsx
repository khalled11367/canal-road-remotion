import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { KARTHIK_COLORS as K, NIGHT_RAIN as P, type MouthShape } from "../style/bible";
import { KarthikPalmOpen } from "../characters/karthik/KarthikHands";

const easeInOut = (t: number): number => {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/** Natural 6-frame blink centered around `centerFrame` (0 = open, 1 = fully closed). */
const singleBlink = (frame: number, centerFrame: number): number => {
  const d = Math.abs(frame - centerFrame);
  if (d <= 0.8) return 1.0;
  if (d <= 1.8) return 0.65;
  if (d <= 2.8) return 0.25;
  return 0;
};

const getBlink = (frame: number): number =>
  Math.max(singleBlink(frame, 35), singleBlink(frame, 110));

/** Simple rhythmic lip-sync sequence using all 5 reusable mouth shapes (frames 20–95). */
const getMouthShape = (frame: number): MouthShape => {
  if (frame < 20) return "closed";
  if (frame > 95) return "smile";
  const seq: readonly MouthShape[] = [
    "small", "mid", "wide", "mid", "closed",
    "mid", "small", "wide", "mid", "small",
    "wide", "mid", "small", "wide", "mid",
    "smile", "mid", "small", "closed",
  ];
  const idx = Math.floor((frame - 20) / 4);
  return seq[Math.min(seq.length - 1, Math.max(0, idx))];
};

/** Dense cascading lineless neem leaf sprig (multi-tone, organic drooping curvature, subtle central veins). */
const NeemSpray: React.FC<{
  readonly cx: number;
  readonly cy: number;
  readonly angleDeg: number;
  readonly scale?: number;
  readonly flipX?: boolean;
  readonly swayDeg: number;
  readonly color: string;
  readonly vein: string;
  readonly leafCount?: number;
}> = ({ cx, cy, angleDeg, scale = 1, flipX = false, swayDeg, color, vein, leafCount = 9 }) => {
  const sx = flipX ? -scale : scale;
  const leaves = Array.from({ length: leafCount }).map((_, i) => {
    const u = i / Math.max(1, leafCount - 1);
    const bx = 24 + u * 310;
    const by = Math.sin(u * 2.1) * 28 + u * 86;
    const len = 82 + Math.sin(u * Math.PI) * 58;
    const w = 18 + Math.sin(u * Math.PI) * 12;
    return { bx, by, len, w, u };
  });

  return (
    <g transform={`rotate(${(angleDeg + swayDeg).toFixed(2)} ${cx} ${cy})`}>
      <g transform={`translate(${cx} ${cy}) scale(${sx} ${scale})`}>
        <path
          d="M -12 -6 C 110 38, 220 72, 360 116"
          fill="none"
          stroke={color}
          strokeWidth={8}
          strokeLinecap="round"
        />
        {leaves.map((lf, i) => (
          <React.Fragment key={i}>
            <g transform={`translate(${lf.bx.toFixed(1)} ${lf.by.toFixed(1)}) rotate(${(64 - lf.u * 18).toFixed(1)})`}>
              <path
                d={`M 0 0 C ${(lf.len * 0.25).toFixed(1)} ${-lf.w.toFixed(1)}, ${(lf.len * 0.72).toFixed(1)} ${(-lf.w * 0.65).toFixed(1)}, ${lf.len.toFixed(1)} 0 C ${(lf.len * 0.72).toFixed(1)} ${(lf.w * 0.65).toFixed(1)}, ${(lf.len * 0.25).toFixed(1)} ${lf.w.toFixed(1)}, 0 0 Z`}
                fill={color}
              />
              <path
                d={`M 8 0 Q ${(lf.len * 0.5).toFixed(1)} -1.5 ${(lf.len * 0.88).toFixed(1)} 0`}
                fill="none"
                stroke={vein}
                strokeWidth={1.6}
                opacity={0.42}
              />
            </g>
            <g transform={`translate(${(lf.bx + 12).toFixed(1)} ${(lf.by - 4).toFixed(1)}) rotate(${(-34 + lf.u * 26).toFixed(1)})`}>
              <path
                d={`M 0 0 C ${(lf.len * 0.25).toFixed(1)} ${(-lf.w * 0.9).toFixed(1)}, ${(lf.len * 0.72).toFixed(1)} ${(-lf.w * 0.58).toFixed(1)}, ${(lf.len * 0.92).toFixed(1)} 0 C ${(lf.len * 0.72).toFixed(1)} ${(lf.w * 0.58).toFixed(1)}, ${(lf.len * 0.25).toFixed(1)} ${(lf.w * 0.9).toFixed(1)}, 0 0 Z`}
                fill={color}
              />
            </g>
          </React.Fragment>
        ))}
        <g transform="translate(348 112) rotate(26)">
          <path d="M 0 0 C 30 -18, 76 -12, 108 0 C 76 12, 30 18, 0 0 Z" fill={color} />
        </g>
      </g>
    </g>
  );
};

/** 5 reusable expressive lineless mouth shapes with subtle lip fullness shadow. */
const KarthikMouth: React.FC<{ readonly shape: MouthShape }> = ({ shape }) => {
  if (shape === "closed") {
    return (
      <g>
        <path d="M -28 2 Q 2 11 32 -4" fill="none" stroke={K.skinCrease} strokeWidth={4.4} strokeLinecap="round" />
        <path d="M -14 19 Q 2 25 18 17" fill="none" stroke={K.skinNightShadow} strokeWidth={3.6} strokeLinecap="round" opacity={0.72} />
      </g>
    );
  }
  if (shape === "smile") {
    return (
      <g>
        <path d="M -36 -3 Q 2 26 40 -10" fill="none" stroke={K.skinCrease} strokeWidth={4.6} strokeLinecap="round" />
        <path d="M -40 -9 Q -36 -3 -31 -1" fill="none" stroke={K.skinNightDeep} strokeWidth={2.4} strokeLinecap="round" opacity={0.62} />
        <path d="M 43 -14 Q 40 -8 36 -7" fill="none" stroke={K.skinNightDeep} strokeWidth={2.4} strokeLinecap="round" opacity={0.62} />
        <path d="M -15 24 Q 2 30 18 22" fill="none" stroke={K.skinNightShadow} strokeWidth={3.6} strokeLinecap="round" opacity={0.68} />
      </g>
    );
  }
  if (shape === "small") {
    return (
      <g>
        <ellipse cx={2} cy={4} rx={16} ry={12} fill={K.mouthDark} />
        <path d="M -10 -2 Q 2 3 14 -2" fill={K.teeth} opacity={0.92} />
        <ellipse cx={2} cy={11} rx={9} ry={4.5} fill={K.tongue} />
        <path d="M -10 25 Q 2 29 14 24" fill="none" stroke={K.skinNightShadow} strokeWidth={3.2} strokeLinecap="round" opacity={0.65} />
      </g>
    );
  }
  if (shape === "mid") {
    return (
      <g>
        <path d="M -30 -5 Q 2 -1 34 -7 C 32 18, 16 29, 2 29 C -14 29, -29 17, -30 -5 Z" fill={K.mouthDark} />
        <path d="M -23 -4 Q 2 0 27 -5 L 23 5 Q 2 9 -19 5 Z" fill={K.teeth} />
        <path d="M -15 20 Q 2 11 19 20 Q 4 28 -15 20 Z" fill={K.tongue} />
      </g>
    );
  }
  return (
    <g>
      <path d="M -38 -8 Q 2 -2 42 -11 C 39 27, 21 41, 2 41 C -19 41, -37 25, -38 -8 Z" fill={K.mouthDark} />
      <path d="M -29 -6 Q 2 -1 33 -7 L 28 7 Q 2 12 -25 7 Z" fill={K.teeth} />
      <path d="M -20 27 Q 2 13 24 27 Q 4 40 -20 27 Z" fill={K.tongue} />
    </g>
  );
};

/** Larger soulful almond/teardrop eye inspired by reference video (subtle lower lid crease + upper lid curve). */
const KarthikEye: React.FC<{
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
  readonly blink: number;
  readonly clipId: string;
  readonly lookX?: number;
  readonly lookY?: number;
}> = ({ cx, cy, rx, ry, blink, clipId, lookX = 7, lookY = 1 }) => {
  const openH = Math.max(0.08, 1 - blink);
  const almond = `M ${-rx} 4 C ${-rx * 0.58} ${-ry * 1.18}, ${rx * 0.52} ${-ry * 1.24}, ${rx} -2 C ${rx * 0.58} ${ry * 0.94}, ${-rx * 0.52} ${ry * 1.06}, ${-rx} 4 Z`;

  return (
    <g transform={`translate(${cx} ${cy})`}>
      <defs>
        <clipPath id={clipId}>
          <path d={almond} />
        </clipPath>
      </defs>

      {/* Delicate double upper eyelid fold */}
      <path
        d={`M ${-rx * 0.78} ${-ry * 1.38} Q 0 ${-ry * 1.72} ${rx * 0.8} ${-ry * 1.32}`}
        fill="none"
        stroke={K.skinNightDeep}
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.58}
      />

      {blink < 0.88 && (
        <g transform={`scale(1 ${openH.toFixed(3)})`}>
          <path d={almond} fill={K.sclera} />
          <g clipPath={`url(#${clipId})`}>
            {/* Subtle cool twilight brow-shadow cast across top of sclera */}
            <path
              d={`M ${-rx - 4} ${-ry * 1.35} L ${rx + 4} ${-ry * 1.35} L ${rx + 4} ${-ry * 0.34} Q 0 ${-ry * 0.12} ${-rx - 4} ${-ry * 0.34} Z`}
              fill={K.scleraShade}
              opacity={0.82}
            />
            <g transform={`translate(${lookX} ${lookY})`}>
              <ellipse cx={0} cy={1} rx={ry * 0.74} ry={ry * 0.82} fill={K.iris} />
              <ellipse cx={0} cy={ry * 0.2} rx={ry * 0.6} ry={ry * 0.52} fill={K.irisWarm} opacity={0.88} />
              <ellipse cx={0} cy={0} rx={ry * 0.36} ry={ry * 0.4} fill={K.pupil} />
              {/* Warm lantern crescent catchlight */}
              <ellipse cx={ry * 0.26} cy={-ry * 0.26} rx={ry * 0.21} ry={ry * 0.24} fill="#FFF8EA" />
              <circle cx={-ry * 0.24} cy={ry * 0.3} r={ry * 0.11} fill="#FFE2AE" opacity={0.82} />
            </g>
          </g>
          {/* Tapered dark upper lash line (clean sharp silhouette, zero box outline) */}
          <path
            d={`M ${-rx * 1.06} 4 C ${-rx * 0.56} ${-ry * 1.36}, ${rx * 0.54} ${-ry * 1.4}, ${rx * 1.08} -3 C ${rx * 0.52} ${-ry * 0.9}, ${-rx * 0.54} ${-ry * 0.92}, ${-rx * 1.06} 4 Z`}
            fill={K.hair}
          />
          {/* Subtle lower-lid crease line adding emotional depth */}
          <path
            d={`M ${-rx * 0.58} ${ry * 1.02} Q ${rx * 0.08} ${ry * 1.12} ${rx * 0.72} ${ry * 0.76}`}
            fill="none"
            stroke={K.skinNightDeep}
            strokeWidth={2.2}
            strokeLinecap="round"
            opacity={0.55}
          />
        </g>
      )}

      {blink >= 0.88 && (
        <g>
          <path
            d={`M ${-rx * 0.98} 1 Q 0 ${ry * 0.82} ${rx * 1.02} -2`}
            fill="none"
            stroke={K.hair}
            strokeWidth={6.5}
            strokeLinecap="round"
          />
          <path
            d={`M ${-rx * 0.45} ${ry * 0.96} Q 0 ${ry * 1.12} ${rx * 0.48} ${ry * 0.9}`}
            fill="none"
            stroke={K.skinNightDeep}
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.45}
          />
        </g>
      )}
    </g>
  );
};

export type Shot01KarthikTestViewProps = {
  readonly frame: number;
  readonly fps?: number;
  readonly idPrefix?: string;
};

/**
 * Pure frame-driven renderer for Shot01KarthikTest (1080x1920 vertical, 30 fps, 150 frames).
 * Crafted from reference video craft pillars: hue-shifted night shadows, dual cool+warm crisp
 * rim lines, parallel hair-strand strokes, dense 3-tone hanging neem canopy, furrowed pebble
 * canal road, sculptural hands with knuckles/nails, and seamless Bézier limbs.
 */
export const Shot01KarthikTestView: React.FC<Shot01KarthikTestViewProps> = ({
  frame,
  fps = 30,
  idPrefix = "s01",
}) => {
  const t = frame / fps;
  const camScale = 1.0 + 0.035 * Math.min(1, Math.max(0, frame / 150));

  const breath = Math.sin(t * Math.PI * 0.9);
  const bodyBobY = breath * -7;
  const headNodDeg = Math.sin(t * Math.PI * 0.9 - 0.5) * 1.3;
  const headOffsetY = 44;

  const blink = getBlink(frame);
  const mouth = getMouthShape(frame);

  // Single smooth hero right-hand gesture rising gently (frames 16–58 -> hold -> ease down 102–142)
  const rise = easeInOut((frame - 16) / 42);
  const lower = easeInOut((frame - 102) / 40);
  const gesture = rise * (1 - lower);

  const shDeg = -4 - gesture * 8;
  const elDeg = -14 - gesture * 93; // lifts gesturing hand cleanly onto mustard shirt/pocket for sharp contrast
  const wrDeg = 6 + gesture * 8;

  const leafSwayL = Math.sin(t * 1.25) * 2.2;
  const leafSwayR = Math.cos(t * 1.08 + 0.5) * 2.4;
  const lampPulse = 0.94 + Math.sin(t * 2.3) * 0.06;

  const rainDrops = Array.from({ length: 34 }).map((_, i) => {
    const seedX = (i * 197.3) % 1280;
    const seedY = (i * 311.7) % 2100;
    const speed = 26 + (i % 5) * 5;
    const x = ((seedX - frame * speed * 0.16) % 1280 + 1280) % 1280 - 100;
    const y = ((seedY + frame * speed) % 2120) - 100;
    const len = 54 + (i % 4) * 18;
    const op = 0.08 + (i % 3) * 0.04;
    return { x, y, len, op };
  });

  const fireflies = [
    { bx: 842, by: 910, ax: 24, ay: 18, sp: 1.4, r: 5.2, ph: 0.2 },
    { bx: 790, by: 1120, ax: 28, ay: 20, sp: 1.1, r: 4.5, ph: 1.8 },
    { bx: 248, by: 640, ax: 26, ay: 20, sp: 1.25, r: 4.0, ph: 2.9 },
    { bx: 890, by: 615, ax: 18, ay: 24, sp: 1.55, r: 4.0, ph: 4.1 },
    { bx: 170, by: 1150, ax: 22, ay: 18, sp: 0.95, r: 4.8, ph: 5.2 },
    { bx: 690, by: 710, ax: 20, ay: 14, sp: 1.3, r: 3.4, ph: 3.5 },
  ].map((ff) => ({
    x: ff.bx + Math.sin(t * ff.sp + ff.ph) * ff.ax,
    y: ff.by + Math.cos(t * ff.sp * 0.8 + ff.ph) * ff.ay,
    r: ff.r,
    glow: 0.45 + 0.45 * Math.sin(t * 2.8 + ff.ph),
  }));

  const stars = [
    [130, 290, 2.0], [270, 320, 1.8], [430, 360, 2.2], [585, 310, 1.9],
    [720, 370, 2.0], [870, 340, 2.4], [960, 410, 1.7], [190, 460, 1.8],
    [340, 410, 1.6], [640, 450, 2.0], [810, 465, 1.9], [500, 495, 1.6],
    [102, 540, 2.0], [990, 505, 1.8], [410, 290, 1.5], [755, 295, 2.2],
  ] as const;

  // Deterministic pebbles & tiny grass tufts across the furrowed twilight canal road
  const pebbles = [
    [82, 1340, 16, 7], [148, 1468, 12, 5], [204, 1640, 18, 7], [108, 1790, 22, 8],
    [914, 1388, 15, 6], [876, 1528, 18, 7], [942, 1672, 14, 5], [898, 1824, 20, 8],
    [412, 1286, 12, 4], [768, 1298, 14, 5], [1024, 1490, 16, 6], [56, 1580, 14, 6],
  ] as const;

  const skyGradId = `${idPrefix}-sky`;
  const lampHaloId = `${idPrefix}-lamp-halo`;
  const lampSoftId = `${idPrefix}-lamp-soft`;
  const lampConeId = `${idPrefix}-lamp-cone`;
  const waterGradId = `${idPrefix}-water`;
  const faceClipId = `${idPrefix}-face-clip`;
  const shirtRimClipId = `${idPrefix}-shirt-rim`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{ display: "block" }}
    >
      <defs>
        <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={P.skyTop} />
          <stop offset="48%" stopColor={P.skyMid} />
          <stop offset="100%" stopColor={P.skyBottom} />
        </linearGradient>
        <radialGradient id={lampHaloId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF2CB" stopOpacity="0.95" />
          <stop offset="18%" stopColor={P.accentLight} stopOpacity="0.54" />
          <stop offset="52%" stopColor={P.accentGlow} stopOpacity="0.16" />
          <stop offset="100%" stopColor={P.accentGlow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={lampSoftId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={P.accentLight} stopOpacity="0.2" />
          <stop offset="100%" stopColor={P.accentLight} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={lampConeId} x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor={P.accentLight} stopOpacity="0.24" />
          <stop offset="40%" stopColor={P.accentGlow} stopOpacity="0.12" />
          <stop offset="100%" stopColor={P.accentGlow} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={waterGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1B2342" />
          <stop offset="68%" stopColor="#262E54" />
          <stop offset="100%" stopColor="#4A3E4E" />
        </linearGradient>
        <clipPath id={faceClipId}>
          <path d="M 380 830 C 378 725, 444 662, 536 666 C 618 670, 668 730, 672 820 C 680 906, 662 982, 608 1028 C 562 1066, 512 1066, 466 1022 C 414 972, 384 912, 380 830 Z" />
        </clipPath>
        <clipPath id={shirtRimClipId}>
          <path d="M 402 1170 C 330 1192, 266 1228, 250 1296 C 254 1468, 274 1660, 294 1950 L 686 1950 C 708 1660, 728 1468, 738 1296 C 722 1226, 664 1194, 594 1172 Z" />
        </clipPath>
      </defs>

      <g transform={`translate(540 960) scale(${camScale.toFixed(4)}) translate(-540 -960)`}>
        {/* ============ LAYER 1: ATMOSPHERIC SKY BACKDROP ============ */}
        <rect x={-40} y={-40} width={1160} height={2000} fill={`url(#${skyGradId})`} />

        {/* Subtle moon glow tucked mid-left beneath upper neem canopy */}
        <g opacity={0.84}>
          <circle cx={196} cy={386} r={38} fill="#D5E3FF" opacity={0.08} />
          <path
            d="M 204 354 C 178 360, 168 388, 182 410 C 192 426, 214 428, 228 418 C 204 422, 188 404, 190 382 C 192 368, 198 360, 204 354 Z"
            fill="#E8EEFF"
            opacity={0.78}
          />
        </g>

        {stars.map(([sx, sy, sr], idx) => (
          <circle
            key={idx}
            cx={sx}
            cy={sy}
            r={sr}
            fill={P.starColor}
            opacity={0.35 + 0.35 * Math.sin(t * 2.1 + idx * 1.4)}
          />
        ))}

        {/* Soft layered twilight clouds */}
        <g opacity={0.9}>
          <path d="M -60 498 C 40 456, 148 466, 232 494 C 304 474, 408 482, 488 526 C 538 510, 608 520, 650 552 L -60 552 Z" fill={P.cloud} />
          <path d="M 480 612 C 562 570, 668 578, 742 602 C 824 568, 948 582, 1020 628 C 1068 618, 1110 628, 1140 652 L 480 652 Z" fill={P.cloud} />
          <path d="M 740 608 C 826 578, 938 590, 1006 628 L 840 628 Z" fill={P.cloudHighlight} opacity={0.55} />
        </g>

        {/* ============ LAYER 2: MIDGROUND ENVIRONMENT (CANAL ROAD + FURROWED SOIL) ============ */}
        {/* Distant crooked neem tree (ref.mp4 00:34 silhouette mood!) */}
        <g opacity={0.9}>
          <path
            d="M 106 1160 C 98 1030, 128 910, 96 812 C 84 776, 116 728, 152 706"
            fill="none"
            stroke="#16203A"
            strokeWidth={28}
            strokeLinecap="round"
          />
          <path d="M 110 854 C 154 818, 198 796, 240 784" fill="none" stroke="#16203A" strokeWidth={13} strokeLinecap="round" />
          <ellipse cx={64} cy={760} rx={94} ry={52} fill="#141E36" />
          <ellipse cx={164} cy={712} rx={124} ry={66} fill="#182340" />
          <ellipse cx={236} cy={764} rx={86} ry={46} fill="#141E36" />
        </g>

        {/* Distant village pitched-roof silhouettes & warm tiny windows */}
        <path
          d="M -40 1070 L -40 990 C 30 960, 100 966, 152 1006 L 194 988 L 284 958 L 372 992 L 372 1030 L 420 1030 C 480 990, 560 990, 620 1024 C 680 968, 790 962, 858 1018 L 896 984 L 998 956 L 1120 996 L 1120 1070 Z"
          fill={P.foliageFar}
        />
        <path d="M 192 988 L 284 956 L 376 992" fill="none" stroke="#253154" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 894 984 L 998 954 L 1114 994" fill="none" stroke="#30385C" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={232} y={1006} width={16} height={18} rx={2} fill={P.accentLight} opacity={0.58} />
        <rect x={262} y={1006} width={14} height={18} rx={2} fill={P.accentLight} opacity={0.44} />
        <rect x={944} y={1002} width={18} height={20} rx={2} fill={P.accentLight} opacity={0.56} />

        {/* Distant electric pole + subtle drooping wire */}
        <path d="M 274 1140 L 280 710" stroke="#18213B" strokeWidth={7} />
        <line x1={246} y1={740} x2={316} y2={740} stroke="#18213B" strokeWidth={5} strokeLinecap="round" />
        <path d="M 254 742 Q 580 866 904 756" fill="none" stroke="#1B2542" strokeWidth={2.4} opacity={0.68} />

        {/* Distant canal water strip reflecting warm lantern shimmer */}
        <rect x={-40} y={1070} width={1160} height={126} fill={`url(#${waterGradId})`} />
        <ellipse cx={905} cy={1114} rx={115} ry={14} fill={P.accentLight} opacity={0.2 * lampPulse} />
        <rect x={845} y={1136} width={118} height={6} rx={3} fill={P.accentLight} opacity={0.3 * lampPulse} />
        <rect x={872} y={1156} width={78} height={5} rx={2.5} fill={P.accentLight} opacity={0.22 * lampPulse} />
        <rect x={820} y={1174} width={140} height={4} rx={2} fill={P.accentLight} opacity={0.14 * lampPulse} />
        <rect x={80} y={1126} width={160} height={4} rx={2} fill="#50608A" opacity={0.32} />
        <rect x={290} y={1152} width={120} height={4} rx={2} fill="#50608A" opacity={0.26} />

        {/* Rich furrowed twilight ground & canal road (never a flat solid block!) */}
        <path d="M -40 1196 C 280 1178, 720 1184, 1120 1208 L 1120 1244 L -40 1244 Z" fill={P.groundFar} />
        <path d="M -40 1236 L 1120 1236 L 1120 1960 L -40 1960 Z" fill={P.ground} />
        {/* Layered perspective ridge/furrow bands across road */}
        <path d="M -40 1296 Q 480 1270 1120 1316 L 1120 1352 Q 480 1306 -40 1334 Z" fill="#2A2B4F" opacity={0.72} />
        <path d="M -40 1424 Q 520 1396 1120 1456 L 1120 1502 Q 520 1442 -40 1472 Z" fill="#252749" opacity={0.62} />
        <path d="M -40 1588 Q 520 1554 1120 1626 L 1120 1676 Q 520 1608 -40 1644 Z" fill="#222343" opacity={0.56} />
        <path d="M -40 1776 Q 520 1742 1120 1812 L 1120 1864 Q 520 1796 -40 1834 Z" fill="#1E203D" opacity={0.52} />
        {/* Subtle ridge highlight lines */}
        <path d="M -40 1424 Q 520 1396 1120 1456" fill="none" stroke="#454372" strokeWidth={3} opacity={0.4} />
        <path d="M -40 1588 Q 520 1554 1120 1626" fill="none" stroke="#454372" strokeWidth={3} opacity={0.34} />
        {/* Scattered pebbles & tiny grass blade tufts */}
        {pebbles.map(([px, py, rx, ry], i) => (
          <g key={i}>
            <ellipse cx={px} cy={py + 4} rx={rx} ry={ry * 0.75} fill="#14162E" opacity={0.55} />
            <ellipse cx={px} cy={py} rx={rx * 0.92} ry={ry * 0.75} fill={i % 2 === 0 ? "#474470" : "#3A3961"} />
          </g>
        ))}
        <path d="M 122 1468 L 116 1444 M 126 1468 L 134 1442 M 926 1528 L 920 1506 M 930 1528 L 940 1508 M 196 1644 L 188 1620 M 200 1644 L 210 1624" stroke="#2D3E52" strokeWidth={4} strokeLinecap="round" opacity={0.75} />

        {/* Roadside streetlamp / lantern post off to the right casting golden rim light & soft road cone */}
        <g>
          <path d="M 858 810 L 910 810 L 1140 1920 L 420 1920 Z" fill={`url(#${lampConeId})`} opacity={lampPulse} />
          <circle cx={884} cy={782} r={540} fill={`url(#${lampSoftId})`} opacity={lampPulse} />
          <circle cx={884} cy={782} r={240} fill={`url(#${lampHaloId})`} opacity={lampPulse} />
          <path d="M 976 1960 L 964 676 L 982 676 L 998 1960 Z" fill="#1D223A" />
          <path d="M 964 676 L 972 676 L 982 1960 L 976 1960 Z" fill={K.rimWarm} opacity={0.42} />
          <path d="M 974 686 Q 942 648 884 688 L 884 742" fill="none" stroke="#1D223A" strokeWidth={12} strokeLinecap="round" />
          <path d="M 848 756 L 884 728 L 920 756 Z" fill="#232844" />
          <path d="M 858 756 L 910 756 L 902 810 L 866 810 Z" fill="#FFF3CF" />
          <path d="M 862 762 L 896 762 L 892 802 L 866 802 Z" fill="#FFDF8E" opacity={0.6} />
          <path d="M 854 810 L 914 810 L 908 820 L 860 820 Z" fill="#232844" />
          <circle cx={884} cy={782} r={14} fill="#FFFFFF" opacity={0.92 * lampPulse} />
        </g>

        {/* ============ LAYER 3: CHARACTER (WAIST-UP LINELESS KARTHIK, NIGHT HUE-SHIFT + DUAL RIMS) ============ */}
        <g transform={`translate(0 ${bodyBobY.toFixed(2)})`}>
          {/* Soft radial lantern halo behind Karthik */}
          <circle cx={680} cy={900} r={340} fill={`url(#${lampSoftId})`} opacity={0.58 * lampPulse} />

          {/* ============ LEFT ARM (viewer's right): ~90px bicep -> ~82px elbow -> ~64px wrist ============ */}
          <g>
            {/* Anatomical arm silhouette balanced with right arm (natural ~4-6px 3/4 perspective step) */}
            <path
              d="M 738 1474 C 733 1528, 733 1588, 742 1646 C 745 1666, 745 1680, 742 1694 C 735 1724, 736 1772, 744 1832 C 748 1876, 752 1916, 754 1952 L 818 1952 C 824 1912, 832 1862, 836 1806 C 840 1756, 836 1718, 824 1690 C 818 1674, 818 1656, 822 1636 C 831 1590, 832 1532, 828 1470 Z"
              fill={K.skin}
            />
            {/* Cast shadow band directly under rolled sleeve cuff */}
            <path
              d="M 736 1472 L 830 1468 L 832 1504 C 796 1496, 766 1498, 736 1508 Z"
              fill={K.skinNightDeep}
              opacity={0.44}
            />
            {/* Organic inner night-shadow plane */}
            <path
              d="M 738 1474 C 733 1528, 733 1588, 742 1646 C 745 1666, 745 1680, 742 1694 C 735 1724, 736 1772, 744 1832 C 748 1876, 752 1916, 754 1952 L 780 1952 C 776 1906, 772 1858, 774 1806 C 776 1760, 782 1722, 774 1690 C 768 1668, 774 1634, 778 1592 C 782 1546, 782 1508, 776 1474 Z"
              fill={K.skinNightShadow}
              opacity={0.62}
            />
            {/* Subtle anatomical elbow-crease fold & forearm tendon hint */}
            <path
              d="M 758 1686 Q 780 1694 800 1686"
              fill="none"
              stroke={K.skinCrease}
              strokeWidth={1.6}
              strokeLinecap="round"
              opacity={0.2}
            />
            {/* Flush golden rim light down outer tricep, dipping softly at elbow, kissing forearm swell */}
            <path
              d="M 827 1482 C 831 1538, 831 1592, 822 1636 C 818 1656, 818 1674, 824 1690 C 835 1718, 839 1756, 835 1806 C 831 1862, 823 1912, 817 1950"
              fill="none"
              stroke={K.rimWarm}
              strokeWidth={3.6}
              strokeLinecap="round"
              opacity={0.88 * lampPulse}
            />
            {/* Naturally draped left short sleeve (~122px cuff width, matching right sleeve!) */}
            <path
              d="M 672 1204 C 738 1226, 792 1272, 818 1344 C 832 1388, 840 1428, 844 1468 L 722 1484 C 714 1432, 704 1378, 694 1330 Z"
              fill={K.shirt}
            />
            <path
              d="M 730 1230 C 774 1258, 804 1300, 820 1348 C 832 1390, 840 1428, 844 1468 L 808 1472 C 800 1408, 774 1316, 730 1230 Z"
              fill={K.shirtLit}
              opacity={0.38}
            />
            <path
              d="M 694 1330 C 704 1378, 714 1432, 722 1484 L 756 1478 C 746 1422, 734 1364, 718 1308 Z"
              fill={K.shirtShadow}
              opacity={0.76}
            />
            <path
              d="M 718 1464 C 760 1456, 802 1452, 844 1458 L 846 1486 C 804 1482, 762 1486, 720 1494 Z"
              fill={K.shirt}
            />
            <path d="M 720 1466 C 762 1458, 802 1454, 842 1460" fill="none" stroke={K.shirtFold} strokeWidth={2.0} strokeLinecap="round" opacity={0.56} />
            {/* Rim starts cleanly BELOW collar seam and hugs exact outer sleeve curve */}
            <path
              d="M 732 1231 C 774 1258, 802 1300, 818 1346 C 832 1390, 839 1428, 843 1458"
              fill="none"
              stroke={K.rimWarm}
              strokeWidth={3.6}
              strokeLinecap="round"
              opacity={0.86 * lampPulse}
            />
          </g>

          {/* ============ TAPERED SHIRT TORSO (decisive 2-tone cel shadow ribbons!) ============ */}
          <path
            d="M 402 1170 C 330 1192, 266 1228, 250 1296 C 254 1468, 274 1660, 294 1950 L 686 1950 C 708 1660, 728 1468, 738 1296 C 722 1226, 664 1194, 594 1172 Z"
            fill={K.shirt}
          />
          {/* Cool-side deep ochre shadow ribbon down moonlit left torso */}
          <path
            d="M 402 1170 C 330 1192, 266 1228, 250 1296 C 254 1468, 274 1660, 294 1950 L 424 1950 C 406 1720, 398 1510, 412 1326 Z"
            fill={K.shirtShadow}
          />
          <path
            d="M 332 1202 C 282 1226, 256 1262, 250 1296 C 254 1468, 274 1660, 294 1950 L 344 1950 C 324 1700, 314 1490, 332 1202 Z"
            fill={K.shirtNightDeep}
            opacity={0.48}
          />
          {/* Crisp darker shadow edge under viewer-right armhole separating torso from left arm */}
          <path
            d="M 690 1294 C 712 1318, 728 1344, 736 1386 C 722 1528, 704 1724, 686 1950 L 648 1950 C 668 1724, 686 1528, 694 1386 Z"
            fill={K.shirtShadow}
            opacity={0.8}
          />
          {/* Subtle right warm lantern-lit shirt plane (matches left/torso mustard without harsh pale band) */}
          <g clipPath={`url(#${shirtRimClipId})`}>
            <path
              d="M 616 1180 C 676 1198, 718 1230, 738 1292 L 716 1512 C 696 1420, 670 1316, 616 1180 Z"
              fill={K.shirtLit}
              opacity={0.28}
            />
          </g>

          {/* Subtle dark charcoal crew tee inside open collar V */}
          <path d="M 412 1170 L 520 1336 L 614 1172 Z" fill={K.undershirt} />
          <path d="M 426 1194 Q 518 1246 600 1196" fill="none" stroke="#3E4C6C" strokeWidth={5} strokeLinecap="round" opacity={0.7} />

          {/* Shirt front button placket & amber buttons */}
          <rect x={508} y={1312} width={30} height={638} fill={K.shirtShadow} opacity={0.34} />
          <line x1={508} y1={1312} x2={508} y2={1950} stroke={K.shirtFold} strokeWidth={2.4} opacity={0.56} />
          {[1396, 1528, 1660, 1792].map((by) => (
            <g key={by}>
              <circle cx={524} cy={by + 2} r={10} fill={K.shirtFold} opacity={0.45} />
              <circle cx={523} cy={by} r={8.5} fill="#F5D384" />
            </g>
          ))}
          {/* Breast pocket (viewer-right chest) */}
          <path d="M 578 1446 L 678 1446 L 678 1558 Q 628 1584 578 1558 Z" fill={K.shirtShadow} opacity={0.34} />
          <path d="M 578 1446 L 678 1446 L 678 1558 Q 628 1584 578 1558 Z" fill="none" stroke={K.shirtFold} strokeWidth={2.0} opacity={0.54} />
          <line x1={578} y1={1466} x2={678} y2={1466} stroke={K.shirtFold} strokeWidth={1.8} opacity={0.5} />

          {/* Flat cast shadow tucked neatly along the brown leather crossbody sling strap */}
          <path
            d="M 278 1208 C 384 1388, 536 1628, 690 1950 L 638 1950 C 492 1632, 348 1396, 248 1236 Z"
            fill={K.shirtNightDeep}
            opacity={0.46}
          />
          <path d="M 326 1196 C 426 1372, 574 1622, 720 1950 L 656 1950 C 510 1628, 370 1388, 272 1212 Z" fill={K.bag} />
          <path d="M 290 1206 C 392 1384, 534 1626, 676 1950 L 656 1950 C 510 1628, 370 1388, 272 1212 Z" fill={K.bagShadow} />
          <path d="M 326 1196 C 426 1372, 574 1622, 720 1950" fill="none" stroke={K.bagLit} strokeWidth={4} opacity={0.92} />
          <path d="M 316 1202 C 416 1376, 562 1624, 708 1950" fill="none" stroke={K.brass} strokeWidth={1.6} strokeDasharray="10 8" opacity={0.45} />

          {/* Neck (natural ~0.19 H, curved cylindrical night shadow + crisp right warm rim) */}
          <path d="M 434 1030 C 434 1094, 424 1146, 404 1188 L 520 1272 L 606 1182 C 584 1142, 576 1094, 576 1032 Z" fill={K.skin} />
          <path d="M 434 1030 C 434 1094, 424 1146, 404 1188 L 498 1254 C 482 1200, 476 1146, 488 1096 C 460 1086, 444 1062, 434 1030 Z" fill={K.skinNightShadow} opacity={0.78} />
          <path d="M 432 1038 L 578 1044 C 580 1096, 566 1126, 536 1138 C 488 1152, 446 1118, 432 1070 Z" fill={K.skinNightDeep} opacity={0.76} />
          <path d="M 576 1048 C 578 1102, 586 1146, 606 1182" fill="none" stroke={K.rimWarm} strokeWidth={3.8} strokeLinecap="round" opacity={0.9 * lampPulse} />

          {/* Flat cast shadow planes directly beneath open collar flaps */}
          <path d="M 402 1172 L 304 1244 L 444 1324 L 484 1252 Z" fill={K.shirtNightDeep} opacity={0.62} />
          <path d="M 606 1172 L 702 1248 L 570 1320 L 534 1248 Z" fill={K.shirtShadow} opacity={0.54} />
          <path d="M 404 1168 L 316 1236 L 444 1304 L 478 1244 Z" fill={K.shirtShadow} />
          <path d="M 404 1168 L 326 1230 L 440 1290 L 470 1240 Z" fill={K.shirt} />
          <path d="M 604 1168 L 692 1238 L 570 1302 L 538 1240 Z" fill={K.shirtLit} />
          <path d="M 604 1168 L 688 1234" fill="none" stroke={K.rimWarm} strokeWidth={3.8} strokeLinecap="round" opacity={0.9 * lampPulse} />

          {/* ============ HEAD GROUP (sculptural planes, dual cool+warm crisp rim, parallel hair strands!) ============ */}
          <g transform={`translate(0 ${headOffsetY}) rotate(${headNodDeg.toFixed(2)} 512 1040)`}>
            {/* Back hair mass */}
            <path d="M 366 856 C 328 796, 332 690, 398 624 C 460 562, 576 552, 654 610 C 708 650, 728 724, 696 798 L 366 856 Z" fill={K.hair} />
            {/* Crisp COOL moonlight rim hugging left outer hair & nape */}
            <path
              d="M 398 624 C 344 676, 330 760, 356 832"
              fill="none"
              stroke={K.rimCool}
              strokeWidth={3.2}
              strokeLinecap="round"
              opacity={0.78}
            />

            {/* Ear with sculpted concha shadow & subtle cool rim highlight */}
            <path d="M 392 818 C 344 806, 330 858, 352 908 C 368 944, 398 946, 412 918 Z" fill={K.skinNightShadow} />
            <path d="M 388 830 C 354 824, 344 862, 362 900 C 374 926, 394 924, 404 906 Z" fill={K.skin} opacity={0.72} />
            <path d="M 372 848 C 360 864, 364 888, 382 898" fill="none" stroke={K.skinNightDeep} strokeWidth={3.6} strokeLinecap="round" opacity={0.72} />
            <path d="M 380 818 C 344 812, 334 856, 352 906" fill="none" stroke={K.rimCool} strokeWidth={2.4} strokeLinecap="round" opacity={0.58} />

            {/* Sculpted lineless 3/4 face */}
            <path
              d="M 380 830 C 378 725, 444 662, 536 666 C 618 670, 668 730, 672 820 C 680 906, 662 982, 608 1028 C 562 1066, 512 1066, 466 1022 C 414 972, 384 912, 380 830 Z"
              fill={K.skin}
            />

            <g clipPath={`url(#${faceClipId})`}>
              {/* Cool hue-shifted plum-brown night shadow plane slicing cleanly down left cheek & jaw */}
              <path
                d="M 370 710 L 464 714 C 450 798, 448 880, 474 948 C 494 1004, 532 1044, 584 1074 L 360 1080 Z"
                fill={K.skinNightShadow}
                opacity={0.76}
              />
              {/* Soft forehead bang shadow cast by hair tufts */}
              <path
                d="M 374 714 C 420 756, 456 752, 496 724 C 534 762, 572 758, 616 718 C 646 742, 672 748, 690 726 L 690 640 L 366 640 Z"
                fill={K.skinNightDeep}
                opacity={0.44}
              />
              {/* Warm sunlit cheek plane facing lantern */}
              <path
                d="M 606 814 C 656 822, 680 886, 656 966 C 638 1014, 604 1042, 574 1054 C 594 1004, 610 924, 606 814 Z"
                fill={K.skinLit}
                opacity={0.4}
              />
              <ellipse cx={476} cy={906} rx={36} ry={20} fill={K.blush} opacity={0.14} />
              <ellipse cx={626} cy={898} rx={24} ry={15} fill={K.blush} opacity={0.12} />

              {/* Bigger soulful almond eyes */}
              <KarthikEye cx={506} cy={838} rx={37} ry={28} blink={blink} clipId={`${idPrefix}-eye-l`} lookX={7} lookY={1} />
              <KarthikEye cx={624} cy={832} rx={28} ry={24} blink={blink} clipId={`${idPrefix}-eye-r`} lookX={6} lookY={1} />

              {/* Expressive arched dark eyebrows */}
              <path d="M 454 782 Q 504 752 548 772 Q 504 776 458 796 Z" fill={K.hair} />
              <path d="M 594 770 Q 628 746 660 762 Q 626 768 596 784 Z" fill={K.hair} />

              {/* Sculptural nose bridge shadow plane + crisp warm nose-ridge highlight */}
              <path d="M 572 848 L 602 918 Q 576 932 548 920 L 566 906 Z" fill={K.skinNightShadow} opacity={0.86} />
              <path d="M 590 854 C 599 880, 610 904, 602 918" fill="none" stroke={K.rimWarm} strokeWidth={3.4} strokeLinecap="round" opacity={0.74} />
              <path d="M 564 920 Q 578 927 592 921" fill="none" stroke={K.skinCrease} strokeWidth={3.2} strokeLinecap="round" opacity={0.72} />

              {/* Subtle cheekbone/under-eye emotional contour line (very light!) */}
              <path d="M 476 894 Q 506 902 528 892" fill="none" stroke={K.skinNightDeep} strokeWidth={1.8} strokeLinecap="round" opacity={0.28} />

              <g transform="translate(574 972)">
                <KarthikMouth shape={mouth} />
              </g>

              {/* Sharp crisp golden rim highlight tracing right cheek/jaw edge */}
              <path
                d="M 658 742 C 676 802, 682 886, 660 950 C 642 1002, 610 1034, 578 1052"
                fill="none"
                stroke={K.rimWarm}
                strokeWidth={5.2}
                strokeLinecap="round"
                opacity={0.94 * lampPulse}
              />
            </g>

            {/* Front layered organic hair mass with 4 tapered tufts */}
            <path
              d="M 366 842 C 330 784, 336 694, 392 638 C 384 624, 386 608, 408 614 C 430 584, 466 570, 502 574 C 520 554, 548 548, 566 566 C 594 552, 632 562, 646 592 C 674 596, 696 622, 686 644 C 712 678, 718 726, 696 762 C 686 732, 666 708, 636 698 C 618 722, 594 736, 568 728 C 546 756, 514 756, 488 730 C 462 758, 434 766, 404 756 C 402 798, 392 826, 366 842 Z"
              fill={K.hair}
            />
            {/* Delicate parallel cool-slate hair strand contour lines (ref.mp4 00:18 / 00:40 signature!) */}
            <g fill="none" stroke={K.hairStrandNight} strokeLinecap="round" opacity={0.78}>
              <path d="M 398 674 C 438 616, 504 590, 578 594" strokeWidth={2.4} />
              <path d="M 412 692 C 454 636, 520 612, 596 616" strokeWidth={2.2} />
              <path d="M 432 708 C 474 656, 538 634, 616 640" strokeWidth={2.0} />
              <path d="M 464 714 C 504 672, 560 656, 632 664" strokeWidth={1.8} />
              <path d="M 374 752 C 378 724, 394 700, 416 684" strokeWidth={1.8} />
            </g>
            {/* Sharp cool rim on moon-facing top-left hair tuft + warm gold rim on lamp-facing right tufts */}
            <path
              d="M 408 614 C 430 586, 466 572, 502 574 M 392 638 C 350 680, 336 742, 348 802"
              fill="none"
              stroke={K.rimCool}
              strokeWidth={2.8}
              strokeLinecap="round"
              opacity={0.72}
            />
            <path
              d="M 624 570 C 646 580, 656 594, 660 604 M 684 636 C 712 674, 716 720, 696 760"
              fill="none"
              stroke={K.rimWarm}
              strokeWidth={4.2}
              strokeLinecap="round"
              opacity={0.94 * lampPulse}
            />
          </g>

          {/* ============ HERO GESTURE: RIGHT ARM (viewer's left) — matched ~96px bicep -> ~86px elbow -> ~68px wrist ============ */}
          <g transform={`rotate(${shDeg.toFixed(2)} 280 1280)`}>
            {/* Rounded elbow shadow anchor sits seamlessly under upper arm */}
            <ellipse cx={243} cy={1682} rx={44} ry={46} fill={K.skin} />
            {/* Sculpted upper arm matching left arm curves (bicep swell -> subtle elbow pinch) */}
            <path
              d="M 196 1468 C 190 1528, 190 1588, 198 1646 C 201 1666, 201 1680, 198 1696 C 206 1726, 224 1740, 244 1740 C 266 1740, 282 1720, 286 1690 C 284 1672, 286 1654, 290 1636 C 296 1588, 296 1528, 292 1464 Z"
              fill={K.skin}
            />
            {/* Cast shadow band directly under rolled sleeve cuff onto bicep */}
            <path
              d="M 194 1468 L 294 1464 L 294 1502 C 258 1494, 226 1496, 194 1506 Z"
              fill={K.skinNightDeep}
              opacity={0.44}
            />
            {/* Organic cool night-shadow plane wrapping down rear edge of upper arm */}
            <path
              d="M 196 1468 C 190 1528, 190 1588, 198 1646 C 201 1666, 201 1680, 198 1696 C 204 1718, 214 1732, 232 1738 C 228 1694, 224 1644, 226 1592 C 228 1544, 228 1504, 224 1468 Z"
              fill={K.skinNightShadow}
              opacity={0.82}
            />
            {/* Cool moonlight rim flush along outer upper arm */}
            <path
              d="M 196 1474 C 190 1528, 190 1588, 198 1646 C 201 1666, 201 1680, 198 1694"
              fill="none"
              stroke={K.rimCool}
              strokeWidth={2.4}
              strokeLinecap="round"
              opacity={0.5}
            />

            {/* Single-cuff naturally draped short sleeve (~132px cuff width, matching ~122px left sleeve!) */}
            <path
              d="M 294 1206 C 238 1228, 194 1278, 178 1362 C 172 1404, 170 1442, 172 1478 L 304 1484 C 310 1430, 316 1372, 318 1312 Z"
              fill={K.shirt}
            />
            <path
              d="M 294 1206 C 238 1228, 194 1278, 178 1362 C 172 1404, 170 1442, 172 1478 L 228 1480 C 232 1384, 248 1296, 294 1206 Z"
              fill={K.shirtShadow}
              opacity={0.62}
            />
            <path
              d="M 170 1464 C 214 1456, 260 1456, 304 1466 L 302 1496 C 258 1488, 214 1486, 170 1494 Z"
              fill={K.shirt}
            />
            <path d="M 172 1465 C 216 1457, 260 1457, 302 1467" fill="none" stroke={K.shirtFold} strokeWidth={2.0} strokeLinecap="round" opacity={0.56} />
            {/* Cool moonlight rim flush directly on the left sleeve outer curve */}
            <path
              d="M 262 1220 C 222 1248, 190 1294, 179 1362 C 173 1404, 171 1436, 171 1464"
              fill="none"
              stroke={K.rimCool}
              strokeWidth={2.4}
              strokeLinecap="round"
              opacity={0.48}
            />

            {/* Forearm pivoting seamlessly around rounded elbow center (243, 1682) */}
            <g transform={`rotate(${elDeg.toFixed(2)} 243 1682)`}>
              {/* Outer elbow shadow + inner lit fill wrap continuously around the bend (zero hard break!) */}
              <circle cx={240} cy={1686} r={44} fill={K.skinNightShadow} />
              <circle cx={245} cy={1681} r={41} fill={K.skin} />
              {/* Sculpted forearm matching left arm: brachioradialis muscle swell -> ~68px tapered wrist */}
              <path
                d="M 200 1682 C 190 1724, 188 1764, 194 1812 C 200 1860, 204 1904, 210 1936 C 214 1958, 228 1970, 244 1970 C 262 1970, 274 1956, 278 1934 C 284 1898, 286 1852, 288 1806 C 290 1758, 290 1718, 286 1682 Z"
                fill={K.skin}
              />
              {/* Continuous rear shadow plane wrapping cleanly into outer elbow bend */}
              <path
                d="M 200 1682 C 190 1724, 188 1764, 194 1812 C 200 1860, 204 1904, 210 1936 C 214 1956, 224 1966, 236 1968 C 232 1908, 228 1856, 228 1804 C 228 1758, 232 1718, 234 1682 C 224 1666, 208 1666, 200 1682 Z"
                fill={K.skinNightShadow}
                opacity={0.82}
              />
              {/* Soft subtle elbow-crease fold matching viewer-right arm */}
              <path d="M 226 1686 Q 243 1692 260 1686" fill="none" stroke={K.skinCrease} strokeWidth={1.6} strokeLinecap="round" opacity={0.2} />
              {/* Matched cool moonlight rim continuing smoothly along outer forearm at rest & bend */}
              <path
                d="M 199 1688 C 190 1726, 189 1764, 195 1812 C 201 1860, 205 1904, 210 1934"
                fill="none"
                stroke={K.rimCool}
                strokeWidth={2.2}
                strokeLinecap="round"
                opacity={0.44}
              />
              {/* Crisp golden rim highlight along lantern-facing inner forearm edge */}
              <path d="M 287 1712 C 289 1776, 286 1858, 277 1932" fill="none" stroke={K.rimWarm} strokeWidth={3.4} strokeLinecap="round" opacity={0.86 * lampPulse} />

              {/* Anatomically sculpted inner-palm gesturing hand (slight relaxed angle matching 3/4 forearm!) */}
              <g transform={`rotate(${wrDeg.toFixed(2)} 244 1936)`}>
                <g transform="translate(244 1938) scale(0.95 0.98) rotate(-2)">
                  <ellipse cx={-4} cy={58} rx={36} ry={50} fill={K.shirtNightDeep} opacity={0.18 * gesture} />
                  <KarthikPalmOpen scale={1.0} rimWarmOpacity={0.86 * lampPulse} />
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* ============ LAYER 4: DENSE MULTI-TONE NEEM CANOPY + RAIN + FIREFLIES ============ */}
        <g>
          {rainDrops.map((r, i) => {
            const onFace = r.x > 360 && r.x < 680 && r.y > 700 && r.y < 1100;
            return (
              <line
                key={i}
                x1={r.x}
                y1={r.y}
                x2={r.x - r.len * 0.16}
                y2={r.y + r.len}
                stroke="#C9D8FF"
                strokeWidth={2.0}
                strokeLinecap="round"
                opacity={onFace ? 0 : r.op}
              />
            );
          })}
        </g>

        <g>
          {fireflies.map((ff, i) => (
            <g key={i} opacity={ff.glow}>
              <circle cx={ff.x} cy={ff.y} r={ff.r * 3.8} fill={P.accentLight} opacity={0.18} />
              <circle cx={ff.x} cy={ff.y} r={ff.r} fill="#FFF2C2" />
            </g>
          ))}
        </g>

        {/* 3-tone dense cascading hanging neem canopy across top 22% + side curtain (ref.mp4 signature!) */}
        <g>
          {/* Back mid-lit indigo-teal layer */}
          <NeemSpray cx={120} cy={-30} angleDeg={14} scale={1.55} swayDeg={leafSwayL * 0.7} color="#1D2B4C" vein="#0F1830" leafCount={10} />
          <NeemSpray cx={980} cy={-20} angleDeg={-12} flipX scale={1.6} swayDeg={leafSwayR * 0.6} color="#1B2846" vein="#0D152B" leafCount={10} />
          <NeemSpray cx={1080} cy={140} angleDeg={-58} flipX scale={1.38} swayDeg={leafSwayR * 0.8} color="#182442" vein="#0B1122" leafCount={9} />
          {/* Mid layer */}
          <NeemSpray cx={-40} cy={-10} angleDeg={2} scale={1.48} swayDeg={leafSwayL} color="#131C35" vein="#24355C" leafCount={10} />
          <NeemSpray cx={640} cy={-44} angleDeg={18} scale={1.32} swayDeg={leafSwayR * 0.85} color="#131C35" vein="#24355C" leafCount={9} />
          <NeemSpray cx={1120} cy={20} angleDeg={-38} flipX scale={1.44} swayDeg={leafSwayR} color="#131C35" vein="#24355C" leafCount={10} />
          {/* Deepest foreground silhouette layer */}
          <NeemSpray cx={-60} cy={24} angleDeg={24} scale={1.26} swayDeg={leafSwayL * 1.1} color="#0A1020" vein="#1B2746" leafCount={9} />
          <NeemSpray cx={1130} cy={280} angleDeg={-76} flipX scale={1.2} swayDeg={leafSwayR * 1.05} color="#0A1020" vein="#1B2746" leafCount={8} />
          <NeemSpray cx={-56} cy={1756} angleDeg={-18} scale={1.08} swayDeg={leafSwayL * 0.7} color="#0A1020" vein="#1D2A4A" leafCount={8} />
        </g>
      </g>
    </svg>
  );
};

/** Remotion composition wrapper (1080x1920 vertical, 30 fps, 150 frames / 5 s). */
export const Shot01KarthikTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.skyTop }}>
      <Shot01KarthikTestView frame={frame} fps={fps} idPrefix="s01-remotion" />
    </AbsoluteFill>
  );
};
