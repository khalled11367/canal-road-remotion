import React from "react";
import { KARTHIK_COLORS as C } from "./palette";

/** Deterministic PRNG so SVG grain/weave NEVER flickers frame-to-frame in Remotion. */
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
  kind: "rect" | "line";
  x: string;
  y: string;
  sz?: string;
  x2?: string;
  y2?: string;
  fill: string;
  op: string;
}

function buildMattePaperGrainData(
  tileSize: number,
  count: number,
  strength: number,
  seed: number,
): GrainElement[] {
  const rng = mulberry32(seed);
  const out: GrainElement[] = [];
  for (let i = 0; i < count; i++) {
    const x = (rng() * tileSize).toFixed(2);
    const y = (rng() * tileSize).toFixed(2);
    const sz = (0.32 + rng() * 0.34).toFixed(2);
    const isLight = rng() > 0.5;
    out.push({
      kind: "rect",
      x,
      y,
      sz,
      fill: isLight ? "#FFF3E6" : "#3A1E10",
      op: ((isLight ? 0.032 : 0.028) * strength + rng() * 0.022 * strength).toFixed(3),
    });
  }
  const fiberCount = Math.round(count * 0.045);
  for (let i = 0; i < fiberCount; i++) {
    const x = rng() * tileSize;
    const y = rng() * tileSize;
    const len = 1.6 + rng() * 2.4;
    const ang = rng() * Math.PI;
    out.push({
      kind: "line",
      x: x.toFixed(2),
      y: y.toFixed(2),
      x2: (x + Math.cos(ang) * len).toFixed(2),
      y2: (y + Math.sin(ang) * len).toFixed(2),
      fill: rng() > 0.5 ? "#FFEAD5" : "#4A2716",
      op: (0.028 * strength).toFixed(3),
    });
  }
  return out;
}

interface WeaveElement {
  kind: "line" | "rect";
  x1: string;
  y1: string;
  x2?: string;
  y2?: string;
  stroke: string;
  op: string;
}

function buildCottonWeaveData(strength: number, seed: number): WeaveElement[] {
  const rng = mulberry32(seed);
  const out: WeaveElement[] = [];
  const tile = 16;
  // Staggered micro plain-weave ticks (genuine woven cotton look, zero plaid/grid stripes!)
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const x = col * 2;
      const y = row * 2;
      const even = (row + col) % 2 === 0;
      const op = ((even ? 0.045 : 0.035) * strength + rng() * 0.025 * strength).toFixed(3);
      if (even) {
        out.push({
          kind: "line",
          x1: x.toFixed(1),
          y1: (y + 0.6).toFixed(1),
          x2: (x + 1.5).toFixed(1),
          y2: (y + 0.6).toFixed(1),
          stroke: "#7A4C08",
          op,
        });
      } else {
        out.push({
          kind: "line",
          x1: (x + 0.6).toFixed(1),
          y1: y.toFixed(1),
          x2: (x + 0.6).toFixed(1),
          y2: (y + 1.5).toFixed(1),
          stroke: "#FFF6D6",
          op,
        });
      }
    }
  }
  for (let i = 0; i < 28; i++) {
    out.push({
      kind: "rect",
      x1: (rng() * tile).toFixed(1),
      y1: (rng() * tile).toFixed(1),
      stroke: rng() > 0.5 ? "#FFF8DC" : "#754809",
      op: (0.048 * strength).toFixed(3),
    });
  }
  return out;
}

// Precompute once at module load for instant, zero-allocation rendering!
const SKIN_GRAIN_DATA = buildMattePaperGrainData(56, 1500, 1.55, 1337);
const COTTON_WEAVE_DATA = buildCottonWeaveData(1.35, 4242);

