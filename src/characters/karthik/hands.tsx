import React from "react";
import { KARTHIK_COLORS as C } from "./palette";

export type KarthikHandKind =
  | "relaxed"
  | "openPalm"
  | "wavePalm"
  | "dorsalBack"
  | "point"
  | "thumbsUp"
  | "fist"
  | "chaiGrip"
  | "chaiGripLeft";

export interface KarthikHandProps {
  kind: KarthikHandKind;
  /** Default skin fill (pass C.skinShadow for far arm) */
  fill?: string;
  /** Crease line stroke color */
  line?: string;
  /** Mirrors horizontally so thumb always sits on the correct side */
  mirrorX?: boolean;
  /** Scale relative to native wrist coordinate system (wrist width ≈ 20 px) */
  scale?: number;
  transform?: string;
}

/** Delicate proportional fingernail seated right at the very distal fingertip end (backside only) */
const SubtleNail: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rot?: number;
}> = ({ cx, cy, rx, ry, rot = 0 }) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
    <path
      d={`M${-rx} ${ry * 0.65} L${-rx} ${-ry * 0.35} C${-rx} ${-ry * 1.1} ${rx} ${-ry * 1.1} ${rx} ${-ry * 0.35} L${rx} ${ry * 0.65} Q0 ${ry * 0.95} ${-rx} ${ry * 0.65} Z`}
      fill={C.nailBase}
      stroke={C.nailEdge}
      strokeWidth={0.7}
      strokeOpacity={0.45}
    />
    <path
      d={`M${-rx * 0.65} ${-ry * 0.32} C${-rx * 0.45} ${-ry * 0.78} ${rx * 0.45} ${-ry * 0.78} ${rx * 0.65} ${-ry * 0.32}`}
      fill="none"
      stroke={C.nailTip}
      strokeWidth={1.0}
      strokeLinecap="round"
      opacity={0.55}
    />
  </g>
);

/** Subtle nail curving cleanly away around the RIGHT/far edge of the glass */
const RightEdgeNail: React.FC<{ cx: number; cy: number; rx: number; ry: number }> = ({
  cx,
  cy,
  rx,
  ry,
}) => (
  <g transform={`translate(${cx} ${cy})`}>
    <path
      d={`M${-rx} ${-ry} L${rx * 0.4} ${-ry} C${rx * 1.15} ${-ry} ${rx * 1.15} ${ry} ${rx * 0.4} ${ry} L${-rx} ${ry} Q${-rx * 0.65} 0 ${-rx} ${-ry} Z`}
      fill={C.nailBase}
      stroke={C.nailEdge}
      strokeWidth={0.65}
      strokeOpacity={0.45}
    />
    <path
      d={`M${-rx * 0.35} ${-ry * 0.62} C${-rx * 0.65} ${-ry * 0.3} ${-rx * 0.65} ${ry * 0.3} ${-rx * 0.35} ${ry * 0.62}`}
      fill="none"
      stroke={C.nailTip}
      strokeWidth={0.9}
      strokeLinecap="round"
      opacity={0.5}
    />
  </g>
);

/** Reusable South Indian cutting chai glass prop (anchors neatly inside `chaiGrip`) */
export const CuttingChaiGlass: React.FC<{ x?: number; y?: number; steamPhase?: number }> = ({
  x = 22,
  y = 4,
  steamPhase = 0,
}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-16 -34 L16 -34 L12 32 L-12 32 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth={2} />
    <path d="M-14 -16 L14 -16 L11 29 L-11 29 Z" fill="#C87D3B" />
    <ellipse cx={0} cy={-16} rx={14} ry={3.2} fill="#E3A466" />
    <path d="M-9 -24 L-7 22" stroke="#FFFFFF" strokeWidth={3} opacity={0.55} strokeLinecap="round" />
    <path
      d={`M${-5 + Math.sin(steamPhase) * 2} -42 Q${-9 + Math.cos(steamPhase) * 2} -50 -4 -58`}
      fill="none"
      stroke="#94A3B8"
      strokeWidth={2}
      strokeLinecap="round"
      opacity={0.55}
    />
    <path
      d={`M${5 - Math.sin(steamPhase) * 2} -40 Q${9 - Math.cos(steamPhase) * 2} -48 4 -56`}
      fill="none"
      stroke="#94A3B8"
      strokeWidth={2}
      strokeLinecap="round"
      opacity={0.45}
    />
  </g>
);

