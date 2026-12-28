import React from "react";
import { KARTHIK_COLORS as K } from "../../style/bible";
import {
  buildBoneEnvelope,
  buildHandSkeleton,
  catmullRomPath,
  vLerp,
} from "../../rig/anatomyMath";

export type HandViewProps = {
  readonly scale?: number;
  readonly rimWarmOpacity?: number;
  readonly showWireframe?: boolean;
};

/** Renders subtle mathematical bone/arch wireframe directly over a hand for proof inspection. */
const HandWireframe: React.FC<{
  readonly h: ReturnType<typeof buildHandSkeleton>;
}> = ({ h }) => (
  <g pointerEvents="none">
    <line
      x1={-h.palmLen * 0.74}
      y1={h.palmLen}
      x2={h.palmLen * 0.74}
      y2={h.palmLen}
      stroke="#ff6b6b"
      strokeWidth={1.4}
      strokeDasharray="4 4"
      opacity={0.85}
    />
    <path
      d={catmullRomPath(h.knuckleArchPts, false, 0.9)}
      fill="none"
      stroke="#ffd166"
      strokeWidth={2}
    />
    {h.fingers.map((f) => (
      <g key={f.name}>
        <line
          x1={f.cmc.x}
          y1={f.cmc.y}
          x2={f.mcp.x}
          y2={f.mcp.y}
          stroke="#6bc5ff"
          strokeWidth={1.6}
          strokeDasharray="3 3"
          opacity={0.85}
        />
        <polyline
          points={`${f.mcp.x},${f.mcp.y} ${f.pip.x},${f.pip.y} ${f.dip.x},${f.dip.y} ${f.tip.x},${f.tip.y}`}
          fill="none"
          stroke="#56e39f"
          strokeWidth={1.8}
        />
        {[f.cmc, f.mcp, f.pip, f.dip, f.tip].map((pt, i) => (
          <circle
            key={i}
            cx={pt.x}
            cy={pt.y}
            r={i === 1 ? 3.8 : 2.5}
            fill={i === 1 ? "#ffd166" : "#56e39f"}
            stroke="#0b101e"
            strokeWidth={0.9}
          />
        ))}
      </g>
    ))}
  </g>
);