/** Shared v21 SVG pattern definitions (scoped by view prefix to avoid multi-angle ID clashes). */
export const KarthikTextureDefs: React.FC<{ prefix: string; flat: boolean }> = ({
  prefix,
  flat,
}) => {
  if (flat) return null;
  return (
    <>
      <pattern
        id={`${prefix}SkinGrain`}
        width="56"
        height="56"
        patternUnits="userSpaceOnUse"
      >
        {SKIN_GRAIN_DATA.map((el, i) =>
          el.kind === "rect" ? (
            <rect
              key={i}
              x={el.x}
              y={el.y}
              width={el.sz}
              height={el.sz}
              fill={el.fill}
              opacity={el.op}
            />
          ) : (
            <line
              key={i}
              x1={el.x}
              y1={el.y}
              x2={el.x2}
              y2={el.y2}
              stroke={el.fill}
              strokeWidth="0.32"
              strokeLinecap="round"
              opacity={el.op}
            />
          ),
        )}
      </pattern>

      <pattern
        id={`${prefix}CottonWeave`}
        width="16"
        height="16"
        patternUnits="userSpaceOnUse"
      >
        {COTTON_WEAVE_DATA.map((el, i) =>
          el.kind === "line" ? (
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
          ) : (
            <rect
              key={i}
              x={el.x1}
              y={el.y1}
              width="0.45"
              height="0.45"
              fill={el.stroke}
              opacity={el.op}
            />
          ),
        )}
      </pattern>

      {/* Soft vertical chin-to-neck cast shadow gradient (eliminates hard neckband edge!) */}
      <linearGradient id={`${prefix}NeckShadow`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.62" />
        <stop offset="48%" stopColor={C.skinShadow} stopOpacity="0.34" />
        <stop offset="100%" stopColor={C.skinShadow} stopOpacity="0" />
      </linearGradient>

      {/* Soft feathered cheekbone / forehead warmth + key-light glows */}
      <radialGradient id={`${prefix}CheekBlush`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#BA5A40" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#BA5A40" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${prefix}KeyGlow`} cx="45%" cy="40%" r="55%">
        <stop offset="0%" stopColor={C.skinHighlight} stopOpacity="0.34" />
        <stop offset="65%" stopColor={C.skinHighlight} stopOpacity="0.12" />
        <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${prefix}JawGrad`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={C.skinShadow} stopOpacity="0" />
        <stop offset="44%" stopColor={C.skinShadow} stopOpacity="0.52" />
        <stop offset="100%" stopColor={C.skinShadowDeep} stopOpacity="0.62" />
      </linearGradient>
      <linearGradient id={`${prefix}BangsGrad`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.58" />
        <stop offset="55%" stopColor={C.skinShadow} stopOpacity="0.4" />
        <stop offset="100%" stopColor={C.skinShadow} stopOpacity="0" />
      </linearGradient>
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
  /** Show inner concha crease lines (false on far-side tucked silhouette ears). */
  detailed?: boolean;
}

/**
 * Anatomically shaped cartoon ear: WIDER rounded top helix flaring gently outward,
 * TAPERING smoothly inward into a smaller soft earlobe at the bottom.
 */
export const KarthikEar: React.FC<KarthikEarProps> = ({
  cx,
  cy,
  side,
  scaleX = 1,
  scaleY = 1,
  fill = C.skinBase,
  grainUrl,
  flat,
  detailed = true,
}) => {
  const sx = side === "left" ? scaleX : -scaleX;
  const earPath =
    "M5 -10.8 C1.2 -15.2 -6.8 -14.8 -9.8 -9.0 C-11.6 -5.0 -10.4 0.8 -8.2 5.4 C-6.6 8.8 -5.4 12.6 -1.6 13.6 C1.8 14.4 4.8 12.2 5.8 9.2 Z";
  return (
    <g transform={`translate(${cx} ${cy}) scale(${sx} ${scaleY})`}>
      <path
        d={earPath}
        fill={fill}
        stroke={flat ? "none" : C.skinInk}
        strokeWidth={flat ? 0 : 1.2}
        strokeLinejoin="round"
      />
      {!flat && grainUrl && <path d={earPath} fill={grainUrl} />}
      {detailed && (
        <>
          <path
            d="M3.2 -8.2 C-1.8 -10.2 -6.6 -7.2 -6.4 -1.4 C-6.2 3.2 -3.2 7.2 1.2 8.2 C3.4 6.2 3.8 -1.8 3.2 -8.2 Z"
            fill={C.skinShadow}
            opacity={flat ? 0.4 : 0.56}
          />
          <path
            d="M2.2 -9.4 C-3.2 -11.4 -7.8 -7.8 -7.6 -1.8 C-7.4 3.4 -4.2 7.8 0.4 9.0"
            fill="none"
            stroke={C.skinInk}
            strokeWidth="1.45"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M-0.6 -4.6 C-3.2 -3.4 -3.8 1.2 -0.8 4.4"
            fill="none"
            stroke={C.skinShadowDeep}
            strokeWidth="1.25"
            strokeLinecap="round"
            opacity="0.58"
          />
        </>
      )}
    </g>
  );
};
