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
  /** Optional prefix referencing KarthikTextureDefs for skin grain/warmth */
  texturePrefix?: string;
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
      strokeOpacity={0.5}
    />
    <path
      d={`M${-rx * 0.65} ${-ry * 0.32} C${-rx * 0.45} ${-ry * 0.78} ${rx * 0.45} ${-ry * 0.78} ${rx * 0.65} ${-ry * 0.32}`}
      fill="none"
      stroke={C.nailTip}
      strokeWidth={1.0}
      strokeLinecap="round"
      opacity={0.58}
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
      strokeOpacity={0.5}
    />
    <path
      d={`M${-rx * 0.35} ${-ry * 0.62} C${-rx * 0.65} ${-ry * 0.3} ${-rx * 0.65} ${ry * 0.3} ${-rx * 0.35} ${ry * 0.62}`}
      fill="none"
      stroke={C.nailTip}
      strokeWidth={0.9}
      strokeLinecap="round"
      opacity={0.55}
    />
  </g>
);

/** Reusable South Indian cutting chai glass prop (anchors neatly inside `chaiGrip`) */
export const CuttingChaiGlass: React.FC<{ x?: number; y?: number; steamPhase?: number }> = ({
  x = 24,
  y = 4,
  steamPhase = 0,
}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-16 -36 L16 -36 L12 34 L-12 34 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth={1.8} />
    <path d="M-14 -16 L14 -16 L11 31 L-11 31 Z" fill="#C87D3B" />
    <ellipse cx={0} cy={-16} rx={14} ry={3.2} fill="#E3A466" />
    <path d="M-9 -24 L-7 23" stroke="#FFFFFF" strokeWidth={3} opacity={0.6} strokeLinecap="round" />
    <path
      d={`M${-5 + Math.sin(steamPhase) * 2} -44 Q${-9 + Math.cos(steamPhase) * 2} -52 -4 -60`}
      fill="none"
      stroke="#94A3B8"
      strokeWidth={2}
      strokeLinecap="round"
      opacity={0.55}
    />
    <path
      d={`M${5 - Math.sin(steamPhase) * 2} -42 Q${9 - Math.cos(steamPhase) * 2} -50 4 -58`}
      fill="none"
      stroke="#94A3B8"
      strokeWidth={2}
      strokeLinecap="round"
      opacity={0.45}
    />
  </g>
);

// Open-wrist paths (no closing bottom/left stroke across the wrist seam!)
const OPEN_HAND_OPEN =
  "M-10 42 C-15 35 -21 28 -25 22 L-39 8 C-46 1 -38 -9 -30 -3 L-19 7 C-19 1 -18 -5 -17 -9 L-23 -36 C-25 -45 -14 -48 -11 -39 L-6 -10 L-5 -47 C-5 -57 6 -57 6 -47 L6 -10 L12 -43 C14 -52 24 -49 22 -40 L15 -7 L25 -28 C29 -36 38 -30 33 -22 L22 6 C20 20 17 32 10 42";
const WAVE_HAND_OPEN =
  "M-10 42 C-15 35 -21 28 -25 22 L-39 8 C-46 1 -38 -9 -30 -3 L-19 7 C-19 1 -18 -5 -17 -9 L-20 -38 C-21 -47 -10 -48 -9 -39 L-6 -10 L-5 -47 C-5 -57 6 -57 6 -47 L6 -10 L10 -44 C11 -53 21 -51 20 -42 L14 -7 L22 -30 C25 -38 35 -33 31 -25 L21 6 C19 20 16 32 10 42";

/**
 * Approved Karthik v24 Hand Library:
 * - Sturdy 20 px open seamless wrists across ALL poses (zero wrist bar line!)
 * - Arched 3-joint 5-digit `relaxed` hand with index overlapping half of middle
 * - Shorter natural thumb & fuller adult fist on `thumbsUp`
 * - Flush wrist alignment on `point` & `thumbsUp` (zero vertical notch!)
 * - Continuous seamless back-of-palm wrapping into 4 fingers on `chaiGrip` (no straight vertical wall!)
 */
