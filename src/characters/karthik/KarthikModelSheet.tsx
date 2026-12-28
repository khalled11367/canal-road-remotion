import React from "react";
import { KARTHIK_COLORS as K } from "../../style/bible";
import {
  buildBoneEnvelope,
  buildLoomisBody,
  buildLoomisHead,
  buildSideStroke,
  catmullRomPath,
  vAdd,
  vLerp,
  vNorm,
  vPerp,
  vScale,
  vSub,
  type BodyView,
  type EnvelopeStation,
  type LoomisBodyData,
  type LoomisHeadData,
} from "../../rig/anatomyMath";
import {
  KarthikHandBack,
  KarthikHandGrip,
  KarthikHandRelaxedSide,
  KarthikPalmOpen,
} from "./KarthikHands";

/**
 * Slim relaxed Front / 3-4 hanging hand (local wrist at (0, 0), fingertips at y = +186 -> exact 0.80 H!).
 * PALM faces INWARD toward the thigh, so camera sees the OUTER DORSAL/RADIAL edge with fingers gently
 * overlapping inward & thumb tucked softly in front — zero flat splayed zombie palms!
 */
const RelaxedFrontHand: React.FC<{
  readonly scale: number;
  readonly thumbDir: 1 | -1; // +1 = thigh on +X (viewer-left hand), -1 = thigh on -X (viewer-right hand)
  readonly rimColor?: string;
  readonly shaded?: boolean;
}> = ({ scale, thumbDir, rimColor, shaded = false }) => {
  const s = thumbDir;
  // Slimmer outer-edge hand silhouette (~38 px vs old broad flat 62 px!)
  const palm = catmullRomPath(
    [
      { x: -17 * s, y: -12 },
      { x: 17 * s, y: -12 },
      { x: 20 * s, y: 24 },
      { x: 19 * s, y: 76 },
      { x: 8 * s, y: 94 },
      { x: -14 * s, y: 92 },
      { x: -20 * s, y: 46 },
    ],
    true,
    0.78,
  );
  // Thumb gently tucked slightly inward along the front edge of the thigh (never splayed straight out!)
  const thumb = buildBoneEnvelope(
    [
      { pos: { x: 12 * s, y: 24 }, rL: 10.5, rR: 10.5 },
      { pos: { x: 21 * s, y: 56 }, rL: 8.8, rR: 8.8 },
      { pos: { x: 22 * s, y: 88 }, rL: 7.4, rR: 7.4 },
    ],
    true,
    true,
    0.85,
  );
  // Slightly overlapped vertical fingers curving gently inward (+X * s) toward thigh
  const fBack = buildBoneEnvelope(
    [
      { pos: { x: -4 * s, y: 86 }, rL: 8.8, rR: 8.8 },
      { pos: { x: -2 * s, y: 134 }, rL: 7.8, rR: 7.8 },
      { pos: { x: 2 * s, y: 186 }, rL: 6.2, rR: 6.2 }, // exact 186 -> hits 4.78 H!
    ],
    true,
    true,
    0.85,
  );
  const fFront = buildBoneEnvelope(
    [
      { pos: { x: 6 * s, y: 84 }, rL: 9.6, rR: 9.6 },
      { pos: { x: 9 * s, y: 128 }, rL: 8.4, rR: 8.4 },
      { pos: { x: 12 * s, y: 168 }, rL: 6.8, rR: 6.8 },
    ],
    true,
    true,
    0.85,
  );

  return (
    <g transform={`scale(${scale.toFixed(4)})`}>
      <path d={fBack.d} fill={K.skin} />
      <path d={fBack.d} fill={K.skinNightShadow} opacity={0.28} />
      <path d={palm} fill={K.skin} />
      <path d={fFront.d} fill={K.skin} />
      <path d={thumb.d} fill={K.skin} />
      {/* Tiny outer dorsal fingernail hints immediately communicate palm facing inward! */}
      <ellipse cx={-6 * s} cy={172} rx={2.6} ry={4.2} fill={K.nail} opacity={0.68} />
      <ellipse cx={22 * s} cy={82} rx={2.6} ry={4.2} fill={K.nail} opacity={0.64} />
      {shaded && (
        <g opacity={0.34}>
          <path d={fBack.d} fill={K.skinNightShadow} />
          <path d={fFront.d} fill={K.skinNightShadow} />
          <path d={palm} fill={K.skinNightShadow} />
          <path d={thumb.d} fill={K.skinNightShadow} />
        </g>
      )}
      {rimColor && (
        <path
          d={`M ${-18 * s} 14 Q ${-20 * s} 52 ${-14 * s} 88`}
          fill="none"
          stroke={rimColor}
          strokeWidth={2.4}
          strokeLinecap="round"
          opacity={rimColor === K.rimWarm ? 0.68 : 0.42}
        />
      )}
    </g>
  );
};