/** 1. Right Hand — Inner Palm Open (thumb on +X RIGHT, 50/50 rule, broad thumb web, soft creases). */
export const KarthikPalmOpen: React.FC<HandViewProps> = ({
  scale = 1,
  rimWarmOpacity = 0.85,
  showWireframe = false,
}) => {
  const h = buildHandSkeleton(214, 0.68, 1);
  const [thumb, idx, mid, ring, pinky] = h.fingers;
  const clipId = "kp-palm-clip";

  return (
    <g transform={`scale(${scale})`}>
      <defs>
        <clipPath id={clipId}>
          <path d={h.palmPath} />
        </clipPath>
      </defs>

      {/* Seamless flat skin pass */}
      <path d={pinky.d} fill={K.skin} />
      <path d={ring.d} fill={K.skin} />
      <path d={mid.d} fill={K.skin} />
      <path d={idx.d} fill={K.skin} />
      <path d={h.webbingPath} fill={K.skin} />
      <path d={h.thumbWebPath} fill={K.skin} />
      <path d={h.palmPath} fill={K.skin} />
      <path d={h.thenarPath} fill={K.skin} />
      <path d={thumb.d} fill={K.skin} />

      {/* Curved hypothenar pad shadow strictly clipped inside palm (zero ruler stripe!) */}
      <g clipPath={`url(#${clipId})`}>
        <path d={h.hypothenarShadowPath} fill={K.skinNightShadow} opacity={0.34} />
      </g>

      {/* Soft tapered webbing shadow wedges cleanly seated at finger splits (zero floating eyelashes!) */}
      <g fill={K.skinNightShadow} opacity={0.42}>
        {[
          [idx, mid],
          [mid, ring],
          [ring, pinky],
        ].map(([a, b], i) => {
          const midPt = vLerp(a.mcp, b.mcp, 0.5);
          return (
            <path
              key={i}
              d={`M ${midPt.x - 1.5} ${midPt.y + 4} Q ${midPt.x} ${midPt.y + 20} ${midPt.x + 1.5} ${midPt.y + 4} Z`}
            />
          );
        })}
      </g>

      {/* Organic curved palmar creases (softer & gentler than sketchy straight lines!) */}
      <g fill="none" stroke={K.skinCrease} strokeWidth={1.35} strokeLinecap="round" opacity={0.28}>
        {/* Life line sweeping warmly around thenar mound */}
        <path
          d={`M ${h.wristW * 0.08} ${h.palmLen * 0.22} C ${-h.wristW * 0.08} ${h.palmLen * 0.4}, ${-h.wristW * 0.04} ${h.palmLen * 0.68}, ${idx.mcp.x - 14} ${idx.mcp.y - 10}`}
        />
        {/* Gentle distal palmar (heart) crease */}
        <path
          d={`M ${pinky.mcp.x - 2} ${pinky.mcp.y - 14} Q ${mid.mcp.x} ${mid.mcp.y - 26} ${idx.mcp.x - 2} ${idx.mcp.y - 26}`}
        />
        {/* Delicate PIP & DIP joint creases */}
        {[idx, mid, ring, pinky].map((f) => (
          <React.Fragment key={f.name}>
            <line x1={f.pip.x - f.baseR * 0.4} y1={f.pip.y} x2={f.pip.x + f.baseR * 0.4} y2={f.pip.y} />
            <line x1={f.dip.x - f.baseR * 0.34} y1={f.dip.y} x2={f.dip.x + f.baseR * 0.34} y2={f.dip.y} />
          </React.Fragment>
        ))}
        <line
          x1={thumb.pip.x - thumb.baseR * 0.36}
          y1={thumb.pip.y + 3}
          x2={thumb.pip.x + thumb.baseR * 0.36}
          y2={thumb.pip.y - 2}
        />
      </g>

      {/* Warm rim kissing outer curved thumb edge */}
      <path
        d={catmullRomPath(thumb.rightPts.slice(1), false, 0.85)}
        fill="none"
        stroke={K.rimWarm}
        strokeWidth={2.0}
        strokeLinecap="round"
        opacity={rimWarmOpacity}
      />

      {showWireframe && <HandWireframe h={h} />}
    </g>
  );
};

/**
 * 2. SAME Right Hand — Back / Dorsal View!
 *    Flipped horizontally (`thumbSide = -1`) so the thumb is strictly on the LEFT (-X)!
 *    Thumbnail is angled sideways along the outer radial edge (NOT pasted flat front!).
 */
