import React from "react";
import { KARTHIK_COLORS as C } from "./palette";

/** Deterministic PRNG so SVG grain/weave/twill NEVER flickers frame-to-frame in Remotion. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface GrainElement {
  x: string;
  y: string;
  sz: string;
  fill: string;
  op: string;
}

function buildMatteGrainData(tileSize: number, count: number, seed: number): GrainElement[] {
  const rng = mulberry32(seed);
  const out: GrainElement[] = [];
  for (let i = 0; i < count; i++) {
    const x = (rng() * tileSize).toFixed(2);
    const y = (rng() * tileSize).toFixed(2);
    const sz = (0.32 + rng() * 0.36).toFixed(2);
    const isLight = rng() > 0.5;
    out.push({
      x,
      y,
      sz,
      fill: isLight ? "#FFF3E6" : "#3A1E10",
      op: ((isLight ? 0.036 : 0.032) * 1.45 + rng() * 0.022).toFixed(3),
    });
  }
  return out;
}

interface WeaveElement {
  x1: string;
  y1: string;
  x2: string;
  y2: string;
  stroke: string;
  op: string;
}

function buildCottonWeaveData(seed: number): WeaveElement[] {
  const rng = mulberry32(seed);
  const out: WeaveElement[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const even = (r + c) % 2 === 0;
      const op = ((even ? 0.045 : 0.035) * 1.35 + rng() * 0.025).toFixed(3);
      out.push(
        even
          ? {
              x1: (c * 2).toFixed(1),
              y1: (r * 2 + 0.6).toFixed(1),
              x2: (c * 2 + 1.5).toFixed(1),
              y2: (r * 2 + 0.6).toFixed(1),
              stroke: "#7A4C08",
              op,
            }
          : {
              x1: (c * 2 + 0.6).toFixed(1),
              y1: (r * 2).toFixed(1),
              x2: (c * 2 + 0.6).toFixed(1),
              y2: (r * 2 + 1.5).toFixed(1),
              stroke: "#FFF6D6",
              op,
            },
      );
    }
  }
  return out;
}

interface TwillLine {
  x1: string;
  x2: string;
  stroke: string;
  sw: string;
  op: string;
}

interface TwillDot {
  x: string;
  y: string;
  fill: string;
}

function buildTwillWeaveData(seed: number): { lines: TwillLine[]; dots: TwillDot[] } {
  const rng = mulberry32(seed);
  const tile = 16;
  const lines: TwillLine[] = [];
  const dots: TwillDot[] = [];
  for (let i = -tile; i < tile * 2; i += 3.2) {
    lines.push({
      x1: i.toFixed(1),
      x2: (i + tile).toFixed(1),
      stroke: "#6E92C4",
      sw: "0.55",
      op: (0.068 + rng() * 0.035).toFixed(3),
    });
    lines.push({
      x1: (i + 1.6).toFixed(1),
      x2: (i + 1.6 + tile).toFixed(1),
      stroke: "#0A1220",
      sw: "0.6",
      op: (0.11 + rng() * 0.04).toFixed(3),
    });
  }
  for (let k = 0; k < 42; k++) {
    dots.push({
      x: (rng() * tile).toFixed(1),
      y: (rng() * tile).toFixed(1),
      fill: rng() > 0.5 ? "#7EA1D1" : "#0B1322",
    });
  }
  return { lines, dots };
}

// Precompute once at module load for instant, zero-allocation deterministic rendering!
const SKIN_GRAIN_DATA = buildMatteGrainData(56, 1500, 1337);
const COTTON_WEAVE_DATA = buildCottonWeaveData(4242);
const TWILL_WEAVE_DATA = buildTwillWeaveData(7777);

/** Shared v24 SVG pattern & gradient defs (scoped per view prefix; returns null when `flat={true}`). */
export const KarthikTextureDefs: React.FC<{ prefix: string; flat: boolean }> = ({
  prefix,
  flat,
}) => {
  if (flat) return null;
  return (
    <>
      <pattern id={`${prefix}SkinGrain`} width="56" height="56" patternUnits="userSpaceOnUse">
        {SKIN_GRAIN_DATA.map((el, i) => (
          <rect key={i} x={el.x} y={el.y} width={el.sz} height={el.sz} fill={el.fill} opacity={el.op} />
        ))}
      </pattern>

      <pattern id={`${prefix}CottonWeave`} width="16" height="16" patternUnits="userSpaceOnUse">
        {COTTON_WEAVE_DATA.map((el, i) => (
          <line
            key={i}
            x1={el.x1}
            y1={el.y1}
            x2={el.x2}
            y2={el.y2}
            stroke={el.stroke}
            strokeWidth="0.55"
            opacity={el.op}
          />
        ))}
      </pattern>

      <pattern id={`${prefix}TwillWeave`} width="16" height="16" patternUnits="userSpaceOnUse">
        {TWILL_WEAVE_DATA.lines.map((l, i) => (
          <line
            key={i}
            x1={l.x1}
            y1="0"
            x2={l.x2}
            y2="16"
            stroke={l.stroke}
            strokeWidth={l.sw}
            opacity={l.op}
          />
        ))}
        {TWILL_WEAVE_DATA.dots.map((d, i) => (
          <rect key={`d${i}`} x={d.x} y={d.y} width="0.55" height="0.55" fill={d.fill} opacity="0.09" />
        ))}
      </pattern>

      {/* Head / Face 3D depth gradients */}
      <radialGradient id={`${prefix}IrisGrad`} cx="45%" cy="55%" r="55%">
        <stop offset="0%" stopColor="#6B3A1E" />
        <stop offset="55%" stopColor="#3E2011" />
        <stop offset="100%" stopColor="#1E0E08" />
      </radialGradient>
      <radialGradient id={`${prefix}CheekBlush`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={C.sss} stopOpacity="0.28" />
        <stop offset="60%" stopColor={C.sss} stopOpacity="0.09" />
        <stop offset="100%" stopColor={C.sss} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${prefix}Socket`} cx="50%" cy="46%" r="52%">
        <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.34" />
        <stop offset="62%" stopColor={C.skinShadow} stopOpacity="0.16" />
        <stop offset="100%" stopColor={C.skinShadow} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${prefix}KeyGlow`} cx="45%" cy="40%" r="55%">
        <stop offset="0%" stopColor={C.skinHighlightPeak} stopOpacity="0.46" />
        <stop offset="48%" stopColor={C.skinHighlight} stopOpacity="0.22" />
        <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${prefix}CheekHollow`} x1="0%" y1="0%" x2="100%" y2="40%">
        <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.36" />
        <stop offset="55%" stopColor={C.skinShadow} stopOpacity="0.2" />
        <stop offset="100%" stopColor={C.skinShadow} stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${prefix}JawGrad`} x1="0%" y1="0%" x2="100%" y2="10%">
        <stop offset="0%" stopColor={C.skinShadow} stopOpacity="0" />
        <stop offset="36%" stopColor={C.skinShadow} stopOpacity="0.54" />
        <stop offset="100%" stopColor={C.skinShadowDeep} stopOpacity="0.72" />
      </linearGradient>
      <linearGradient id={`${prefix}BangsGrad`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.68" />
        <stop offset="52%" stopColor={C.skinShadow} stopOpacity="0.38" />
        <stop offset="100%" stopColor={C.skinShadow} stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${prefix}NeckShadow`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.72" />
        <stop offset="48%" stopColor={C.skinShadow} stopOpacity="0.34" />
        <stop offset="100%" stopColor={C.skinShadow} stopOpacity="0" />
      </linearGradient>

      {/* Body cylinder gradients */}
      <linearGradient id={`${prefix}ArmL`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={C.skinHighlight} stopOpacity="0.46" />
        <stop offset="28%" stopColor={C.skinBase} stopOpacity="0" />
        <stop offset="70%" stopColor={C.skinShadow} stopOpacity="0.38" />
        <stop offset="100%" stopColor={C.skinShadowDeep} stopOpacity="0.56" />
      </linearGradient>
      <linearGradient id={`${prefix}ArmR`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={C.skinShadow} stopOpacity="0.16" />
        <stop offset="34%" stopColor={C.skinBase} stopOpacity="0" />
        <stop offset="68%" stopColor={C.skinShadow} stopOpacity="0.48" />
        <stop offset="92%" stopColor={C.skinShadowDeep} stopOpacity="0.62" />
        <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0.16" />
      </linearGradient>
      <linearGradient id={`${prefix}SleeveSh`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.7" />
        <stop offset="55%" stopColor={C.skinShadow} stopOpacity="0.28" />
        <stop offset="100%" stopColor={C.skinShadow} stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${prefix}KnuckleWarm`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={C.sss} stopOpacity="0.24" />
        <stop offset="100%" stopColor={C.sss} stopOpacity="0" />
      </radialGradient>

      {/* Shirt cylindrical wrap */}
      <linearGradient id={`${prefix}ShirtWrap`} x1="0%" y1="0%" x2="100%" y2="10%">
        <stop offset="0%" stopColor={C.shirtShadow} stopOpacity="0.3" />
        <stop offset="18%" stopColor={C.shirtHighlight} stopOpacity="0.36" />
        <stop offset="48%" stopColor={C.shirtBase} stopOpacity="0" />
        <stop offset="78%" stopColor={C.shirtShadow} stopOpacity="0.58" />
        <stop offset="96%" stopColor={C.shirtShadowDeep} stopOpacity="0.66" />
        <stop offset="100%" stopColor={C.shirtHighlight} stopOpacity="0.18" />
      </linearGradient>
      <linearGradient id={`${prefix}ShirtBottomSh`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={C.shirtShadow} stopOpacity="0" />
        <stop offset="68%" stopColor={C.shirtShadow} stopOpacity="0.38" />
        <stop offset="100%" stopColor={C.shirtShadowDeep} stopOpacity="0.55" />
      </linearGradient>
      <radialGradient id={`${prefix}ShoulderLit`} cx="35%" cy="30%" r="65%">
        <stop offset="0%" stopColor={C.shirtHighlight} stopOpacity="0.58" />
        <stop offset="60%" stopColor={C.shirtHighlight} stopOpacity="0.16" />
        <stop offset="100%" stopColor={C.shirtHighlight} stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${prefix}SleeveWrapL`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={C.shirtHighlight} stopOpacity="0.45" />
        <stop offset="42%" stopColor={C.shirtBase} stopOpacity="0" />
        <stop offset="85%" stopColor={C.shirtShadow} stopOpacity="0.52" />
        <stop offset="100%" stopColor={C.shirtShadowDeep} stopOpacity="0.64" />
      </linearGradient>
      <linearGradient id={`${prefix}SleeveWrapR`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={C.shirtShadow} stopOpacity="0.42" />
        <stop offset="40%" stopColor={C.shirtBase} stopOpacity="0" />
        <stop offset="84%" stopColor={C.shirtShadow} stopOpacity="0.58" />
        <stop offset="100%" stopColor={C.shirtShadowDeep} stopOpacity="0.68" />
      </linearGradient>

      {/* Navy trousers cylindrical wrap */}
      <linearGradient id={`${prefix}LegLWrap`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={C.pantsHighlight} stopOpacity="0.48" />
        <stop offset="32%" stopColor={C.pantsBase} stopOpacity="0" />
        <stop offset="72%" stopColor={C.pantsShadow} stopOpacity="0.58" />
        <stop offset="100%" stopColor={C.pantsInk} stopOpacity="0.72" />
      </linearGradient>
      <linearGradient id={`${prefix}LegRWrap`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={C.pantsInk} stopOpacity="0.34" />
        <stop offset="28%" stopColor={C.pantsHighlight} stopOpacity="0.28" />
        <stop offset="62%" stopColor={C.pantsShadow} stopOpacity="0.54" />
        <stop offset="100%" stopColor={C.pantsInk} stopOpacity="0.76" />
      </linearGradient>
      <linearGradient id={`${prefix}HemCast`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={C.pantsInk} stopOpacity="0.78" />
        <stop offset="48%" stopColor={C.pantsShadow} stopOpacity="0.42" />
        <stop offset="100%" stopColor={C.pantsShadow} stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${prefix}KneeFade`} cx="45%" cy="42%" r="55%">
        <stop offset="0%" stopColor="#456599" stopOpacity="0.34" />
        <stop offset="70%" stopColor="#2D4670" stopOpacity="0.1" />
        <stop offset="100%" stopColor={C.pantsBase} stopOpacity="0" />
      </radialGradient>

      {/* Sneakers & grounded floor shadows */}
      <linearGradient id={`${prefix}ShoeUpperL`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
        <stop offset="45%" stopColor={C.shoeUpper} stopOpacity="0" />
        <stop offset="86%" stopColor={C.shoeShade} stopOpacity="0.68" />
        <stop offset="100%" stopColor="#B0AA9E" stopOpacity="0.78" />
      </linearGradient>
      <linearGradient id={`${prefix}ShoeUpperR`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
        <stop offset="38%" stopColor={C.shoeUpper} stopOpacity="0" />
        <stop offset="82%" stopColor={C.shoeShade} stopOpacity="0.78" />
        <stop offset="100%" stopColor="#A8A296" stopOpacity="0.84" />
      </linearGradient>
      <radialGradient id={`${prefix}FloorAO`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#0F172A" stopOpacity="0.38" />
        <stop offset="55%" stopColor="#1E293B" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#1E293B" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${prefix}Contact`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#0B1120" stopOpacity="0.62" />
        <stop offset="68%" stopColor="#0F172A" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
      </radialGradient>
    </>
  );
};

interface KarthikEarProps {
  cx: number;
  cy: number;
  /** "left" flares outward toward viewer's left; "right" mirrors toward viewer's right. */
  side: "left" | "right";
  scaleX?: number;
  scaleY?: number;
  fill?: string;
  grainUrl?: string;
  flat: boolean;
  detailed?: boolean;
}

/**
 * Compact v24 sculpted ear: wider rounded top helix tapering cleanly to a small soft earlobe,
 * rim highlight, concha bowl shadow, inner antihelix curve, and tragus notch.
 */
export const KarthikEar: React.FC<KarthikEarProps> = ({
  cx,
  cy,
  side,
  scaleX = 0.72,
  scaleY = 0.88,
  fill = C.skinBase,
  grainUrl,
  flat,
  detailed = true,
}) => {
  const sx = side === "left" ? scaleX : -scaleX;
  const earPath =
    "M4.5 -10.5 C1.5 -14.2 -5.2 -13.6 -7.6 -8.4 C-9.0 -4.8 -8.2 0.8 -6.4 5.2 C-5.0 8.6 -3.8 11.8 -0.8 12.8 C2.0 13.4 4.2 11.2 5.0 8.2 Z";
  return (
    <g transform={`translate(${cx} ${cy}) scale(${sx} ${scaleY})`}>
      <path
        d={earPath}
        fill={fill}
        stroke={flat ? "none" : C.skinInk}
        strokeWidth={flat ? 0 : Number((1.2 / scaleX).toFixed(2))}
        strokeLinejoin="round"
      />
      {!flat && grainUrl && <path d={earPath} fill={grainUrl} />}
      {detailed && (
        <>
          {!flat && (
            <path
              d="M-6.4 -7.4 C-7.4 -3.8 -6.8 1.2 -5.0 5.4"
              fill="none"
              stroke={C.skinHighlight}
              strokeWidth="1.1"
              strokeLinecap="round"
              opacity="0.5"
            />
          )}
          <path
            d="M2.8 -7.8 C-1.4 -9.4 -5.0 -6.6 -4.8 -1.2 C-4.6 3.0 -2.4 6.6 1.0 7.6 C2.8 5.6 3.2 -1.6 2.8 -7.8 Z"
            fill={C.skinShadow}
            opacity={flat ? 0.4 : 0.68}
          />
          <path
            d="M1.8 -8.8 C-2.4 -10.4 -6.0 -7.2 -5.8 -1.6 C-5.6 3.2 -3.2 7.2 0.4 8.2"
            fill="none"
            stroke={C.skinInk}
            strokeWidth="1.45"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M-0.4 -4.6 C-2.6 -3.4 -3.0 1.0 -0.4 4.2"
            fill="none"
            stroke={C.skinShadowDeep}
            strokeWidth="1.25"
            strokeLinecap="round"
            opacity="0.62"
          />
          {!flat && (
            <path
              d="M2.0 0.2 C0.4 0.8 0.2 3.0 2.2 3.8"
              fill={fill}
              stroke={C.skinInk}
              strokeWidth="0.95"
              opacity="0.88"
            />
          )}
        </>
      )}
    </g>
  );
};

/** Shared v24 radial-amber iris eye with double-fold crease, tear-duct tint, and double catchlight. */
export const KarthikDetailedEye: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  lookX: number;
  lookY: number;
  irisR: number;
  clipId: string;
  tearSide: "right" | "left" | "none";
  prefix: string;
  flat: boolean;
  blink?: number;
}> = ({ cx, cy, rx, ry, lookX, lookY, irisR, clipId, tearSide, prefix, flat, blink = 0 }) => {
  const ix = cx + lookX;
  const iy = cy + lookY;
  const lx = cx - rx;
  const rr = cx + rx;
  const topY = cy - ry * 0.72;
  const eyeScaleY = Math.max(0.06, 1 - blink);
  const rays: React.ReactNode[] = [];
  if (!flat) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      rays.push(
        <line
          key={i}
          x1={(ix + Math.cos(a) * (irisR * 0.46)).toFixed(2)}
          y1={(iy + Math.sin(a) * (irisR * 0.46)).toFixed(2)}
          x2={(ix + Math.cos(a) * (irisR * 0.9)).toFixed(2)}
          y2={(iy + Math.sin(a) * (irisR * 0.9)).toFixed(2)}
          stroke={i % 2 === 0 ? "#854C2A" : "#5A2F17"}
          strokeWidth="0.65"
          opacity="0.65"
        />,
      );
    }
  }
  return (
    <g transform={`translate(${cx} ${cy}) scale(1 ${eyeScaleY}) translate(${-cx} ${-cy})`}>
      {!flat && (
        <>
          <ellipse cx={cx} cy={cy - 1.2} rx={rx + 2.8} ry={ry + 4.4} fill={`url(#${prefix}Socket)`} />
          <path
            d={`M${(lx + 1.5).toFixed(1)} ${(topY - 2.2).toFixed(1)} Q${cx.toFixed(1)} ${(topY - 6.8).toFixed(1)} ${(rr - 1.5).toFixed(1)} ${(topY - 1.8).toFixed(1)}`}
            fill="none"
            stroke={C.skinShadowDeep}
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity="0.52"
          />
          <path
            d={`M${(lx + 2.5).toFixed(1)} ${(topY - 0.8).toFixed(1)} Q${cx.toFixed(1)} ${(topY - 4.8).toFixed(1)} ${(rr - 2.5).toFixed(1)} ${(topY - 0.5).toFixed(1)}`}
            fill="none"
            stroke={C.skinHighlight}
            strokeWidth="0.95"
            strokeLinecap="round"
            opacity="0.38"
          />
        </>
      )}
      <g clipPath={`url(#${clipId})`}>
        <ellipse cx={cx} cy={cy + 1.2} rx={rx + 1} ry={ry + 1.4} fill={C.sclera} />
        {!flat && (
          <path
            d={`M${lx - 1} ${cy - 0.2} Q${cx} ${cy - ry * 1.25} ${rr + 1} ${cy - 0.2} Q${cx} ${cy - ry * 0.58} ${lx - 1} ${cy - 0.2} Z`}
            fill="#B6AEA0"
            opacity="0.9"
          />
        )}
        {!flat && tearSide !== "none" && (
          <ellipse
            cx={tearSide === "right" ? rr - 1.2 : lx + 1.2}
            cy={cy + 2.2}
            rx="1.7"
            ry="1.4"
            fill="#C98A7A"
            opacity="0.52"
          />
        )}
        <circle cx={ix} cy={iy} r={irisR} fill={flat ? C.iris : `url(#${prefix}IrisGrad)`} />
        {!flat && <g>{rays}</g>}
        <circle cx={ix} cy={iy} r={irisR} fill="none" stroke="#180B06" strokeWidth="1.15" />
        {!flat && (
          <path
            d={`M${(ix - irisR * 0.78).toFixed(1)} ${(iy + irisR * 0.25).toFixed(1)} A${(irisR * 0.85).toFixed(1)} ${(irisR * 0.85).toFixed(1)} 0 0 0 ${(ix + irisR * 0.78).toFixed(1)} ${(iy + irisR * 0.25).toFixed(1)} A${irisR.toFixed(1)} ${(irisR * 0.55).toFixed(1)} 0 0 1 ${(ix - irisR * 0.78).toFixed(1)} ${(iy + irisR * 0.25).toFixed(1)} Z`}
            fill="#9A5C30"
            opacity="0.54"
          />
        )}
        <circle cx={ix} cy={iy} r={Number((irisR * 0.48).toFixed(2))} fill="#0E0705" />
        {!flat && (
          <path
            d={`M${ix - irisR} ${iy - irisR * 0.3} Q${ix} ${iy - irisR * 1.15} ${ix + irisR} ${iy - irisR * 0.3} Q${ix} ${iy - irisR * 0.52} ${ix - irisR} ${iy - irisR * 0.3} Z`}
            fill="#180B06"
            opacity="0.46"
          />
        )}
        <circle cx={Number((ix + irisR * 0.44).toFixed(2))} cy={Number((iy - irisR * 0.44).toFixed(2))} r={Number((irisR * 0.32).toFixed(2))} fill={C.catchlight} />
        {!flat && (
          <circle
            cx={Number((ix - irisR * 0.38).toFixed(2))}
            cy={Number((iy + irisR * 0.46).toFixed(2))}
            r={Number((irisR * 0.14).toFixed(2))}
            fill={C.catchlight}
            opacity="0.72"
          />
        )}
      </g>
      <path
        d={`M${(lx - 0.8).toFixed(1)} ${(cy - 0.4).toFixed(1)} C${(lx + rx * 0.28).toFixed(1)} ${(cy - ry * 1.24).toFixed(1)} ${(rr - rx * 0.28).toFixed(1)} ${(cy - ry * 1.24).toFixed(1)} ${(rr + 0.8).toFixed(1)} ${(cy - 0.4).toFixed(1)} C${(rr - rx * 0.28).toFixed(1)} ${(cy - ry * 0.84).toFixed(1)} ${(lx + rx * 0.28).toFixed(1)} ${(cy - ry * 0.84).toFixed(1)} ${(lx - 0.8).toFixed(1)} ${(cy - 0.4).toFixed(1)} Z`}
        fill={C.hairBase}
      />
      {!flat && (
        <>
          <path
            d={`M${(lx + 2.2).toFixed(1)} ${(cy + ry * 1.06).toFixed(1)} Q${cx.toFixed(1)} ${(cy + ry * 1.24).toFixed(1)} ${(rr - 2.2).toFixed(1)} ${(cy + ry * 1.06).toFixed(1)}`}
            fill="none"
            stroke={C.skinInk}
            strokeWidth="1.05"
            strokeLinecap="round"
            opacity="0.58"
          />
          <path
            d={`M${(lx + 2.8).toFixed(1)} ${(cy + ry * 1.48).toFixed(1)} Q${cx.toFixed(1)} ${(cy + ry * 1.72).toFixed(1)} ${(rr - 2.8).toFixed(1)} ${(cy + ry * 1.48).toFixed(1)}`}
            fill="none"
            stroke={C.skinShadowDeep}
            strokeWidth="0.9"
            strokeLinecap="round"
            opacity="0.46"
          />
        </>
      )}
    </g>
  );
};