/** Clean procedural canvas sneaker grounded flat on y = 0 with real perspective toe depth. */
const Sneaker: React.FC<{
  readonly ankleX: number;
  readonly ankleY: number;
  readonly H: number;
  readonly view: BodyView;
  readonly flipX?: boolean;
  readonly shaded?: boolean;
  readonly offsetX?: number;
}> = ({ ankleX, ankleY, H, view, flipX = false, shaded = false, offsetX = 0 }) => {
  const upper = shaded ? "#1D2234" : "#252B3F";
  const toeCap = shaded ? "#BFC8D6" : "#DCE3EE";
  const sole = shaded ? "#CFD6E2" : "#EAEFF6";
  const sx = flipX ? -1 : 1;

  if (view === "front") {
    const hw = 0.22 * H;
    const turnRot = flipX ? -8 : 8; // relaxed natural outward toe splay!
    return (
      <g transform={`translate(${ankleX + offsetX} 0) rotate(${turnRot} 0 -8) scale(${sx} 1)`}>
        {/* Ankle sock / skin tuck strictly covered by trouser hem cuff */}
        <rect x={-0.1 * H} y={ankleY - 0.14 * H} width={0.2 * H} height={0.14 * H} fill={shaded ? K.skinNightShadow : K.skin} />
        <path
          d={`M ${-0.16 * H} ${-0.3 * H} C ${-hw} ${-0.2 * H}, ${-hw * 1.1} ${-0.09 * H}, ${-hw * 1.04} ${-0.05 * H} L ${hw * 1.04} ${-0.05 * H} C ${hw * 1.1} ${-0.09 * H}, ${hw} ${-0.2 * H}, ${0.16 * H} ${-0.3 * H} Z`}
          fill={upper}
        />
        <path
          d={`M ${-hw * 0.72} ${-0.07 * H} Q 0 ${-0.18 * H} ${hw * 0.72} ${-0.07 * H} Z`}
          fill={toeCap}
          opacity={0.92}
        />
        <path
          d={`M ${-hw * 1.06} ${-0.075 * H} L ${hw * 1.06} ${-0.075 * H} Q ${hw * 1.06} 0 ${hw * 0.9} 0 L ${-hw * 0.9} 0 Q ${-hw * 1.06} 0 ${-hw * 1.06} ${-0.075 * H} Z`}
          fill={sole}
        />
        <path
          d={`M ${-0.09 * H} ${-0.24 * H} L ${0.09 * H} ${-0.24 * H} M ${-0.1 * H} ${-0.19 * H} L ${0.1 * H} ${-0.19 * H}`}
          stroke={sole}
          strokeWidth={2.0}
          strokeLinecap="round"
        />
      </g>
    );
  }

  // 3/4 & Side sneaker length ≈ 0.66 H, fuller heel & rounded rubber toe grounded strictly at y = 0
  return (
    <g transform={`translate(${ankleX + offsetX} 0) scale(${sx} 1)`}>
      <rect x={-0.1 * H} y={ankleY - 0.12 * H} width={0.2 * H} height={0.2 * H} fill={shaded ? K.skinNightShadow : K.skin} />
      <path
        d={`M ${-0.22 * H} ${-0.29 * H} C ${-0.28 * H} ${-0.2 * H}, ${-0.28 * H} ${-0.1 * H}, ${-0.25 * H} ${-0.05 * H} L ${0.44 * H} ${-0.05 * H} C ${0.46 * H} ${-0.17 * H}, ${0.34 * H} ${-0.23 * H}, ${0.14 * H} ${-0.24 * H} L ${0.04 * H} ${-0.31 * H} Z`}
        fill={upper}
      />
      <path
        d={`M ${0.28 * H} ${-0.06 * H} Q ${0.42 * H} ${-0.16 * H} ${0.44 * H} ${-0.06 * H} Z`}
        fill={toeCap}
      />
      <path
        d={`M ${-0.26 * H} ${-0.072 * H} L ${0.45 * H} ${-0.072 * H} Q ${0.46 * H} 0 ${0.37 * H} 0 L ${-0.21 * H} 0 Q ${-0.26 * H} 0 ${-0.26 * H} ${-0.072 * H} Z`}
        fill={sole}
      />
      <path
        d={`M ${0.06 * H} ${-0.23 * H} L ${0.16 * H} ${-0.24 * H} M ${0.1 * H} ${-0.18 * H} L ${0.21 * H} ${-0.19 * H}`}
        stroke={sole}
        strokeWidth={2.0}
        strokeLinecap="round"
      />
    </g>
  );
};

/**
 * Draws a math-generated arm + clipped 2-tone shadow + exact-scale 0.80H hand + natural sloped short sleeve
 * (ZERO bell pauldron humps, ZERO side-view yellow neck flap!).
 */