export const KarthikHandBack: React.FC<HandViewProps> = ({
  scale = 1,
  rimWarmOpacity = 0.8,
  showWireframe = false,
}) => {
  const h = buildHandSkeleton(214, 0.62, -1); // -1 = thumb strictly on LEFT (-X)!
  const [thumb, idx, mid, ring, pinky] = h.fingers;
  const clipId = "kb-dorsal-clip";

  return (
    <g transform={`scale(${scale})`}>
      <defs>
        <clipPath id={clipId}>
          <path d={h.palmPath} />
        </clipPath>
      </defs>

      {[pinky, ring, mid, idx].map((f) => (
        <path key={f.name} d={f.d} fill={K.skin} />
      ))}
      <path d={h.webbingPath} fill={K.skin} />
      <path d={h.thumbWebPath} fill={K.skin} />
      <path d={h.palmPath} fill={K.skin} />
      <path d={thumb.d} fill={K.skin} />

      {/* Curved shadow on pinky side (+X on flipped dorsal right hand!) */}
      <g clipPath={`url(#${clipId})`}>
        <path d={h.hypothenarShadowPath} fill={K.skinNightShadow} opacity={0.32} />
      </g>

      {/* Soft subtle extensor tendons (tapered low-opacity hints, no sharp broomsticks!) */}
      <g fill="none" stroke={K.skinNightShadow} strokeWidth={1.6} strokeLinecap="round" opacity={0.22}>
        {[idx, mid, ring, pinky].map((f) => {
          const start = vLerp(f.cmc, f.mcp, 0.32);
          const end = vLerp(f.cmc, f.mcp, 0.86);
          return <line key={f.name} x1={start.x} y1={start.y} x2={end.x} y2={end.y} />;
        })}
      </g>

      {/* Centered oval nails on 4 dorsal fingertips */}
      {[pinky, ring, mid, idx].map((f) => {
        const nailC = vLerp(f.dip, f.tip, 0.56);
        return (
          <ellipse
            key={f.name}
            cx={nailC.x}
            cy={nailC.y}
            rx={f.baseR * 0.43}
            ry={f.baseR * 0.56}
            fill={K.nail}
            opacity={0.78}
          />
        );
      })}
      {/* Thumb nail rotated ~45° sideways along outer radial edge (-X)! */}
      <ellipse
        cx={thumb.tip.x - thumb.baseR * 0.48}
        cy={thumb.tip.y - 3}
        rx={thumb.baseR * 0.24}
        ry={thumb.baseR * 0.52}
        transform={`rotate(-12 ${thumb.tip.x - thumb.baseR * 0.48} ${thumb.tip.y - 3})`}
        fill={K.nail}
        opacity={0.8}
      />

      {/* Centered soft MCP knuckle planes */}
      <g fill={K.skinLit} opacity={0.28}>
        {[idx, mid, ring, pinky].map((f) => (
          <ellipse key={f.name} cx={f.mcp.x} cy={f.mcp.y - 1} rx={f.baseR * 0.68} ry={f.baseR * 0.38} />
        ))}
      </g>

      {/* Warm rim hugging index/pinky outer side facing light (+X) */}
      <path
        d={catmullRomPath(pinky.rightPts.slice(1), false, 0.85)}
        fill="none"
        stroke={K.rimWarm}
        strokeWidth={1.9}
        strokeLinecap="round"
        opacity={rimWarmOpacity}
      />

      {showWireframe && <HandWireframe h={h} />}
    </g>
  );
};

/**
 * 3. Relaxed Hanging Side Hand (Character facing RIGHT +X, PALM facing INWARD toward his thigh!).
 *    Shows the OUTER / DORSAL-RADIAL side of the right hand hanging naturally straight down:
 *    - Thumb rests straight downward along the front (+X) thigh edge (NOT sticking out forward!)
 *    - Back of hand / subtle knuckles sit along the rear (-X) edge
 *    - Fingers drape vertically downward close against the leg with only a gentle natural inward curve!
 */