/** Shared sculpted brow with subtle inner diagonal hair sheen (zero spiky edge ticks). */
export const KarthikSculptedBrow: React.FC<{ d: string; sheen: string[]; flat: boolean }> = ({
  d,
  sheen,
  flat,
}) => (
  <g>
    <path d={d} fill={C.brow} />
    {!flat && (
      <g fill="none" stroke={C.hairHighlight} strokeWidth="0.7" strokeLinecap="round" opacity="0.55">
        {sheen.map((h, i) => (
          <path key={i} d={h} />
        ))}
      </g>
    )}
  </g>
);

export type HairStrandTuple = readonly [d: string, color: string, width: number, opacity: number];

/** Shared flowing hair strand lines (omitted in `flat={true}`). */
export const KarthikHairStrands: React.FC<{ strands: readonly HairStrandTuple[]; flat: boolean }> = ({
  strands,
  flat,
}) => {
  if (flat) return null;
  return (
    <>
      {strands.map(([d, color, width, opacity], i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          opacity={opacity}
        />
      ))}
    </>
  );
};

/**
 * Approved v24 sturdy relaxed hanging hand (19.6 px wrist, ~68 px adult length):
 * - Arched back of palm flowing into 3-joint parallel curved fingers (all 5 digits: thumb + index + middle + ring + pinky)
 * - Index overlaps ~half of middle finger
 * - Single unified continuous gradient matching the forearm (ZERO color step at wrist!)
 */