const ProceduralArm: React.FC<{
  readonly stations: readonly EnvelopeStation[];
  readonly H: number;
  readonly shoulderTopY: number;
  readonly rimColor: string;
  readonly rimSide: "left" | "right";
  readonly clipId: string;
  readonly thumbDir?: 1 | -1;
  readonly shaded?: boolean;
  readonly view: BodyView;
}> = ({ stations, H, shoulderTopY, rimColor, rimSide, clipId, thumbDir = 1, shaded = false, view }) => {
  const sh = stations[0].pos;
  const u1 = stations[1].pos;
  const u2 = stations[2].pos;
  const el = stations[3].pos;
  const wr = stations[stations.length - 1].pos;

  // Exposed bare arm begins safely inside the sleeve
  const skinEnv = buildBoneEnvelope(
    [
      { pos: vLerp(sh, el, 0.28), rL: stations[1].rL * 0.96, rR: stations[1].rR * 0.96 },
      stations[2],
      stations[3],
      stations[4],
      stations[5],
      stations[6],
    ],
    false,
    true,
    0.85,
  );

  // Relaxed casual sleeve sloping smoothly downward from trapezius seam -> cuff (no boxy bell dome!)
  const cuffCenter = vLerp(sh, el, 0.56);
  const dir = vNorm(vSub(el, sh));
  const nrm = vPerp(dir);
  const cuffL = vAdd(cuffCenter, vScale(nrm, stations[2].rL * 1.2));
  const cuffR = vAdd(cuffCenter, vScale(nrm, -stations[2].rR * 1.2));
  const outerShoulder = vAdd(sh, vScale(nrm, rimSide === "left" ? stations[0].rL * 1.04 : -stations[0].rR * 1.04));
  const slopeMidL = vLerp(cuffL, vAdd(sh, vScale(nrm, stations[0].rL * 1.08)), 0.52);
  const slopeMidR = vLerp(cuffR, vAdd(sh, vScale(nrm, -stations[0].rR * 1.08)), 0.52);

  const seamInnerX = view === "side" ? sh.x - 0.14 * H : sh.x + (rimSide === "left" ? 0.34 * H : -0.34 * H);
  const sleeveD =
    view === "side"
      ? catmullRomPath(
          [
            { x: sh.x - 0.16 * H, y: shoulderTopY + 0.1 * H },
            { x: sh.x, y: shoulderTopY + 0.05 * H },
            { x: sh.x + 0.18 * H, y: shoulderTopY + 0.1 * H },
            slopeMidR,
            cuffR,
            cuffL,
            slopeMidL,
          ],
          true,
          0.72,
        )
      : catmullRomPath(
          rimSide === "left"
            ? [
                { x: seamInnerX, y: shoulderTopY + 0.04 * H },
                { x: outerShoulder.x + 0.08 * H, y: sh.y + 0.02 * H },
                slopeMidL,
                cuffL,
                cuffR,
                vLerp(u1, { x: seamInnerX, y: sh.y + 0.34 * H }, 0.36),
              ]
            : [
                { x: seamInnerX, y: shoulderTopY + 0.04 * H },
                { x: outerShoulder.x - 0.08 * H, y: sh.y + 0.02 * H },
                slopeMidR,
                cuffR,
                cuffL,
                vLerp(u1, { x: seamInnerX, y: sh.y + 0.34 * H }, 0.36),
              ],
          true,
          0.72,
        );

  const rimPts = rimSide === "left" ? skinEnv.leftPts : skinEnv.rightPts;
  const handRot = Math.atan2(wr.y - el.y, wr.x - el.x) * (180 / Math.PI) - 90;
  // Exact Loomis hand length = 0.80 * H -> wrist 3.98 H + 0.80 H = EXACTLY 4.78 H!
  const handScale = (0.8 * H) / 186;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={skinEnv.d} />
        </clipPath>
      </defs>

      {/* Wrist-aligned exact 0.80H hand (front/3-4 uses RelaxedFrontHand; side uses fixed forward-curling side hand!) */}
      <g transform={`translate(${wr.x} ${wr.y}) rotate(${handRot.toFixed(1)})`}>
        {view === "side" ? (
          <KarthikHandRelaxedSide scale={handScale} rimWarmOpacity={0.72} />
        ) : (
          <RelaxedFrontHand scale={handScale} thumbDir={thumbDir} rimColor={rimColor} shaded={shaded} />
        )}
      </g>

      {/* Full math-envelope bare arm */}
      <path d={skinEnv.d} fill={K.skin} />
      <g clipPath={`url(#${clipId})`}>
        {shaded ? (
          <path d={skinEnv.d} fill={K.skinNightShadow} opacity={0.36} />
        ) : (
          <path
            d={
              rimSide === "left"
                ? `M ${sh.x + 0.04 * H} ${sh.y - 0.2 * H} L ${sh.x + H} ${sh.y - 0.2 * H} L ${wr.x + H} ${wr.y + 0.2 * H} L ${wr.x + 0.02 * H} ${wr.y + 0.2 * H} C ${el.x + 0.02 * H} ${el.y}, ${u2.x + 0.04 * H} ${u2.y}, ${sh.x + 0.04 * H} ${sh.y - 0.2 * H} Z`
                : `M ${sh.x - 0.04 * H} ${sh.y - 0.2 * H} L ${sh.x - H} ${sh.y - 0.2 * H} L ${wr.x - H} ${wr.y + 0.2 * H} L ${wr.x - 0.02 * H} ${wr.y + 0.2 * H} C ${el.x - 0.02 * H} ${el.y}, ${u2.x - 0.04 * H} ${u2.y}, ${sh.x - 0.04 * H} ${sh.y - 0.2 * H} Z`
            }
            fill={K.skinNightShadow}
            opacity={0.36}
          />
        )}
        <line
          x1={cuffL.x - 10}
          y1={cuffL.y + 4}
          x2={cuffR.x + 10}
          y2={cuffR.y + 4}
          stroke={K.skinNightDeep}
          strokeWidth={0.14 * H}
          opacity={0.32}
        />
        <path
          d={buildSideStroke(rimPts, 1)}
          fill="none"
          stroke={rimColor}
          strokeWidth={2.0}
          strokeLinecap="round"
          opacity={rimColor === K.rimWarm ? 0.72 : 0.4}
        />
      </g>

      {/* Sloped relaxed short sleeve */}
      <path d={sleeveD} fill={shaded ? K.shirtShadow : K.shirt} />
      {!shaded && (
        <path
          d={catmullRomPath(
            [
              rimSide === "left" ? slopeMidR : slopeMidL,
              rimSide === "left" ? cuffR : cuffL,
              vLerp(cuffL, cuffR, 0.52),
              { x: sh.x, y: sh.y + 0.08 * H },
            ],
            true,
            0.7,
          )}
          fill={K.shirtShadow}
          opacity={rimSide === "left" ? 0.52 : 0.28}
        />
      )}
      <line
        x1={cuffL.x}
        y1={cuffL.y - 0.055 * H}
        x2={cuffR.x}
        y2={cuffR.y - 0.055 * H}
        stroke={K.shirtFold}
        strokeWidth={1.6}
        opacity={0.48}
      />
      {/* Directional rim hugging outer sleeve slope */}
      <path
        d={
          view === "side"
            ? `M ${sh.x + 0.08 * H} ${shoulderTopY + 0.07 * H} Q ${slopeMidR.x} ${slopeMidR.y} ${cuffR.x} ${cuffR.y - 0.02 * H}`
            : rimSide === "left"
              ? `M ${outerShoulder.x + 0.06 * H} ${sh.y} Q ${slopeMidL.x} ${slopeMidL.y} ${cuffL.x} ${cuffL.y - 0.02 * H}`
              : `M ${outerShoulder.x - 0.06 * H} ${sh.y} Q ${slopeMidR.x} ${slopeMidR.y} ${cuffR.x} ${cuffR.y - 0.02 * H}`
        }
        fill="none"
        stroke={rimColor}
        strokeWidth={1.9}
        strokeLinecap="round"
        opacity={rimColor === K.rimWarm ? 0.72 : 0.42}
      />
    </g>
  );
};