export const KarthikHand: React.FC<KarthikHandProps> = ({
  kind,
  fill = C.skinBase,
  line = C.skinInk,
  mirrorX = false,
  scale = 1,
  texturePrefix,
  transform,
}) => {
  const grain = texturePrefix ? `url(#${texturePrefix}SkinGrain)` : undefined;

  const inner = () => {
    switch (kind) {
      case "relaxed": {
        const sil =
          "M-9.8 0 C-11.2 8.2 -12.2 17.2 -12.0 26.8 C-11.3 32.8 -9.6 38.0 -7.6 42.4 C-5.6 47.4 -3.8 51.6 -2.2 55.2 C-0.5 58.6 1.2 62.2 3.3 63.4 C5.6 64.0 6.8 61.8 6.0 57.6 C5.0 54.0 3.9 50.8 3.0 48.0 C2.2 44.8 1.6 41.6 1.5 38.4 C1.4 35.2 1.2 32.4 1.2 30.4 L2.2 31.6 C3.0 35.0 5.0 37.4 7.2 37.2 C9.4 36.6 10.8 33.4 10.8 28.0 C10.8 21.4 10.4 14.6 10.1 8.2 L9.8 0 Z";
        const mid =
          "M-2.8 31.8 C-2.4 37.2 -1.6 41.4 -0.6 44.8 C0.6 49.2 2.0 53.4 3.2 57.0 C4.4 61.0 5.4 65.6 7.4 67.8 C9.4 69.2 11.0 67.0 10.5 62.4 C10.0 58.2 8.8 54.4 7.8 51.0 C6.6 46.8 5.4 42.6 4.8 38.8 C4.4 35.4 4.2 32.6 3.9 30.6 Z";
        const ring =
          "M3.1 31.2 C3.4 36.0 4.2 40.4 5.2 43.8 C6.2 47.8 7.4 51.6 8.4 55.0 C9.4 58.2 10.4 61.4 11.8 62.4 C13.2 62.8 14.4 60.6 13.9 56.4 C13.4 52.6 12.2 49.2 11.2 46.0 C10.2 42.4 9.2 39.0 8.8 35.4 C8.2 33.0 7.8 31.0 7.6 29.8 Z";
        const pnk =
          "M7.4 30.4 C7.8 34.6 8.6 38.4 9.3 41.4 C10.0 44.6 11.0 47.8 11.8 50.4 C12.4 52.8 13.2 54.2 14.4 54.2 C15.6 54.0 16.4 51.8 15.6 48.2 C14.9 44.8 13.6 41.6 12.6 38.8 C11.9 35.8 11.2 32.6 10.2 29.4 Z";
        return (
          <g transform="translate(0 -16)">
            <path d="M-9.2 14 L10.2 14 L10.8 36 L-8.0 36 Z" fill="#9F5D36" />
            <path d={pnk} fill="#90512E" stroke={line} strokeWidth={0.98} strokeLinejoin="round" />
            <path d={ring} fill="#9F5D36" stroke={line} strokeWidth={1.04} strokeLinejoin="round" />
            <path d={mid} fill="#AF6940" stroke={line} strokeWidth={1.12} strokeLinejoin="round" />
            <path d={sil} fill={fill} />
            {grain && <path d={sil} fill={grain} />}
            <path
              d="M-9.8 0 C-11.2 8.2 -12.2 17.2 -12.0 26.8 C-11.3 32.8 -9.6 38.0 -7.6 42.4 C-5.6 47.4 -3.8 51.6 -2.2 55.2 C-0.5 58.6 1.2 62.2 3.3 63.4 C5.6 64.0 6.8 61.8 6.0 57.6 C5.0 54.0 3.9 50.8 3.0 48.0 C2.2 44.8 1.6 41.6 1.5 38.4 C1.4 35.2 1.2 32.4 1.2 30.4"
              fill="none"
              stroke={line}
              strokeWidth={1.22}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9.8 0 L10.1 8.2 C10.4 14.6 10.8 21.4 10.8 28.0 C10.8 33.4 9.4 36.6 7.2 37.2 C5.0 37.4 3.0 35.0 2.2 31.6 C1.2 28.2 0.8 24.2 0.2 21.0"
              fill="none"
              stroke={line}
              strokeWidth={1.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M-9.6 27.0 Q-7.0 26.0 -4.6 27.0 M-6.6 42.2 Q-3.0 41.2 0.5 42.2 M-2.6 54.0 Q0.6 53.0 3.4 53.8 M3.2 26.2 Q6.0 25.2 8.8 26.2"
              fill="none"
              stroke={line}
              strokeWidth={0.78}
              strokeLinecap="round"
              opacity={0.44}
            />
          </g>
        );
      }

      case "openPalm":
        return (
          <g>
            <path d={`${OPEN_HAND_OPEN} Z`} fill={fill} />
            {grain && <path d={`${OPEN_HAND_OPEN} Z`} fill={grain} />}
            <path
              d={OPEN_HAND_OPEN}
              fill="none"
              stroke={line}
              strokeWidth={1.55}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path d="M-15 8 C-5 12 0 22 -3 35" fill="none" stroke={line} strokeWidth={1.9} strokeLinecap="round" opacity={0.62} />
            <path d="M-15 8 C-6 4 6 5 16 11" fill="none" stroke={line} strokeWidth={1.65} strokeLinecap="round" opacity={0.54} />
            <path d="M-4 -1 C5 -5 14 -5 21 1" fill="none" stroke={line} strokeWidth={1.65} strokeLinecap="round" opacity={0.54} />
            <path d="M-9 39 Q0 41.5 9 39" fill="none" stroke={line} strokeWidth={1.3} strokeLinecap="round" opacity={0.4} />
            <path d="M-19 -22 L-13 -23 M-21 -32 L-15 -33 M-3.5 -27 L3.5 -27 M-3 -39 L3 -39 M10 -24 L16 -23 M12.5 -35 L18.5 -34 M22 -14 L27 -11 M25 -22 L30 -19" stroke={line} strokeWidth={1.25} strokeLinecap="round" opacity={0.42} />
            <path d="M-14 -9 L-8 -10 M-4 -10 L4 -10 M8 -9 L14 -8 M16 -3 L21 -1 M-32 7 L-26 1" stroke={line} strokeWidth={1.15} strokeLinecap="round" opacity={0.38} />
            {/* Centered subtle finger sheen lines */}
            <path d="M-17 -5 C-17 -14 -16 -24 -15 -33 M0.5 -10 L0.5 -43" stroke={C.skinHighlight} strokeWidth={1.15} strokeLinecap="round" opacity={0.28} />
          </g>
        );

      case "wavePalm":
        return (
          <g>
            <path d={`${WAVE_HAND_OPEN} Z`} fill={fill} />
            {grain && <path d={`${WAVE_HAND_OPEN} Z`} fill={grain} />}
            <path
              d={WAVE_HAND_OPEN}
              fill="none"
              stroke={line}
              strokeWidth={1.55}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path d="M-15 8 C-5 12 0 22 -3 35" fill="none" stroke={line} strokeWidth={1.9} strokeLinecap="round" opacity={0.62} />
            <path d="M-15 8 C-6 4 6 5 16 11" fill="none" stroke={line} strokeWidth={1.65} strokeLinecap="round" opacity={0.54} />
            <path d="M-4 -1 C5 -5 14 -5 21 1" fill="none" stroke={line} strokeWidth={1.65} strokeLinecap="round" opacity={0.54} />
            <path d="M-9 39 Q0 41.5 9 39" fill="none" stroke={line} strokeWidth={1.3} strokeLinecap="round" opacity={0.4} />
            <path d="M-17 -23 L-11 -23 M-18 -34 L-12 -34 M-3.5 -27 L3.5 -27 M-3 -39 L3 -39 M9 -25 L15 -24 M11 -36 L17 -35 M19 -15 L25 -12 M22 -24 L28 -21" stroke={line} strokeWidth={1.25} strokeLinecap="round" opacity={0.42} />
            <path d="M-13 -9 L-8 -9 M-4 -10 L4 -10 M7 -9 L13 -8 M15 -3 L20 -1 M-32 7 L-26 1" stroke={line} strokeWidth={1.15} strokeLinecap="round" opacity={0.38} />
            <path d="M-15 -5 C-15 -14 -14 -24 -13 -34 M0.5 -10 L0.5 -43" stroke={C.skinHighlight} strokeWidth={1.15} strokeLinecap="round" opacity={0.28} />
          </g>
        );

      case "dorsalBack":
        return (
          <g>
            <path d={`${OPEN_HAND_OPEN} Z`} fill={fill} />
            {grain && <path d={`${OPEN_HAND_OPEN} Z`} fill={grain} />}
            <path
              d={OPEN_HAND_OPEN}
              fill="none"
              stroke={line}
              strokeWidth={1.55}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <SubtleNail cx={-36.2} cy={2.0} rx={2.9} ry={4.0} rot={-42} />
            <SubtleNail cx={-17.8} cy={-37.2} rx={3.0} ry={4.2} rot={-14} />
            <SubtleNail cx={0.5} cy={-48.0} rx={3.2} ry={4.5} rot={0} />
            <SubtleNail cx={17.5} cy={-41.5} rx={2.9} ry={4.2} rot={12} />
            <SubtleNail cx={29.2} cy={-25.2} rx={2.5} ry={3.6} rot={28} />
            <path d="M-15 1 Q-12 -1 -9 1 M-3 -1 Q0 -3 3 -1 M9 1 Q12 -1 15 1 M17 5 Q19 4 21 6" fill="none" stroke={line} strokeWidth={1.4} strokeLinecap="round" opacity={0.48} />
            <path d="M-18 -20 L-12 -21 M-3 -25 L3 -25 M11 -22 L16 -21 M22 -12 L26 -10" stroke={line} strokeWidth={1.1} strokeLinecap="round" opacity={0.32} />
            <path d="M-6 -10 L-6 -4 M6 -10 L6 -4 M15 -7 L14 -1" stroke={line} strokeWidth={1.3} strokeLinecap="round" opacity={0.34} />
          </g>
        );

      case "point": {
        // Flush wrist entry at y = ±10.65 (no vertical notch!) + open-inner curled finger rolls
        const openD =
          "M-12 -10.65 C0 -14.5 12 -16.5 24 -15 L55 -14.5 C63 -14.5 63 -3.5 55 -3.5 L26 -2 C29 6 25 18 15 21 C5 24 -4 16 -12 10.65";
        return (
          <g>
            <path d={`${openD} Z`} fill={fill} />
            {grain && <path d={`${openD} Z`} fill={grain} />}
            <path d={openD} fill="none" stroke={line} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 -1.5 L19 -0.5 C25 -0.5 25 6.8 19 6.8 L5 6.8" fill={C.skinShadow} fillOpacity={0.22} stroke={line} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3 6.8 L19 6.8 C25 6.8 25 13.8 19 13.8 L3 13.8" fill={C.skinShadow} fillOpacity={0.26} stroke={line} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M1 13.8 L15 13.8 C20 13.8 20 19.8 15 19.8 L2 19.8" fill={C.skinShadow} fillOpacity={0.3} stroke={line} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M-8 -8.8 C0 -11.5 10 -7 14 1.5 C16 6 10 8.5 5 5.8 C-1 2.8 -5 -1 -8 -3" fill={fill} stroke={line} strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M31 -12.5 L31 -5.8 M43 -12.5 L43 -5.8" stroke={line} strokeWidth={1.05} strokeLinecap="round" opacity={0.38} />
          </g>
        );
      }

      case "thumbsUp": {
        // v24 fix: shorter natural adult thumb + fuller bigger fist + flush ±10.65 wrist join!
        const openD =
          "M-12 -10.65 C-4 -14.5 0 -22 2 -31 C3.5 -37 13.5 -37 14.5 -29 C15.2 -21 13.5 -16 12.5 -14 C23 -14 34 -7 34 6 C34 21 25 32 12 32 C1 32 -5 20 -12 10.65";
        return (
          <g>
            <path d={`${openD} Z`} fill={fill} />
            {grain && <path d={`${openD} Z`} fill={grain} />}
            <path d={openD} fill="none" stroke={line} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M6 -12.5 L25 -12.5 C32 -12.5 32 -2 25 -2 L6 -2" fill={C.skinShadow} fillOpacity={0.2} stroke={line} strokeWidth={1.28} strokeLinecap="round" />
            <path d="M6 -2 L26 -2 C33 -2 33 9 26 9 L6 9" fill={C.skinShadow} fillOpacity={0.22} stroke={line} strokeWidth={1.28} strokeLinecap="round" />
            <path d="M5 9 L25 9 C32 9 32 20 25 20 L5 20" fill={C.skinShadow} fillOpacity={0.25} stroke={line} strokeWidth={1.28} strokeLinecap="round" />
            <path d="M3 20 L21 20 C27 20 27 30 20 30 L4 30" fill={C.skinShadow} fillOpacity={0.28} stroke={line} strokeWidth={1.28} strokeLinecap="round" />
            <path d="M-4 20 C0 9 1 -2 4 -12" fill="none" stroke={line} strokeWidth={1.3} strokeLinecap="round" opacity={0.44} />
            <path d="M4 -24 L12 -23" stroke={line} strokeWidth={1.1} strokeLinecap="round" opacity={0.38} />
          </g>
        );
      }

      case "fist": {
        const openD =
          "M-14 -10.5 C-4 -19 14 -20 24 -13 C30 -8 31 9 26 21 C20 29 -2 30 -14 10.5";
        return (
          <g>
            <path d={`${openD} Z`} fill={fill} />
            {grain && <path d={`${openD} Z`} fill={grain} />}
            <path d={openD} fill="none" stroke={line} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 -14 L22 -13 C28 -13 28 -4 22 -4 L5 -4" fill={C.skinShadow} fillOpacity={0.2} stroke={line} strokeWidth={1.25} strokeLinecap="round" />
            <path d="M6 -4 L24 -4 C30 -4 30 5 24 5 L6 5" fill={C.skinShadow} fillOpacity={0.22} stroke={line} strokeWidth={1.25} strokeLinecap="round" />
            <path d="M5 5 L23 5 C29 5 29 14.5 23 14.5 L5 14.5" fill={C.skinShadow} fillOpacity={0.25} stroke={line} strokeWidth={1.25} strokeLinecap="round" />
            <path d="M3 14.5 L20 14.5 C26 14.5 26 23.5 20 23.5 L3 23.5" fill={C.skinShadow} fillOpacity={0.28} stroke={line} strokeWidth={1.25} strokeLinecap="round" />
            <path d="M-8 -9.5 C1 -15 12 -12 16 -3 C18 3 13 7 7 4 C0 1 -6 -2 -9 -1" fill={fill} stroke={line} strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M-7 -1 C1 -1 8 4 15 3" fill="none" stroke={line} strokeWidth={1.4} strokeLinecap="round" opacity={0.5} />
          </g>
        );
      }

      case "chaiGripLeft":
        return (
          <g>
            {/* Left-hand palm-side view (fingers wrap back left toward forearm, thumb on near side) */}
            <path d="M-20 -7 C-10 -15 10 -17 28 -14 L34 -12 L34 21 L24 22 C8 22 -6 19 -17 13" fill={fill} />
            <CuttingChaiGlass x={22} y={4} />
            <path d="M36 -13 L15 -13 C9 -13 9 -4 15 -4 L36 -4 Z M36 -4 L13 -4 C7 -4 7 5 13 5 L36 5 Z M35 5 L14 5 C8 5 8 14 14 14 L35 14 Z M33 14 L18 14 C12 14 12 22 18 22 L33 22 Z" fill={fill} stroke={line} strokeWidth={1.15} strokeLinejoin="round" />
            <SubtleNail cx={13.8} cy={-8.5} rx={2.2} ry={2.5} rot={-90} />
            <SubtleNail cx={12.2} cy={0.5} rx={2.2} ry={2.5} rot={-90} />
            <SubtleNail cx={13.2} cy={9.5} rx={2.1} ry={2.4} rot={-90} />
            <SubtleNail cx={17.0} cy={18.0} rx={1.9} ry={2.2} rot={-90} />
            <path d="M-16 -6 C-8 -16 4 -18 10 -12 C14 -8 10 -2 4 -1 C-3 0 -10 1 -16 4" fill={fill} stroke={line} strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M-8 -2 C-2 -3 4 -3 8 -6" fill="none" stroke={line} strokeWidth={1.3} strokeLinecap="round" opacity={0.45} />
          </g>
        );

      case "chaiGrip":
      default: {
        // v24 fix: ONE continuous back-of-palm flowing directly into the 4 wrapping fingers (NO vertical palm wall!)
        const wrapD =
          "M-14 -10.2 C-4 -15 8 -14 33 -13 C39 -13 40 -4 33 -4 C40 -4 40 5 33 5 C39 5 39 14 32 14 C37 14 36 22 29 22 C12 22 0 21 -14 10.2";
        return (
          <g>
            <path d="M-4 -16 C4 -25 14 -24 18 -15 L18 -7 L-4 -7 Z" fill={C.skinShadow} stroke={line} strokeWidth={1.4} strokeLinejoin="round" />
            <CuttingChaiGlass x={24} y={4} />
            <path d={`${wrapD} Z`} fill={fill} />
            {grain && <path d={`${wrapD} Z`} fill={grain} />}
            <path d="M12 -4 L33 -4 M11 5 L33 5 M12 14 L32 14" stroke={line} strokeWidth={1.25} strokeLinecap="round" opacity={0.56} />
            <path d="M8 -9 Q10 -10 11 -8 M7 0 Q9 -1 10 1 M8 9 Q10 8 11 10 M9 18 Q10 17 11 19" fill="none" stroke={C.skinShadowDeep} strokeWidth={1.1} strokeLinecap="round" opacity={0.34} />
            <path d={wrapD} fill="none" stroke={line} strokeWidth={1.45} strokeLinejoin="round" strokeLinecap="round" />
            <RightEdgeNail cx={34.2} cy={-8.5} rx={2.2} ry={2.5} />
            <RightEdgeNail cx={34.8} cy={0.5} rx={2.2} ry={2.5} />
            <RightEdgeNail cx={33.8} cy={9.5} rx={2.1} ry={2.3} />
            <RightEdgeNail cx={30.4} cy={18.0} rx={1.9} ry={2.1} />
          </g>
        );
      }
    }
  };

  const tfParts: string[] = [];
  if (transform) tfParts.push(transform);
  if (mirrorX || scale !== 1) {
    tfParts.push(`scale(${mirrorX ? -scale : scale} ${scale})`);
  }
  return <g transform={tfParts.join(" ") || undefined}>{inner()}</g>;
};