export const KarthikHandRelaxedSide: React.FC<HandViewProps> = ({
  scale = 1,
  rimWarmOpacity = 0.72,
  showWireframe = false,
}) => {
  // Wrist -> smooth dorsal-radial outer contour hanging nearly vertically (NO forward duck-flipper!)
  const palmPts = [
    { x: -18, y: -12 },
    { x: 18, y: -12 },
    { x: 22, y: 24 },
    { x: 20, y: 74 },
    { x: 12, y: 98 },
    { x: -16, y: 98 },
    { x: -24, y: 58 }, // subtle dorsal knuckle curve on -X!
    { x: -21, y: 20 },
  ];

  // Fingers hang NATURALLY DOWNWARD along the leg (index closest/frontmost, subtle inward curl!)
  const middleF = buildBoneEnvelope(
    [
      { pos: { x: 2, y: 92 }, rL: 10.6, rR: 10.6 },
      { pos: { x: 2, y: 134 }, rL: 9.4, rR: 9.4 },
      { pos: { x: 0, y: 168 }, rL: 8.2, rR: 8.2 },
      { pos: { x: -2, y: 186 }, rL: 6.8, rR: 6.8 },
    ],
    true,
    true,
    0.85,
  );
  const ringF = buildBoneEnvelope(
    [
      { pos: { x: -8, y: 90 }, rL: 9.8, rR: 9.8 },
      { pos: { x: -9, y: 130 }, rL: 8.6, rR: 8.6 },
      { pos: { x: -10, y: 160 }, rL: 7.4, rR: 7.4 },
      { pos: { x: -11, y: 176 }, rL: 6.2, rR: 6.2 },
    ],
    true,
    true,
    0.85,
  );
  const indexF = buildBoneEnvelope(
    [
      { pos: { x: 9, y: 92 }, rL: 11.2, rR: 11.2 },
      { pos: { x: 11, y: 130 }, rL: 9.8, rR: 9.8 },
      { pos: { x: 10, y: 160 }, rL: 8.4, rR: 8.4 },
      { pos: { x: 8, y: 178 }, rL: 6.8, rR: 6.8 },
    ],
    true,
    true,
    0.85,
  );
  // Thumb rests softly DOWN along the front (+X) thigh edge — palm tucked inward toward leg!
  const thumbEnv = buildBoneEnvelope(
    [
      { pos: { x: 10, y: 26 }, rL: 12.2, rR: 11.6 },
      { pos: { x: 19, y: 58 }, rL: 10.6, rR: 10.2 },
      { pos: { x: 22, y: 84 }, rL: 8.8, rR: 8.4 },
      { pos: { x: 20, y: 104 }, rL: 7.2, rR: 7.2 },
    ],
    true,
    true,
    0.85,
  );

  return (
    <g transform={`scale(${scale})`}>
      {/* Farther shaded fingers peeking cleanly behind index along dorsal edge */}
      <path d={ringF.d} fill={K.skin} />
      <path d={ringF.d} fill={K.skinNightShadow} opacity={0.34} />
      <path d={middleF.d} fill={K.skin} />
      <path d={middleF.d} fill={K.skinNightShadow} opacity={0.2} />

      {/* Dorsal-radial outer hand surface */}
      <path d={catmullRomPath(palmPts, true, 0.78)} fill={K.skin} />
      {/* Subtle shadow on rear (-X) dorsal side */}
      <path
        d={catmullRomPath([palmPts[0], palmPts[7], palmPts[6], palmPts[5], { x: -4, y: 94 }, { x: -8, y: 24 }, { x: -6, y: -12 }], true, 0.78)}
        fill={K.skinNightShadow}
        opacity={0.26}
      />

      {/* Closest front-side index finger hanging naturally straight down */}
      <path d={indexF.d} fill={K.skin} />
      {/* Subtle dorsal knuckle ridge & outer fingernail hint -> IMMEDIATELY reads palm-facing-inward! */}
      <ellipse cx={-6} cy={90} rx={8} ry={4.6} fill={K.skinLit} opacity={0.28} />
      <path d="M 0 130 L 16 129" fill="none" stroke={K.skinCrease} strokeWidth={1.3} strokeLinecap="round" opacity={0.28} />
      <ellipse cx={5} cy={170} rx={3.6} ry={5.4} fill={K.nail} opacity={0.72} />

      {/* Thumb hugging forward edge downward (showing outer/back edge of thumb!) */}
      <path d={thumbEnv.d} fill={K.skin} />
      <ellipse cx={22} cy={98} rx={3.0} ry={4.8} fill={K.nail} opacity={0.74} />
      {/* Crisp warm rim kissing forward edge of thumb & index */}
      <path
        d={catmullRomPath(thumbEnv.rightPts.slice(1), false, 0.85)}
        fill="none"
        stroke={K.rimWarm}
        strokeWidth={1.8}
        strokeLinecap="round"
        opacity={rimWarmOpacity}
      />
      <path
        d={catmullRomPath(indexF.rightPts.slice(0, 3), false, 0.85)}
        fill="none"
        stroke={K.rimWarm}
        strokeWidth={1.6}
        strokeLinecap="round"
        opacity={rimWarmOpacity * 0.85}
      />

      {showWireframe && (
        <g pointerEvents="none">
          <polyline points="9,92 11,130 10,160 8,178" fill="none" stroke="#56e39f" strokeWidth={1.8} />
          <polyline points="2,92 2,134 0,168 -2,186" fill="none" stroke="#6bc5ff" strokeWidth={1.4} strokeDasharray="3 3" />
          <polyline points="-8,90 -9,130 -10,160 -11,176" fill="none" stroke="#ff9f43" strokeWidth={1.2} strokeDasharray="2 3" />
          <polyline points="10,26 19,58 22,84 20,104" fill="none" stroke="#ffd166" strokeWidth={1.8} />
          {[
            [9, 92], [11, 130], [10, 160], [8, 178],
            [10, 26], [19, 58], [22, 84], [20, 104],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={2.8} fill="#56e39f" stroke="#0b101e" strokeWidth={0.8} />
          ))}
        </g>
      )}
    </g>
  );
};