/** Draws a single math-generated trouser leg + sneaker with soft kneecap plane & clipped shadow. */
const ProceduralLeg: React.FC<{
  readonly stations: readonly EnvelopeStation[];
  readonly H: number;
  readonly view: BodyView;
  readonly clipId: string;
  readonly rimColor?: string;
  readonly rimSide?: "left" | "right";
  readonly shaded?: boolean;
  readonly flipShoe?: boolean;
  readonly shoeOffsetX?: number;
}> = ({ stations, H, view, clipId, rimColor, rimSide = "right", shaded = false, flipShoe = false, shoeOffsetX = 0 }) => {
  const env = buildBoneEnvelope(stations, true, false, 0.85);
  const hip = stations[0].pos;
  const kn = stations[3].pos;
  const ak = stations[stations.length - 1].pos;
  const rimPts = rimSide === "left" ? env.leftPts : env.rightPts;
  // Extend trouser hem neatly down to sneaker collar (eliminates capri-length skin bars!)
  const cuffY = -0.22 * H;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={env.d} />
        </clipPath>
      </defs>
      <Sneaker ankleX={ak.x} ankleY={ak.y} H={H} view={view} flipX={flipShoe} shaded={shaded} offsetX={shoeOffsetX} />
      <path d={env.d} fill={shaded ? K.trouserShadow : K.trousers} />
      {/* Folded trouser cuff band cleanly meeting sneaker top */}
      <rect
        x={ak.x - 0.145 * H}
        y={ak.y - 0.08 * H}
        width={0.29 * H}
        height={Math.max(0.1 * H, cuffY - (ak.y - 0.08 * H))}
        rx={0.04 * H}
        fill={shaded ? K.trouserShadow : K.trousers}
      />
      <line
        x1={ak.x - 0.13 * H}
        y1={cuffY - 0.04 * H}
        x2={ak.x + 0.13 * H}
        y2={cuffY - 0.04 * H}
        stroke={K.trouserShadow}
        strokeWidth={1.6}
        opacity={0.72}
      />
      <g clipPath={`url(#${clipId})`}>
        {!shaded && (
          <path
            d={
              rimSide === "left"
                ? `M ${hip.x + 0.04 * H} ${hip.y - 0.1 * H} L ${hip.x + H} ${hip.y - 0.1 * H} L ${ak.x + H} ${ak.y + 0.2 * H} L ${ak.x + 0.03 * H} ${ak.y + 0.2 * H} L ${kn.x + 0.04 * H} ${kn.y} Z`
                : `M ${hip.x - 0.04 * H} ${hip.y - 0.1 * H} L ${hip.x - H} ${hip.y - 0.1 * H} L ${ak.x - H} ${ak.y + 0.2 * H} L ${ak.x - 0.03 * H} ${ak.y + 0.2 * H} L ${kn.x - 0.04 * H} ${kn.y} Z`
            }
            fill={K.trouserShadow}
            opacity={0.44}
          />
        )}
        {/* Subtle patella/kneecap plane highlight & natural fabric drag fold */}
        <ellipse cx={kn.x + (view === "side" ? 0.08 * H : 0)} cy={kn.y - 0.04 * H} rx={0.11 * H} ry={0.09 * H} fill="#364663" opacity={0.34} />
        <path
          d={`M ${kn.x - 0.12 * H} ${kn.y + 0.05 * H} Q ${kn.x} ${kn.y + 0.09 * H} ${kn.x + 0.12 * H} ${kn.y + 0.05 * H}`}
          fill="none"
          stroke={K.trouserShadow}
          strokeWidth={2.0}
          strokeLinecap="round"
          opacity={0.6}
        />
        {rimColor && (
          <path
            d={buildSideStroke(rimPts, 0, rimPts.length - 1)}
            fill="none"
            stroke={rimColor}
            strokeWidth={1.8}
            strokeLinecap="round"
            opacity={rimColor === K.rimWarm ? 0.48 : 0.32}
          />
        )}
      </g>
    </g>
  );
};