const OpenHandOutline: React.FC<{ fill: string }> = ({ fill }) => (
  <path
    d="M-10 42 C-15 35 -21 28 -25 22 L-39 8 C-46 1 -38 -9 -30 -3 L-19 7 C-19 1 -18 -5 -17 -9 L-23 -36 C-25 -45 -14 -48 -11 -39 L-6 -10 L-5 -47 C-5 -57 6 -57 6 -47 L6 -10 L12 -43 C14 -52 24 -49 22 -40 L15 -7 L25 -28 C29 -36 38 -30 33 -22 L22 6 C20 20 17 32 10 42 Z"
    fill={fill}
  />
);

/**
 * Approved Karthik v12 Hand Sheet v5 Library.
 * - Full-length fingers (~48% hand length) matched 1:1 across Open Palm, Wave, and Dorsal Back.
 * - 3 true palmar flexion creases (thenar, proximal transverse, distal transverse) inside palms.
 * - Inward palm curls for Point, Thumbs Up, and Fist (zero misplaced back-side nails).
 * - Correct real-world chai glass wrap (fingers curl back left toward forearm, nails on tip edges).
 */
export const KarthikHand: React.FC<KarthikHandProps> = ({
  kind,
  fill = C.skinBase,
  line = C.skinLine,
  mirrorX = false,
  scale = 1,
  transform,
}) => {
  const inner = () => {
    switch (kind) {
      case "relaxed":
        return (
          <g>
            <path
              d="M-10 -18 C-12 -6 -16 4 -15 20 C-14 33 -9 44 -2 46 C4 48 11 43 13 31 C16 17 15 4 10 -18 Z"
              fill={fill}
            />
            <path
              d="M9 -4 C17 1 21 10 19 20 C18 27 13 30 9 27 C7 22 9 13 8 6 Z"
              fill={fill}
            />
            <path
              d="M9 9 C8 16 8 23 11 27"
              fill="none"
              stroke={line}
              strokeWidth={2}
              strokeLinecap="round"
              opacity={0.58}
            />
          </g>
        );

      case "openPalm":
        return (
          <g>
            <OpenHandOutline fill={fill} />
            <path d="M-15 8 C-5 12 0 22 -3 35" fill="none" stroke={line} strokeWidth={2} strokeLinecap="round" opacity={0.62} />
            <path d="M-15 8 C-6 4 6 5 16 11" fill="none" stroke={line} strokeWidth={1.75} strokeLinecap="round" opacity={0.54} />
            <path d="M-4 -1 C5 -5 14 -5 21 1" fill="none" stroke={line} strokeWidth={1.75} strokeLinecap="round" opacity={0.54} />
            <path d="M-9 39 Q0 41.5 9 39" fill="none" stroke={line} strokeWidth={1.4} strokeLinecap="round" opacity={0.4} />
            <path d="M-19 -22 L-13 -23 M-21 -32 L-15 -33 M-3.5 -27 L3.5 -27 M-3 -39 L3 -39 M10 -24 L16 -23 M12.5 -35 L18.5 -34 M22 -14 L27 -11 M25 -22 L30 -19" stroke={line} strokeWidth={1.3} strokeLinecap="round" opacity={0.42} />
            <path d="M-14 -9 L-8 -10 M-4 -10 L4 -10 M8 -9 L14 -8 M16 -3 L21 -1 M-32 7 L-26 1" stroke={line} strokeWidth={1.2} strokeLinecap="round" opacity={0.38} />
          </g>
        );

      case "wavePalm":
        return (
          <g>
            <path
              d="M-10 42 C-15 35 -21 28 -25 22 L-39 8 C-46 1 -38 -9 -30 -3 L-19 7 C-19 1 -18 -5 -17 -9 L-20 -38 C-21 -47 -10 -48 -9 -39 L-6 -10 L-5 -47 C-5 -57 6 -57 6 -47 L6 -10 L10 -44 C11 -53 21 -51 20 -42 L14 -7 L22 -30 C25 -38 35 -33 31 -25 L21 6 C19 20 16 32 10 42 Z"
              fill={fill}
            />
            <path d="M-15 8 C-5 12 0 22 -3 35" fill="none" stroke={line} strokeWidth={2} strokeLinecap="round" opacity={0.62} />
            <path d="M-15 8 C-6 4 6 5 16 11" fill="none" stroke={line} strokeWidth={1.75} strokeLinecap="round" opacity={0.54} />
            <path d="M-4 -1 C5 -5 14 -5 21 1" fill="none" stroke={line} strokeWidth={1.75} strokeLinecap="round" opacity={0.54} />
            <path d="M-9 39 Q0 41.5 9 39" fill="none" stroke={line} strokeWidth={1.4} strokeLinecap="round" opacity={0.4} />
            <path d="M-17 -23 L-11 -23 M-18 -34 L-12 -34 M-3.5 -27 L3.5 -27 M-3 -39 L3 -39 M9 -25 L15 -24 M11 -36 L17 -35 M19 -15 L25 -12 M22 -24 L28 -21" stroke={line} strokeWidth={1.3} strokeLinecap="round" opacity={0.42} />
            <path d="M-13 -9 L-8 -9 M-4 -10 L4 -10 M7 -9 L13 -8 M15 -3 L20 -1 M-32 7 L-26 1" stroke={line} strokeWidth={1.2} strokeLinecap="round" opacity={0.38} />
          </g>
        );

      case "dorsalBack":
        return (
          <g>
            <OpenHandOutline fill={fill} />
            <SubtleNail cx={-36.2} cy={2.0} rx={2.9} ry={4.0} rot={-42} />
            <SubtleNail cx={-17.8} cy={-37.2} rx={3.0} ry={4.2} rot={-14} />
            <SubtleNail cx={0.5} cy={-48.0} rx={3.2} ry={4.5} rot={0} />
            <SubtleNail cx={17.5} cy={-41.5} rx={2.9} ry={4.2} rot={12} />
            <SubtleNail cx={29.2} cy={-25.2} rx={2.5} ry={3.6} rot={28} />
            <path d="M-15 1 Q-12 -1 -9 1 M-3 -1 Q0 -3 3 -1 M9 1 Q12 -1 15 1 M17 5 Q19 4 21 6" fill="none" stroke={line} strokeWidth={1.4} strokeLinecap="round" opacity={0.42} />
            <path d="M-18 -20 L-12 -21 M-3 -25 L3 -25 M11 -22 L16 -21 M22 -12 L26 -10" stroke={line} strokeWidth={1.1} strokeLinecap="round" opacity={0.26} />
            <path d="M-6 -10 L-6 -4 M6 -10 L6 -4 M15 -7 L14 -1" stroke={line} strokeWidth={1.3} strokeLinecap="round" opacity={0.34} />
          </g>
        );

      case "point":
        return (
          <g>
            <path d="M-20 -10 C-6 -19 10 -21 24 -18 L58 -17 C66 -17 66 -6 58 -6 L25 -4 C29 4 26 19 16 25 C6 30 -10 29 -20 19 Z" fill={fill} />
            <path d="M0 -3 C12 -3 21 0 21 10 C21 19 14 23 3 23 C-4 23 -6 17 -6 10 Z" fill={C.skinShadow} opacity={0.34} />
            <path d="M2 -3 L19 -2 C25 -2 25 6 19 6 L2 6 Z M0 6 L19 6 C25 6 25 14 19 14 L0 14 Z M-3 14.5 L15 14.5 C21 14.5 21 22 15 22 L-3 22 Z" fill={fill} />
            <path d="M3 6 L18 6 M1 14.5 L16 14.5 M-2 22 L12 22" stroke={line} strokeWidth={1.6} strokeLinecap="round" opacity={0.58} />
            <path d="M-12 -11 C-2 -14 10 -9 14 1 C16 6 10 9 5 6 C-2 3 -7 -1 -12 -3 Z" fill={fill} />
            <path d="M-6 -1 C1 2 7 6 13 4" fill="none" stroke={line} strokeWidth={1.5} strokeLinecap="round" opacity={0.5} />
            <path d="M-12 6 C-10 14 -7 20 -2 23" fill="none" stroke={line} strokeWidth={1.5} strokeLinecap="round" opacity={0.45} />
            <path d="M33 -15 L33 -8 M45 -15 L45 -8" stroke={line} strokeWidth={1.2} strokeLinecap="round" opacity={0.34} />
          </g>
        );

      case "thumbsUp":
        return (
          <g>
            <path d="M-20 -10 C-11 -16 -5 -26 -3 -42 C-1 -52 11 -52 12 -40 C13 -28 11 -18 10 -12 C20 -12 29 -5 29 6 C29 18 22 29 10 30 C-2 31 -14 27 -20 18 Z" fill={fill} />
            <path d="M-6 -10 C2 -10 8 -5 8 10 C8 22 3 27 -6 26 C-11 25 -12 15 -11 6 Z" fill={C.skinShadow} opacity={0.28} />
            <path d="M2 -11 L21 -11 C27 -11 27 -1 21 -1 L2 -1 Z M3 -1 L22 -1 C28 -1 28 9 22 9 L3 9 Z M2 9 L21 9 C27 9 27 19 21 19 L2 19 Z M0 19 L17 19 C23 19 23 28 17 28 L0 28 Z" fill={fill} />
            <path d="M4 -1 L21 -1 M4 9 L21 9 M2 19 L19 19" stroke={line} strokeWidth={1.6} strokeLinecap="round" opacity={0.58} />
            <path d="M-6 20 C-2 10 -1 0 3 -10" fill="none" stroke={line} strokeWidth={1.8} strokeLinecap="round" opacity={0.52} />
            <path d="M-2 -27 L8 -26" stroke={line} strokeWidth={1.4} strokeLinecap="round" opacity={0.4} />
          </g>
        );

      case "fist":
        return (
          <g>
            <path d="M-20 -10 C-10 -20 12 -21 22 -14 C28 -9 29 8 24 20 C18 28 -4 29 -16 20 C-19 17 -20 13 -20 10 Z" fill={fill} />
            <path d="M2 -15 L20 -14 C26 -14 26 -5 20 -5 L2 -5 Z M3 -5 L22 -5 C28 -5 28 4 22 4 L3 4 Z M2 4 L21 4 C27 4 27 14 21 14 L2 14 Z M0 14 L18 14 C24 14 24 23 18 23 L0 23 Z" fill={fill} />
            <path d="M4 -5 L20 -5 M3 4 L21 4 M1 14 L19 14" stroke={line} strokeWidth={1.6} strokeLinecap="round" opacity={0.58} />
            <path d="M-10 17 C-4 10 -1 0 -2 -10" fill="none" stroke={line} strokeWidth={1.5} strokeLinecap="round" opacity={0.4} />
            <path d="M-12 -10 C-1 -16 11 -13 15 -4 C17 2 12 7 6 4 C-1 1 -8 -2 -12 -1 Z" fill={fill} />
            <path d="M-10 -1 C-2 -1 6 4 14 3" fill="none" stroke={line} strokeWidth={1.8} strokeLinecap="round" opacity={0.58} />
          </g>
        );

      case "chaiGripLeft":
        return (
          <g>
            {/* Left-hand palm-side view (fingers wrap back left toward forearm, thumb on near side) */}
            <path d="M-20 -7 C-10 -15 10 -17 28 -14 L34 -12 L34 21 L24 22 C8 22 -6 19 -17 13 Z" fill={fill} />
            <CuttingChaiGlass x={22} y={4} />
            <path d="M36 -13 L15 -13 C9 -13 9 -4 15 -4 L36 -4 Z M36 -4 L13 -4 C7 -4 7 5 13 5 L36 5 Z M35 5 L14 5 C8 5 8 14 14 14 L35 14 Z M33 14 L18 14 C12 14 12 22 18 22 L33 22 Z" fill={fill} />
            <path d="M14 -4 L34 -4 M13 5 L34 5 M15 14 L32 14" stroke={line} strokeWidth={1.5} strokeLinecap="round" opacity={0.56} />
            <SubtleNail cx={13.8} cy={-8.5} rx={2.2} ry={2.5} rot={-90} />
            <SubtleNail cx={12.2} cy={0.5} rx={2.2} ry={2.5} rot={-90} />
            <SubtleNail cx={13.2} cy={9.5} rx={2.1} ry={2.4} rot={-90} />
            <SubtleNail cx={17.0} cy={18.0} rx={1.9} ry={2.2} rot={-90} />
            <path d="M-16 -6 C-8 -16 4 -18 10 -12 C14 -8 10 -2 4 -1 C-3 0 -10 1 -16 4 Z" fill={fill} />
            <path d="M-8 -2 C-2 -3 4 -3 8 -6" fill="none" stroke={line} strokeWidth={1.4} strokeLinecap="round" opacity={0.45} />
          </g>
        );

      case "chaiGrip":
      default:
        return (
          <g>
            {/* True RIGHT-hand dorsal chai grip (back of palm faces camera, thumb tucked behind glass, 4 fingers wrap right!) */}
            <path d="M-8 -16 C0 -24 10 -24 14 -16 L14 -8 L-8 -8 Z" fill={C.skinShadow} />
            <CuttingChaiGlass x={22} y={4} />
            <path d="M-20 -7 C-10 -14 2 -15 11 -13 L11 22 C2 23 -10 18 -20 13 Z" fill={fill} />
            <path d="M6 -9 Q8 -10 10 -9 M6 0 Q8 -1 10 0 M6 9 Q8 8 10 9 M6 18 Q8 17 10 18" fill="none" stroke={line} strokeWidth={1.3} strokeLinecap="round" opacity={0.42} />
            <path d="M9 -13 L30 -13 C36 -13 38 -4 31 -4 L9 -4 Z M9 -4 L31 -4 C37 -4 38 5 31 5 L9 5 Z M9 5 L30 5 C36 5 37 14 30 14 L9 14 Z M9 14 L26 14 C32 14 33 22 26 22 L9 22 Z" fill={fill} />
            <path d="M11 -4 L32 -4 M11 5 L31 5 M11 14 L29 14" stroke={line} strokeWidth={1.45} strokeLinecap="round" opacity={0.54} />
            <RightEdgeNail cx={32.5} cy={-8.5} rx={2.3} ry={2.6} />
            <RightEdgeNail cx={33.2} cy={0.5} rx={2.3} ry={2.6} />
            <RightEdgeNail cx={32.2} cy={9.5} rx={2.2} ry={2.4} />
            <RightEdgeNail cx={28.5} cy={18.0} rx={2.0} ry={2.2} />
          </g>
        );
    }
  };

  const tfParts: string[] = [];
  if (transform) tfParts.push(transform);
  if (mirrorX || scale !== 1) {
    tfParts.push(`scale(${mirrorX ? -scale : scale} ${scale})`);
  }
  return <g transform={tfParts.join(" ") || undefined}>{inner()}</g>;
};