/**
 * 4. Locked Grip / Closed Fist (TRUE PALM-SIDE view, RIGHT hand — thumb on +X RIGHT!)
 *    NO Escher hybrid: we clearly see the rounded palm heel below, the 4 curled fingers
 *    folding DOWN from the top into the palm, and the thumb clamping across the MIDDLE
 *    phalanges of index + middle with sideways thumbnail at the tip!
 */
export const KarthikHandGrip: React.FC<HandViewProps> = ({
  scale = 1,
  rimWarmOpacity = 0.72,
  showWireframe = false,
}) => {
  // Wrist tapers gently into rounded palm heel & thenar/hypothenar cushions (palm facing viewer!)
  const palmHeelPts = [
    { x: -24, y: -14 },
    { x: 24, y: -14 },
    { x: 35, y: 18 },
    { x: 45, y: 66 },
    { x: 34, y: 112 },
    { x: 0, y: 120 },
    { x: -34, y: 110 },
    { x: -42, y: 64 },
    { x: -32, y: 18 },
  ];

  // 4 fingers folding DOWN from top MCP knuckles (y ≈ 114 -> 52) into the palm hollow!
  // Right (+X) = index (widest), Middle, Ring, Left (-X) = pinky (smallest!)
  const curledFingers = [
    { x: 29, yTop: 108, yBot: 58, r: 11.4, shade: 0 }, // index
    { x: 9, yTop: 114, yBot: 54, r: 11.8, shade: 0.08 }, // middle
    { x: -12, yTop: 110, yBot: 58, r: 10.8, shade: 0.16 }, // ring
    { x: -30, yTop: 100, yBot: 64, r: 9.4, shade: 0.3 }, // pinky
  ];

  // Thumb originates radially (+X), wraps FIRMLY LOW across middle phalanges of index & middle!
  const thumbWrap = buildBoneEnvelope(
    [
      { pos: { x: 30, y: 16 }, rL: 15, rR: 15 },
      { pos: { x: 48, y: 46 }, rL: 12.6, rR: 12.2 },
      { pos: { x: 22, y: 74 }, rL: 11.4, rR: 11.2 },
      { pos: { x: -4, y: 76 }, rL: 9.8, rR: 9.8 },
    ],
    true,
    true,
    0.82,
  );

  const palmClipId = "kp-grip-clip";
  const palmHeelD = catmullRomPath(palmHeelPts, true, 0.78);
  return (
    <g transform={`scale(${scale})`}>
      <defs>
        <clipPath id={palmClipId}>
          <path d={palmHeelD} />
        </clipPath>
      </defs>
      {/* Palm cushion base (rounded heel at wrist, tucked knuckles at top) */}
      <path d={palmHeelD} fill={K.skin} />
      {/* Hypothenar curved shadow on left pinky side */}
      <path
        d={catmullRomPath(
          [palmHeelPts[0], palmHeelPts[8], palmHeelPts[7], palmHeelPts[6], { x: -12, y: 106 }, { x: -12, y: 18 }, { x: -10, y: -14 }],
          true,
          0.8,
        )}
        fill={K.skinNightShadow}
        opacity={0.32}
      />

      {/* Deep hollow crease underneath the folded fingertips */}
      <path d="M -36 56 Q 2 44 38 56 L 36 70 Q 0 60 -34 70 Z" fill={K.skinNightDeep} opacity={0.42} />

      {/* 4 vertical curled finger pads (folding from top MCP edge down into palm!) */}
      {curledFingers.map((f, i) => {
        const fEnv = buildBoneEnvelope(
          [
            { pos: { x: f.x, y: f.yTop }, rL: f.r, rR: f.r },
            { pos: { x: f.x - 1, y: (f.yTop + f.yBot) * 0.5 }, rL: f.r * 0.96, rR: f.r * 0.96 },
            { pos: { x: f.x - 1, y: f.yBot }, rL: f.r * 0.88, rR: f.r * 0.88 },
          ],
          true,
          true,
          0.82,
        );
        return (
          <g key={i}>
            <path d={fEnv.d} fill={K.skin} />
            {f.shade > 0 && <path d={fEnv.d} fill={K.skinNightShadow} opacity={f.shade} />}
            {/* Subtle separator shadow between adjacent folded fingers */}
            {i < 3 && (
              <line
                x1={f.x - f.r * 0.98}
                y1={f.yBot + 8}
                x2={f.x - f.r * 0.98}
                y2={f.yTop - 8}
                stroke={K.skinNightDeep}
                strokeWidth={1.7}
                strokeLinecap="round"
                opacity={0.48}
              />
            )}
          </g>
        );
      })}

      {/* Soft cast shadow underneath wrapped thumb clipped cleanly inside palm silhouette */}
      <g clipPath={`url(#${palmClipId})`}>
        <g transform="translate(-2 6)" opacity={0.28}>
          <path d={thumbWrap.d} fill={K.skinNightDeep} />
        </g>
      </g>
      <path d={thumbWrap.d} fill={K.skin} />
      {/* Properly positioned thumbnail tucked at outer tip edge pointing left (-X) */}
      <ellipse
        cx={-8}
        cy={76}
        rx={4.6}
        ry={6.2}
        transform="rotate(-6 -8 76)"
        fill={K.nail}
        opacity={0.76}
      />
      <path
        d={catmullRomPath(thumbWrap.rightPts.slice(0, 3), false, 0.82)}
        fill="none"
        stroke={K.rimWarm}
        strokeWidth={2.0}
        strokeLinecap="round"
        opacity={rimWarmOpacity}
      />

      {showWireframe && (
        <g pointerEvents="none">
          <path d="M -30 100 L -12 110 L 9 114 L 29 108" fill="none" stroke="#ffd166" strokeWidth={2.0} />
          <polyline points="30,16 48,46 22,74 -4,76" fill="none" stroke="#56e39f" strokeWidth={2.0} />
          {curledFingers.map((f, i) => (
            <line key={i} x1={f.x} y1={f.yTop} x2={f.x - 1} y2={f.yBot} stroke="#6bc5ff" strokeWidth={1.6} />
          ))}
          {[
            [30, 16], [48, 46], [22, 74], [-4, 76],
            [29, 108], [9, 114], [-12, 110], [-30, 100],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={3.0} fill={i >= 4 ? "#ffd166" : "#56e39f"} stroke="#0b101e" strokeWidth={0.9} />
          ))}
        </g>
      )}
    </g>
  );
};