/** Draws a math-constructed Loomis head with warm almond eyes & soft flush hair rim matching Shot01. */
const ProceduralHead: React.FC<{
  readonly hd: LoomisHeadData;
  readonly view: BodyView;
  readonly clipId: string;
}> = ({ hd, view, clipId }) => {
  const { H, sphereR, sphereCenter } = hd;
  const sr = sphereR;
  const hairClipId = `${clipId}-hair`;

  const drawEye = (e: { cx: number; cy: number; rx: number; ry: number }, lookX: number) => {
    if (view === "side") {
      return (
        <g transform={`translate(${e.cx} ${e.cy})`}>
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
      );
    }

    // Warm almond eye with heavier upper lid covering top of iris (matches Shot01 expressiveness!)
    return (
      <g transform={`translate(${e.cx} ${e.cy})`}>
        <path
          d={`M ${-e.rx} 1 C ${-e.rx * 0.5} ${-e.ry * 1.08}, ${e.rx * 0.5} ${-e.ry * 1.08}, ${e.rx} 0.5 C ${e.rx * 0.5} ${e.ry * 0.88}, ${-e.rx * 0.5} ${e.ry * 0.92}, ${-e.rx} 1 Z`}
          fill={K.sclera}
        />
        <circle cx={lookX} cy={0.8} r={e.ry * 0.76} fill={K.iris} />
        <circle cx={lookX} cy={0.8} r={e.ry * 0.4} fill={K.pupil} />
        <circle cx={lookX + e.ry * 0.24} cy={-e.ry * 0.14} r={e.ry * 0.22} fill="#FFF8EA" />
        {/* Warm rounded upper lash lid slightly overlapping iris top so he looks relaxed, not staring */}
        <path
          d={`M ${-e.rx * 1.08} 1 C ${-e.rx * 0.5} ${-e.ry * 1.24}, ${e.rx * 0.52} ${-e.ry * 1.24}, ${e.rx * 1.08} 0 C ${e.rx * 0.5} ${-e.ry * 0.56}, ${-e.rx * 0.5} ${-e.ry * 0.56}, ${-e.rx * 1.08} 1 Z`}
          fill={K.hair}
        />
      </g>
    );
  };

  // Rounded occipital back skull on Side view (zero pointed back hump, zero pale nape step!)
  const hairPts =
    view === "side"
      ? [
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
        ]
      : [
          { x: -sr * 0.92, y: hd.browY + 0.08 * H },
          { x: -sr * 1.14, y: hd.hairlineY + 0.06 * H },
          { x: -sr * 1.08, y: sphereCenter.y - sr * 0.58 },
          { x: -sr * 0.8, y: sphereCenter.y - sr * 0.98 },
          { x: -sr * 0.34, y: sphereCenter.y - sr * 1.22 },
          { x: sr * 0.16, y: sphereCenter.y - sr * 1.26 },
          { x: sr * 0.64, y: sphereCenter.y - sr * 1.0 },
          { x: sr * 1.02, y: sphereCenter.y - sr * 0.58 },
          { x: sr * 1.1, y: hd.hairlineY + 0.06 * H },
          { x: sr * 0.9, y: hd.browY + 0.08 * H },
          { x: sr * 0.72, y: hd.hairlineY + 0.04 * H },
          { x: sr * 0.38, y: hd.hairlineY + 0.12 * H },
          { x: 0.02 * H, y: hd.hairlineY + 0.02 * H },
          { x: -sr * 0.36, y: hd.hairlineY + 0.11 * H },
          { x: -sr * 0.72, y: hd.hairlineY + 0.03 * H },
        ];
  const hairOuter = catmullRomPath(hairPts, true, 0.78);

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={hd.facePath} />
        </clipPath>
        <clipPath id={hairClipId}>
          <path d={hairOuter} />
        </clipPath>
      </defs>

      <circle
        cx={sphereCenter.x - (view === "side" ? 0.12 * H : 0)}
        cy={sphereCenter.y - 0.06 * H}
        r={sr * 1.04}
        fill={K.hair}
      />

      {view === "front" && (
        <>
          <ellipse cx={-hd.earCenter.x} cy={hd.earCenter.y} rx={hd.earR.rx} ry={hd.earR.ry} fill={K.skin} />
          <ellipse cx={hd.earCenter.x} cy={hd.earCenter.y} rx={hd.earR.rx} ry={hd.earR.ry} fill={K.skinNightShadow} />
        </>
      )}
      {view === "three-quarter" && (
        <ellipse cx={hd.earCenter.x} cy={hd.earCenter.y} rx={hd.earR.rx} ry={hd.earR.ry} fill={K.skinNightShadow} />
      )}

      <path d={hd.facePath} fill={K.skin} />

      <g clipPath={`url(#${clipId})`}>
        <path
          d={`M ${-H} ${-H} L ${hd.centerLineX - (view === "front" ? 0.05 * H : 0.14 * H)} ${-H} C ${hd.centerLineX - 0.12 * H} ${hd.browY}, ${hd.centerLineX - 0.14 * H} ${hd.noseBaseY}, ${hd.centerLineX - 0.02 * H} ${hd.chinY + 0.1 * H} L ${-H} ${hd.chinY + 0.1 * H} Z`}
          fill={K.skinNightShadow}
          opacity={view === "side" ? 0.28 : 0.44}
        />
        <rect x={-H} y={-H} width={2 * H} height={hd.hairlineY + 0.12 * H + H} fill={K.skinNightDeep} opacity={0.28} />

        {hd.leftEye && drawEye(hd.leftEye, view === "front" ? 0 : 1.8)}
        {hd.rightEye && drawEye(hd.rightEye, view === "front" ? 0 : 1.4)}

        {hd.browL && (
          <path
            d={`M ${hd.browL[0].x} ${hd.browL[0].y} Q ${hd.browL[1].x} ${hd.browL[1].y} ${hd.browL[2].x} ${hd.browL[2].y}`}
            fill="none"
            stroke={K.hair}
            strokeWidth={0.035 * H}
            strokeLinecap="round"
          />
        )}
        {hd.browR && (
          <path
            d={`M ${hd.browR[0].x} ${hd.browR[0].y} Q ${hd.browR[1].x} ${hd.browR[1].y} ${hd.browR[2].x} ${hd.browR[2].y}`}
            fill="none"
            stroke={K.hair}
            strokeWidth={0.033 * H}
            strokeLinecap="round"
          />
        )}

        {/* Soft rounded nose shadow plane (no sharp brown triangle sticker!) */}
        {view !== "side" && (
          <>
            <path
              d={`M ${hd.noseTip.x - 0.015 * H} ${hd.eyeY + 0.06 * H} Q ${hd.noseTip.x + 0.03 * H} ${hd.noseTip.y - 0.02 * H} ${hd.noseTip.x + 0.015 * H} ${hd.noseTip.y} Q ${hd.noseTip.x - 0.015 * H} ${hd.noseTip.y + 0.025 * H} ${hd.noseTip.x - 0.04 * H} ${hd.noseTip.y} Z`}
              fill={K.skinNightShadow}
              opacity={0.48}
            />
            <path
              d={`M ${hd.noseTip.x - 0.028 * H} ${hd.noseTip.y + 0.008 * H} Q ${hd.noseTip.x} ${hd.noseTip.y + 0.022 * H} ${hd.noseTip.x + 0.02 * H} ${hd.noseTip.y + 0.004 * H}`}
              fill="none"
              stroke={K.skinCrease}
              strokeWidth={1.6}
              strokeLinecap="round"
              opacity={0.46}
            />
          </>
        )}

        {view === "side" ? (
          <path
            d={`M ${hd.mouthCenter.x - 0.075 * H} ${hd.mouthCenter.y + 0.01 * H} Q ${hd.mouthCenter.x - 0.01 * H} ${hd.mouthCenter.y + 0.015 * H} ${hd.mouthCenter.x + 0.02 * H} ${hd.mouthCenter.y}`}
            fill="none"
            stroke={K.skinCrease}
            strokeWidth={1.9}
            strokeLinecap="round"
          />
        ) : (
          <path
            d={`M ${hd.mouthCenter.x - 0.088 * H} ${hd.mouthCenter.y} Q ${hd.mouthCenter.x} ${hd.mouthCenter.y + 0.044 * H} ${hd.mouthCenter.x + 0.088 * H} ${hd.mouthCenter.y - 0.008 * H}`}
            fill="none"
            stroke={K.skinCrease}
            strokeWidth={2.0}
            strokeLinecap="round"
          />
        )}
      </g>

      {view === "side" && (
        <g>
          <ellipse cx={hd.earCenter.x} cy={hd.earCenter.y} rx={hd.earR.rx} ry={hd.earR.ry} fill={K.skin} />
          <path
            d={`M ${hd.earCenter.x - hd.earR.rx * 0.2} ${hd.earCenter.y - hd.earR.ry * 0.45} Q ${hd.earCenter.x - hd.earR.rx * 0.55} ${hd.earCenter.y} ${hd.earCenter.x} ${hd.earCenter.y + hd.earR.ry * 0.42}`}
            fill="none"
            stroke={K.skinNightDeep}
            strokeWidth={1.8}
            strokeLinecap="round"
            opacity={0.56}
          />
        </g>
      )}

      {/* Layered tufted hair + subtle curved interior strands & soft flush crown rims (ZERO stiff diagonal stick!) */}
      <path d={hairOuter} fill={K.hair} />
      <g clipPath={`url(#${hairClipId})`}>
        <path
          d={`M ${sphereCenter.x - sr * 0.72} ${sphereCenter.y - sr * 0.44} Q ${sphereCenter.x - sr * 0.04} ${sphereCenter.y - sr * 0.92} ${sphereCenter.x + sr * 0.56} ${sphereCenter.y - sr * 0.56}`}
          fill="none"
          stroke={K.hairStrandNight}
          strokeWidth={1.7}
          strokeLinecap="round"
          opacity={0.72}
        />
        <path
          d={`M ${sphereCenter.x - sr * 0.56} ${sphereCenter.y - sr * 0.26} Q ${sphereCenter.x + sr * 0.02} ${sphereCenter.y - sr * 0.68} ${sphereCenter.x + sr * 0.58} ${sphereCenter.y - sr * 0.36}`}
          fill="none"
          stroke={K.hairStrandNight}
          strokeWidth={1.4}
          strokeLinecap="round"
          opacity={0.62}
        />
        {/* Ultra-soft curved crown rims hugging rounded hair contour (no diagonal chord!) */}
        <path
          d={
            view === "side"
              ? catmullRomPath(hairPts.slice(5, 8), false, 0.78)
              : catmullRomPath(hairPts.slice(5, 9), false, 0.78)
          }
          fill="none"
          stroke={K.rimWarm}
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={0.58}
        />
        <path
          d={
            view === "side"
              ? catmullRomPath(hairPts.slice(2, 5), false, 0.78)
              : catmullRomPath(hairPts.slice(2, 5), false, 0.78)
          }
          fill="none"
          stroke={K.rimCool}
          strokeWidth={2.0}
          strokeLinecap="round"
          opacity={0.44}
        />
      </g>
    </g>
  );
};