export const KarthikRelaxedSideHand: React.FC<{
  tx: number;
  ty: number;
  mirrorX?: boolean;
  scaleX?: number;
  scaleY?: number;
  gradUrl?: string;
  grainUrl?: string;
  warmUrl?: string;
  clipId: string;
  flat: boolean;
  shaded?: boolean;
}> = ({
  tx,
  ty,
  mirrorX = false,
  scaleX = 1,
  scaleY = 1,
  gradUrl,
  grainUrl,
  warmUrl,
  clipId,
  flat,
  shaded = false,
}) => {
  const sx = mirrorX ? -scaleX : scaleX;
  const skinBase = shaded ? C.skinShadow : C.skinBase;
  const skinMid = shaded ? "#7F4626" : "#AF6940";
  const skinRing = shaded ? "#733E21" : "#9F5D36";
  const skinPinky = shaded ? "#67361C" : "#90512E";
  const sil =
    "M-9.8 0 C-11.2 8.2 -12.2 17.2 -12.0 26.8 C-11.3 32.8 -9.6 38.0 -7.6 42.4 C-5.6 47.4 -3.8 51.6 -2.2 55.2 C-0.5 58.6 1.2 62.2 3.3 63.4 C5.6 64.0 6.8 61.8 6.0 57.6 C5.0 54.0 3.9 50.8 3.0 48.0 C2.2 44.8 1.6 41.6 1.5 38.4 C1.4 35.2 1.2 32.4 1.2 30.4 L2.2 31.6 C3.0 35.0 5.0 37.4 7.2 37.2 C9.4 36.6 10.8 33.4 10.8 28.0 C10.8 21.4 10.4 14.6 10.1 8.2 L9.8 0 Z";
  const mid =
    "M-2.8 31.8 C-2.4 37.2 -1.6 41.4 -0.6 44.8 C0.6 49.2 2.0 53.4 3.2 57.0 C4.4 61.0 5.4 65.6 7.4 67.8 C9.4 69.2 11.0 67.0 10.5 62.4 C10.0 58.2 8.8 54.4 7.8 51.0 C6.6 46.8 5.4 42.6 4.8 38.8 C4.4 35.4 4.2 32.6 3.9 30.6 Z";
  const ring =
    "M3.1 31.2 C3.4 36.0 4.2 40.4 5.2 43.8 C6.2 47.8 7.4 51.6 8.4 55.0 C9.4 58.2 10.4 61.4 11.8 62.4 C13.2 62.8 14.4 60.6 13.9 56.4 C13.4 52.6 12.2 49.2 11.2 46.0 C10.2 42.4 9.2 39.0 8.8 35.4 C8.2 33.0 7.8 31.0 7.6 29.8 Z";
  const pnk =
    "M7.4 30.4 C7.8 34.6 8.6 38.4 9.3 41.4 C10.0 44.6 11.0 47.8 11.8 50.4 C12.4 52.8 13.2 54.2 14.4 54.2 C15.6 54.0 16.4 51.8 15.6 48.2 C14.9 44.8 13.6 41.6 12.6 38.8 C11.9 35.8 11.2 32.6 10.2 29.4 Z";
  const ink = flat ? "none" : C.skinInk;

  return (
    <g transform={`translate(${tx} ${ty}) scale(${sx} ${scaleY})`}>
      <defs>
        <clipPath id={clipId}>
          <path d={sil} />
        </clipPath>
      </defs>
      <path d="M-9.2 14 L10.2 14 L10.8 36 L-8.0 36 Z" fill={flat ? skinBase : skinRing} />
      <path d={pnk} fill={flat ? skinBase : skinPinky} stroke={ink} strokeWidth={flat ? 0 : 0.98} strokeLinejoin="round" />
      {!flat && (
        <path
          d="M9.3 40.6 Q11.2 39.8 13.0 40.2 M11.2 48.0 Q13.0 47.2 14.6 47.8"
          fill="none"
          stroke={C.skinInk}
          strokeWidth="0.64"
          strokeLinecap="round"
          opacity="0.34"
        />
      )}
      <path d={ring} fill={flat ? skinBase : skinRing} stroke={ink} strokeWidth={flat ? 0 : 1.04} strokeLinejoin="round" />
      {!flat && (
        <path
          d="M5.2 43.6 Q7.6 42.6 10.0 43.4 M8.0 54.0 Q10.2 53.2 12.6 54.0"
          fill="none"
          stroke={C.skinInk}
          strokeWidth="0.7"
          strokeLinecap="round"
          opacity="0.38"
        />
      )}
      <path d={mid} fill={flat ? skinBase : skinMid} stroke={ink} strokeWidth={flat ? 0 : 1.12} strokeLinejoin="round" />
      {!flat && (
        <>
          <path
            d="M-0.4 44.6 Q2.2 43.4 5.2 44.2 M3.0 56.8 Q5.4 55.8 7.8 56.6"
            fill="none"
            stroke={C.skinInk}
            strokeWidth="0.76"
            strokeLinecap="round"
            opacity="0.42"
          />
          <path
            d="M-1.2 33.6 C-0.2 42.8 2.0 53.8 5.6 65.8"
            fill="none"
            stroke={C.skinShadowDeep}
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.22"
          />
        </>
      )}
      <g clipPath={`url(#${clipId})`}>
        <path d={sil} fill={skinBase} />
        {!flat && gradUrl && <path d={sil} fill={gradUrl} />}
        {!flat && warmUrl && (
          <>
            <ellipse cx="-8.4" cy="27.2" rx="4.2" ry="4.6" fill={warmUrl} opacity="0.54" />
            <ellipse cx="-3.6" cy="42.2" rx="3.8" ry="4.0" fill={warmUrl} opacity="0.42" />
            <ellipse cx="-0.2" cy="54.6" rx="3.4" ry="3.4" fill={warmUrl} opacity="0.42" />
          </>
        )}
        {!flat && (
          <path
            d="M0.2 21.4 C1.4 27.2 2.0 32.8 3.2 36.8 L5.6 36.2 C4.2 31.8 3.4 26.4 2.0 20.6 Z"
            fill={C.skinShadowDeep}
            opacity="0.18"
          />
        )}
        {!flat && grainUrl && <path d={sil} fill={grainUrl} />}
      </g>
      {!flat && (
        <>
          <path
            d="M-9.8 0 C-11.2 8.2 -12.2 17.2 -12.0 26.8 C-11.3 32.8 -9.6 38.0 -7.6 42.4 C-5.6 47.4 -3.8 51.6 -2.2 55.2 C-0.5 58.6 1.2 62.2 3.3 63.4 C5.6 64.0 6.8 61.8 6.0 57.6 C5.0 54.0 3.9 50.8 3.0 48.0 C2.2 44.8 1.6 41.6 1.5 38.4 C1.4 35.2 1.2 32.4 1.2 30.4"
            fill="none"
            stroke={C.skinInk}
            strokeWidth="1.22"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.8 0 L10.1 8.2 C10.4 14.6 10.8 21.4 10.8 28.0 C10.8 33.4 9.4 36.6 7.2 37.2 C5.0 37.4 3.0 35.0 2.2 31.6 C1.2 28.2 0.8 24.2 0.2 21.0"
            fill="none"
            stroke={C.skinInk}
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-9.6 27.0 Q-7.0 26.0 -4.6 27.0 M-6.6 42.2 Q-3.0 41.2 0.5 42.2 M-2.6 54.0 Q0.6 53.0 3.4 53.8 M3.2 26.2 Q6.0 25.2 8.8 26.2"
            fill="none"
            stroke={C.skinInk}
            strokeWidth="0.78"
            strokeLinecap="round"
            opacity="0.42"
          />
          <path
            d="M-8.6 11.2 C-9.6 17.0 -9.8 22.0 -9.3 25.2 M-9.2 31.0 C-8.2 34.6 -7.0 37.8 -5.8 40.2 M-5.6 44.8 C-4.4 47.8 -3.2 50.2 -1.8 52.2"
            fill="none"
            stroke={C.skinHighlight}
            strokeWidth="0.84"
            strokeLinecap="round"
            opacity="0.3"
          />
        </>
      )}
    </g>
  );
};