/** Optional construction wireframe overlay displaying Loomis sphere, thirds, bone chains, and landmarks. */
const BodyWireframe: React.FC<{
  readonly b: LoomisBodyData;
  readonly hd: LoomisHeadData;
}> = ({ b, hd }) => {
  const drawChain = (st: readonly EnvelopeStation[], col: string) => (
    <g>
      <polyline points={st.map((s) => `${s.pos.x},${s.pos.y}`).join(" ")} fill="none" stroke={col} strokeWidth={2.0} />
      {st.map((s, i) => (
        <circle key={i} cx={s.pos.x} cy={s.pos.y} r={3.2} fill={col} stroke="#0b101e" strokeWidth={1} />
      ))}
    </g>
  );

  return (
    <g pointerEvents="none" opacity={0.9}>
      <path d={catmullRomPath(b.torsoPts, true, 0.82)} fill="none" stroke="#6bc5ff" strokeWidth={1.5} strokeDasharray="5 4" />
      {drawChain(b.leftArm, "#56e39f")}
      {drawChain(b.rightArm, "#56e39f")}
      {drawChain(b.leftLeg, "#ffd166")}
      {drawChain(b.rightLeg, "#ffd166")}
      <g transform={`translate(${b.headCenter.x} ${b.headCenter.y})`}>
        <circle cx={hd.sphereCenter.x} cy={hd.sphereCenter.y} r={hd.sphereR} fill="none" stroke="#6bc5ff" strokeWidth={1.5} />
        {hd.sideSlice && (
          <ellipse cx={hd.sideSlice.cx} cy={hd.sideSlice.cy} rx={hd.sideSlice.rx} ry={hd.sideSlice.ry} fill="none" stroke="#ff9f43" strokeWidth={1.4} strokeDasharray="4 3" />
        )}
        {[hd.hairlineY, hd.browY, hd.noseBaseY, hd.chinY].map((ly, i) => (
          <line key={i} x1={-b.H * 0.48} y1={ly} x2={b.H * 0.48} y2={ly} stroke="#ff6b6b" strokeWidth={1.1} strokeDasharray="3 3" />
        ))}
        <line x1={hd.centerLineX} y1={-b.H * 0.56} x2={hd.centerLineX} y2={hd.chinY} stroke="#56e39f" strokeWidth={1.4} />
      </g>
    </g>
  );
};

/** Full-body procedural Loomis Karthik (Front, 3/4, or Side) with optional wireframe proof. */
export const KarthikLoomisFigure: React.FC<{
  readonly view: BodyView;
  readonly H?: number;
  readonly showWireframe?: boolean;
  readonly idPrefix?: string;
}> = ({ view, H = 96, showWireframe = false, idPrefix = "lm" }) => {
  const b = buildLoomisBody(H, view);
  const hd = buildLoomisHead(H, view);
  const torsoD = catmullRomPath(b.torsoPts, true, 0.78);
  const shirtClipId = `${idPrefix}-${view}-shirt`;

  // Natural neck with slight forward cervical slant in Side view (zero pipe!)
  const neckW = view === "side" ? 0.14 * H : 0.16 * H;
  const neckTopX = b.headCenter.x - (view === "side" ? 0.04 * H : 0);
  const neckBotX = view === "side" ? -0.02 * H : b.headCenter.x;
  const neckEnv = buildBoneEnvelope(
    [
      { pos: { x: neckTopX, y: b.landmarks.chin - 0.18 * H }, rL: neckW, rR: neckW },
      { pos: { x: neckBotX, y: b.landmarks.shoulder + 0.08 * H }, rL: neckW * 1.18, rR: neckW * 1.18 },
    ],
    true,
    false,
    0.8,
  );

  const hipHalfW = b.hipW * 0.5;
  const hemY = b.landmarks.crotch - 0.15 * H;
  // Perspective torso centerline shift! On 3/4 VIEW, collar, placket, buttons & pocket shift RIGHT along ribcage!
  const torsoCX = view === "three-quarter" ? 0.14 * H : view === "front" ? 0.01 * H : 0;
  const headTilt = view === "front" ? -1.4 : view === "three-quarter" ? 2.0 : 0.8;

  return (
    <g>
      <defs>
        <clipPath id={shirtClipId}>
          <path d={torsoD} />
        </clipPath>
      </defs>

      <ellipse cx={0} cy={4} rx={b.hipW * 0.62} ry={10} fill="#070B16" opacity={0.5} />

      {/* Far arm behind torso in 3/4 */}
      {view === "three-quarter" && (
        <ProceduralArm
          stations={b.rightArm}
          H={H}
          shoulderTopY={b.landmarks.shoulder}
          rimColor={K.rimWarm}
          rimSide="right"
          clipId={`${idPrefix}-${view}-ra`}
          thumbDir={-1}
          view={view}
          shaded
        />
      )}

      {/* Rounded crossbody satchel properly hung on the HIP (zero butt-tail in Side view!) */}
      {view !== "side" && (
        <g transform={`translate(${hipHalfW * 0.96} ${hemY + 0.34 * H}) rotate(4)`}>
          <rect x={-0.24 * H} y={-0.28 * H} width={0.48 * H} height={0.54 * H} rx={0.1 * H} fill={K.bagShadow} />
          <rect x={-0.21 * H} y={-0.3 * H} width={0.44 * H} height={0.5 * H} rx={0.09 * H} fill={K.bag} />
          <path d={`M ${-0.21 * H} ${-0.1 * H} Q 0 0 ${0.23 * H} ${-0.1 * H}`} fill="none" stroke={K.bagShadow} strokeWidth={2.0} />
          <rect x={-0.03 * H} y={-0.02 * H} width={0.06 * H} height={0.1 * H} rx={0.02 * H} fill={K.brass} />
        </g>
      )}

      {/* Legs (back sneaker naturally behind heel on Side view — zero protruding far toe!) */}
      <ProceduralLeg
        stations={b.rightLeg}
        H={H}
        view={view}
        clipId={`${idPrefix}-${view}-rl`}
        rimColor={view === "side" ? undefined : K.rimWarm}
        rimSide="right"
        shaded={view !== "front"}
        shoeOffsetX={0}
      />
      <ProceduralLeg
        stations={b.leftLeg}
        H={H}
        view={view}
        clipId={`${idPrefix}-${view}-ll`}
        rimColor={view === "front" ? K.rimCool : K.rimWarm}
        rimSide={view === "front" ? "left" : "right"}
        flipShoe={view === "front"}
        shoeOffsetX={0}
      />

      {/* Pelvis bridge with subtle hip/groin drag folds (no flat shelf box!) */}
      <path
        d={`M ${-hipHalfW} ${hemY - 0.06 * H} L ${hipHalfW} ${hemY - 0.06 * H} L ${hipHalfW * 0.96} ${b.landmarks.crotch + 0.08 * H} Q ${torsoCX} ${b.landmarks.crotch - 0.02 * H} ${-hipHalfW * 0.96} ${b.landmarks.crotch + 0.08 * H} Z`}
        fill={K.trousers}
      />
      {view !== "side" && (
        <path
          d={`M ${torsoCX - 0.18 * H} ${hemY + 0.08 * H} Q ${torsoCX - 0.06 * H} ${b.landmarks.crotch - 0.04 * H} ${torsoCX} ${b.landmarks.crotch - 0.01 * H} Q ${torsoCX + 0.06 * H} ${b.landmarks.crotch - 0.04 * H} ${torsoCX + 0.18 * H} ${hemY + 0.08 * H}`}
          fill="none"
          stroke={K.trouserShadow}
          strokeWidth={1.8}
          strokeLinecap="round"
          opacity={0.55}
        />
      )}

      {/* Neck with curved U-shaped under-chin shadow */}
      <path d={neckEnv.d} fill={K.skin} />
      <path
        d={`M ${neckTopX - neckW * 1.02} ${b.landmarks.chin - 0.1 * H} L ${neckTopX + neckW * 1.02} ${b.landmarks.chin - 0.1 * H} L ${neckTopX + neckW * 1.02} ${b.landmarks.chin + 0.06 * H} Q ${neckTopX} ${b.landmarks.chin + 0.18 * H} ${neckTopX - neckW * 1.02} ${b.landmarks.chin + 0.06 * H} Z`}
        fill={K.skinNightDeep}
        opacity={0.44}
      />

      {/* Straighter men's casual shirt torso + clipped shadows, pocket, buttons & sling strap */}
      <path d={torsoD} fill={K.shirt} />
      <g clipPath={`url(#${shirtClipId})`}>
        {/* Cool left torso shadow */}
        <path
          d={`M ${-H} ${b.landmarks.shoulder - 0.3 * H} L ${-0.06 * H} ${b.landmarks.shoulder - 0.3 * H} L ${-0.08 * H} ${hemY + 0.2 * H} L ${-H} ${hemY + 0.2 * H} Z`}
          fill={K.shirtShadow}
          opacity={0.58}
        />
        {view !== "side" && (
          <>
            {/* Shifted V-neck tee, placket, buttons & breast pocket matching 3/4 chest perspective! */}
            <path
              d={`M ${torsoCX - 0.2 * H} ${b.landmarks.shoulder - 0.14 * H} L ${torsoCX} ${b.landmarks.shoulder + 0.28 * H} L ${torsoCX + 0.2 * H} ${b.landmarks.shoulder - 0.14 * H} Z`}
              fill={K.undershirt}
            />
            <line x1={torsoCX} y1={b.landmarks.shoulder + 0.28 * H} x2={torsoCX + (view === "three-quarter" ? 0.02 * H : 0)} y2={hemY + 0.1 * H} stroke={K.shirtFold} strokeWidth={1.6} opacity={0.48} />
            {[0.58, 1.04, 1.5, 1.96].map((u) => (
              <circle key={u} cx={torsoCX + 0.03 * H} cy={b.landmarks.shoulder + u * H} r={0.026 * H} fill="#F5D384" />
            ))}
            {/* Breast pocket shifted proportionally onto 3/4 chest */}
            <path
              d={`M ${torsoCX + 0.17 * H} ${b.landmarks.chest + 0.04 * H} L ${torsoCX + (view === "three-quarter" ? 0.44 : 0.5) * H} ${b.landmarks.chest + 0.04 * H} L ${torsoCX + (view === "three-quarter" ? 0.44 : 0.5) * H} ${b.landmarks.chest + 0.4 * H} Q ${torsoCX + (view === "three-quarter" ? 0.305 : 0.335) * H} ${b.landmarks.chest + 0.48 * H} ${torsoCX + 0.17 * H} ${b.landmarks.chest + 0.4 * H} Z`}
              fill={K.shirtShadow}
              opacity={0.32}
            />
            <path
              d={`M ${torsoCX + 0.17 * H} ${b.landmarks.chest + 0.04 * H} L ${torsoCX + (view === "three-quarter" ? 0.44 : 0.5) * H} ${b.landmarks.chest + 0.04 * H} L ${torsoCX + (view === "three-quarter" ? 0.44 : 0.5) * H} ${b.landmarks.chest + 0.4 * H} Q ${torsoCX + (view === "three-quarter" ? 0.305 : 0.335) * H} ${b.landmarks.chest + 0.48 * H} ${torsoCX + 0.17 * H} ${b.landmarks.chest + 0.4 * H} Z`}
              fill="none"
              stroke={K.shirtFold}
              strokeWidth={1.4}
              opacity={0.5}
            />
            {/* Crossbody sling strap running cleanly from shoulder seam down to bag top */}
            <path
              d={`M ${-0.64 * H} ${b.landmarks.shoulder - 0.1 * H} L ${hipHalfW * 1.12} ${hemY + 0.08 * H} L ${hipHalfW * 0.88} ${hemY + 0.14 * H} L ${-0.82 * H} ${b.landmarks.shoulder - 0.02 * H} Z`}
              fill={K.bag}
            />
          </>
        )}
        {view === "side" && (
          /* Diagonal strap running naturally from shoulder collar to rear-hip satchel (not a vertical suspender!) */
          <path
            d={`M ${0.1 * H} ${b.landmarks.shoulder - 0.06 * H} L ${-0.14 * H} ${hemY + 0.1 * H} L ${-0.28 * H} ${hemY + 0.1 * H} L ${-0.02 * H} ${b.landmarks.shoulder - 0.06 * H} Z`}
            fill={K.bag}
          />
        )}
      </g>

      {/* Clean crisp shirt hem cast shadow onto trousers */}
      <line x1={-hipHalfW * 0.94} y1={hemY + 0.03 * H} x2={hipHalfW * 0.94} y2={hemY + 0.03 * H} stroke="#0B1120" strokeWidth={0.07 * H} opacity={0.32} />

      {/* Open collar flaps aligned strictly to torsoCX (wraps cleanly around neck cylinder on Side!) */}
      {view !== "side" ? (
        <>
          <path d={`M ${torsoCX - 0.18 * H} ${b.landmarks.shoulder - 0.12 * H} L ${torsoCX - 0.44 * H} ${b.landmarks.shoulder + 0.12 * H} L ${torsoCX - 0.1 * H} ${b.landmarks.shoulder + 0.24 * H} Z`} fill={K.shirtShadow} />
          <path d={`M ${torsoCX - 0.18 * H} ${b.landmarks.shoulder - 0.12 * H} L ${torsoCX - 0.4 * H} ${b.landmarks.shoulder + 0.08 * H} L ${torsoCX - 0.11 * H} ${b.landmarks.shoulder + 0.2 * H} Z`} fill={K.shirt} />
          <path d={`M ${torsoCX + 0.18 * H} ${b.landmarks.shoulder - 0.12 * H} L ${torsoCX + (view === "three-quarter" ? 0.36 : 0.44) * H} ${b.landmarks.shoulder + 0.12 * H} L ${torsoCX + 0.1 * H} ${b.landmarks.shoulder + 0.24 * H} Z`} fill={K.shirtLit} opacity={0.92} />
        </>
      ) : (
        <path
          d={`M ${-0.18 * H} ${b.landmarks.shoulder - 0.12 * H} C ${-0.08 * H} ${b.landmarks.shoulder - 0.08 * H}, ${0.06 * H} ${b.landmarks.shoulder - 0.08 * H}, ${0.14 * H} ${b.landmarks.shoulder + 0.02 * H} L ${0.22 * H} ${b.landmarks.shoulder + 0.16 * H} L ${-0.12 * H} ${b.landmarks.shoulder + 0.08 * H} Z`}
          fill={K.shirtLit}
        />
      )}

      {/* Side-mounted leather satchel behind the hanging hand/wrist so both read crisply with ZERO mud! */}
      {view === "side" && (
        <g transform={`translate(${-0.24 * H} ${hemY + 0.36 * H}) rotate(4)`}>
          <rect x={-0.24 * H} y={-0.26 * H} width={0.48 * H} height={0.54 * H} rx={0.1 * H} fill={K.bagShadow} />
          <rect x={-0.21 * H} y={-0.28 * H} width={0.44 * H} height={0.5 * H} rx={0.09 * H} fill={K.bag} />
          <path d={`M ${-0.21 * H} ${-0.08 * H} Q 0 0.02 ${0.23 * H} ${-0.08 * H}`} fill="none" stroke={K.bagShadow} strokeWidth={2.0} />
          <rect x={-0.03 * H} y={0} width={0.07 * H} height={0.1 * H} rx={0.02 * H} fill={K.brass} />
        </g>
      )}

      {/* Near arms */}
      {view === "front" && (
        <>
          <ProceduralArm
            stations={b.leftArm}
            H={H}
            shoulderTopY={b.landmarks.shoulder}
            rimColor={K.rimCool}
            rimSide="left"
            clipId={`${idPrefix}-${view}-la`}
            thumbDir={1}
            view={view}
          />
          <ProceduralArm
            stations={b.rightArm}
            H={H}
            shoulderTopY={b.landmarks.shoulder}
            rimColor={K.rimWarm}
            rimSide="right"
            clipId={`${idPrefix}-${view}-ra`}
            thumbDir={-1}
            view={view}
          />
        </>
      )}
      {view === "three-quarter" && (
        <ProceduralArm
          stations={b.leftArm}
          H={H}
          shoulderTopY={b.landmarks.shoulder}
          rimColor={K.rimCool}
          rimSide="left"
          clipId={`${idPrefix}-${view}-la`}
          thumbDir={1}
          view={view}
        />
      )}
      {view === "side" && (
        <ProceduralArm
          stations={b.leftArm}
          H={H}
          shoulderTopY={b.landmarks.shoulder}
          rimColor={K.rimWarm}
          rimSide="right"
          clipId={`${idPrefix}-${view}-la`}
          view={view}
        />
      )}

      {/* Loomis Head with subtle relaxed personality tilt */}
      <g transform={`translate(${b.headCenter.x} ${b.headCenter.y}) rotate(${headTilt})`}>
        <ProceduralHead hd={hd} view={view} clipId={`${idPrefix}-${view}-hd`} />
      </g>

      {showWireframe && <BodyWireframe b={b} hd={hd} />}
    </g>
  );
};

/** 8-card Hand Proof Sheet (Top row: clean finished lineless; Bottom row: wireframe bone/arch proof). */
export const KarthikHandsProofSheet: React.FC = () => {
  const specs = [
    { x: 185, yOff: 68, label: "RIGHT PALM (50/50)", render: (wf: boolean) => <KarthikPalmOpen scale={0.92} showWireframe={wf} /> },
    { x: 525, yOff: 68, label: "RIGHT BACK (DORSAL)", render: (wf: boolean) => <KarthikHandBack scale={0.92} showWireframe={wf} /> },
    { x: 855, yOff: 78, label: "RELAXED HANG (SIDE)", render: (wf: boolean) => <KarthikHandRelaxedSide scale={0.96} showWireframe={wf} /> },
    { x: 1185, yOff: 98, label: "PALM-SIDE GRIP / FIST", render: (wf: boolean) => <KarthikHandGrip scale={1.14} showWireframe={wf} /> },
  ];

  return (
    <g>
      {specs.map((c, i) => (
        <g key={`f-${i}`}>
          <rect x={c.x - 148} y={24} width={296} height={310} rx={12} fill="#141B30" stroke="#243050" strokeWidth={1.5} />
          <g transform={`translate(${c.x} ${c.yOff})`}>{c.render(false)}</g>
          <text x={c.x} y={316} textAnchor="middle" fontFamily="Segoe UI, sans-serif" fontSize={12.5} fontWeight={700} fill="#eef2fa" letterSpacing={0.8}>
            {c.label}
          </text>
        </g>
      ))}
      {specs.map((c, i) => (
        <g key={`w-${i}`}>
          <rect x={c.x - 148} y={356} width={296} height={310} rx={12} fill="#101728" stroke="#263354" strokeWidth={1.5} />
          <g transform={`translate(${c.x} ${c.yOff + 332})`}>{c.render(true)}</g>
          <text x={c.x} y={648} textAnchor="middle" fontFamily="Consolas, monospace" fontSize={11.5} fill="#56e39f">
            {`${c.label} · WIREFRAME`}
          </text>
        </g>
      ))}
    </g>
  );
};
