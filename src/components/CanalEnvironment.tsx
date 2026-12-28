import React from "react";

const INK = "#121526";

/** Deterministic pseudo-random helper (0..1) — zero Math.random() calls. */
const hash01 = (seed: number): number => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

/** Modular repeating offset helper wrapping seamlessly into [0, period). */
const wrapOffset = (value: number, period: number): number => {
  return ((value % period) + period) % period;
};

/** Twilight monsoon sky with layered drifting indigo clouds and misty horizon glow. */
export const TwilightSky: React.FC<{
  readonly frame: number;
  readonly cameraWorldX: number;
}> = ({ frame, cameraWorldX }) => {
  const cloudShiftFar = -wrapOffset(cameraWorldX * 0.04 + frame * 0.35, 1920);
  const cloudShiftNear = -wrapOffset(cameraWorldX * 0.08 + frame * 0.6, 1920);

  return (
    <g>
      <defs>
        <linearGradient id="monsoon-sky-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0A0F28" />
          <stop offset="38%" stopColor="#141F47" />
          <stop offset="72%" stopColor="#233764" />
          <stop offset="100%" stopColor="#3B537B" />
        </linearGradient>
        <linearGradient id="horizon-mist" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4F6B91" stopOpacity={0} />
          <stop offset="100%" stopColor="#5D7CA1" stopOpacity={0.38} />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={1920} height={600} fill="url(#monsoon-sky-grad)" />

      {/* Subtle monsoon break in the cloud deck — cool slate-blue dusk light */}
      <ellipse cx={620} cy={470} rx={540} ry={130} fill="#466089" opacity={0.22} />
      <ellipse cx={1480} cy={445} rx={420} ry={110} fill="#364C76" opacity={0.26} />

      {/* Far drifting storm clouds */}
      {[0, 1].map((tile) => (
        <g key={`far-cloud-${tile}`} transform={`translate(${cloudShiftFar + tile * 1920} 0)`}>
          <path
            d="M -40 245 Q 110 155 290 190 Q 430 105 640 160 Q 810 115 980 185 Q 1180 130 1380 195 Q 1580 120 1780 185 Q 1870 155 1960 220 L 1960 390 L -40 390 Z"
            fill="#141C3D"
            opacity={0.78}
          />
          <path
            d="M 120 195 Q 290 140 480 185 Q 690 125 910 180 Q 1110 150 1260 205"
            fill="none"
            stroke="#364A78"
            strokeWidth={3}
            opacity={0.38}
          />
        </g>
      ))}

      {/* Closer heavy rain cloud underside */}
      {[0, 1].map((tile) => (
        <g key={`near-cloud-${tile}`} transform={`translate(${cloudShiftNear + tile * 1920} 0)`}>
          <path
            d="M -60 120 Q 140 52 360 95 Q 590 35 840 92 Q 1110 42 1350 96 Q 1590 48 1820 102 L 1980 140 L 1980 265 Q 1620 235 1290 278 Q 920 232 560 270 Q 240 238 -60 275 Z"
            fill="#0D132D"
            opacity={0.62}
          />
        </g>
      ))}

      {/* Horizon mist wash unifying far silhouettes */}
      <rect x={0} y={370} width={1920} height={190} fill="url(#horizon-mist)" />
    </g>
  );
};

const PalmTree: React.FC<{
  readonly x: number;
  readonly baseY: number;
  readonly height: number;
  readonly lean: number;
  readonly swayDeg: number;
  readonly color: string;
  readonly scale?: number;
}> = ({ x, baseY, height, lean, swayDeg, color, scale = 1 }) => {
  const topX = lean * height * 0.25;
  const topY = -height;
  return (
    <g transform={`translate(${x} ${baseY}) scale(${scale})`}>
      {/* Gently curved coconut trunk */}
      <path
        d={`M -9 0 Q ${lean * height * 0.08} ${-height * 0.5} ${topX - 4} ${topY} L ${topX + 4} ${topY} Q ${lean * height * 0.14 + 6} ${-height * 0.5} 9 0 Z`}
        fill={color}
      />
      {/* Swaying palm crown fronds */}
      <g transform={`translate(${topX} ${topY}) rotate(${swayDeg})`}>
        {[
          "M 0 0 Q -52 -42 -118 -14 Q -62 -18 0 6 Z",
          "M 0 0 Q -68 -14 -128 32 Q -62 4 0 8 Z",
          "M 0 0 Q -36 -66 -88 -64 Q -42 -36 0 4 Z",
          "M 0 0 Q 12 -74 72 -58 Q 22 -34 0 4 Z",
          "M 0 0 Q 62 -46 124 -12 Q 62 -18 0 6 Z",
          "M 0 0 Q 74 -4 116 42 Q 56 8 0 8 Z",
          "M 0 0 Q -18 -86 18 -88 Q 2 -40 0 4 Z",
        ].map((d, idx) => (
          <path key={idx} d={d} fill={color} />
        ))}
      </g>
    </g>
  );
};

/** Multi-layer distant palm grove, rain-tree silhouettes, and sagging utility poles. */
export const DistantPalmsLayer: React.FC<{
  readonly frame: number;
  readonly cameraWorldX: number;
}> = ({ frame, cameraWorldX }) => {
  const farOffset = -wrapOffset(cameraWorldX * 0.14, 1920);
  const midOffset = -wrapOffset(cameraWorldX * 0.3, 1920);
  const poleOffset = -wrapOffset(cameraWorldX * 0.44, 960);

  return (
    <g>
      {/* Far misty tree bank */}
      {[0, 1].map((tile) => (
        <g key={`far-trees-${tile}`} transform={`translate(${farOffset + tile * 1920} 0)`}>
          <path
            d="M 0 578 L 0 492 Q 70 462 140 486 Q 230 436 330 478 Q 430 448 520 480 Q 610 422 730 468 Q 840 440 940 478 Q 1060 430 1190 470 Q 1300 442 1410 480 Q 1540 428 1670 472 Q 1780 448 1920 488 L 1920 578 Z"
            fill="#141E3C"
          />
          <PalmTree x={210} baseY={565} height={240} lean={-0.65} swayDeg={Math.sin(frame * 0.04) * 2.2} color="#141E3C" scale={0.9} />
          <PalmTree x={685} baseY={565} height={265} lean={0.45} swayDeg={Math.sin(frame * 0.045 + 1.1) * 2.5} color="#141E3C" scale={0.85} />
          <PalmTree x={1120} baseY={565} height={250} lean={-0.4} swayDeg={Math.sin(frame * 0.038 + 2.2) * 2} color="#141E3C" scale={0.92} />
          <PalmTree x={1610} baseY={565} height={275} lean={0.6} swayDeg={Math.sin(frame * 0.042 + 0.6) * 2.4} color="#141E3C" scale={0.88} />
        </g>
      ))}

      {/* Mid-far darker silhouette palms and dense canal-bank shrubs */}
      {[0, 1].map((tile) => (
        <g key={`mid-trees-${tile}`} transform={`translate(${midOffset + tile * 1920} 0)`}>
          <path
            d="M 0 582 L 0 526 Q 95 496 190 522 Q 290 474 420 518 Q 520 484 640 524 Q 770 478 900 520 Q 1030 488 1150 520 Q 1270 472 1410 516 Q 1540 492 1660 524 Q 1790 484 1920 522 L 1920 582 Z"
            fill="#0E152B"
          />
          <PalmTree x={95} baseY={576} height={270} lean={0.7} swayDeg={Math.sin(frame * 0.055 + 0.3) * 3.1} color="#0E152B" scale={1.06} />
          <PalmTree x={440} baseY={576} height={295} lean={-0.5} swayDeg={Math.sin(frame * 0.05 + 1.8) * 3.3} color="#0E152B" scale={1.02} />
          <PalmTree x={945} baseY={576} height={280} lean={0.55} swayDeg={Math.sin(frame * 0.06 + 2.6) * 3.0} color="#0E152B" scale={1.1} />
          <PalmTree x={1390} baseY={576} height={265} lean={-0.65} swayDeg={Math.sin(frame * 0.052 + 0.9) * 2.9} color="#0E152B" scale={1.0} />
          <PalmTree x={1795} baseY={576} height={290} lean={0.35} swayDeg={Math.sin(frame * 0.058 + 3.4) * 3.2} color="#0E152B" scale={1.08} />
          {/* Tiny distant glowing house windows across the canal */}
          <rect x={312} y={536} width={10} height={8} rx={1} fill="#E6A94D" opacity={0.48} />
          <rect x={327} y={536} width={8} height={8} rx={1} fill="#E6A94D" opacity={0.34} />
          <rect x={1232} y={532} width={9} height={9} rx={1} fill="#E6A94D" opacity={0.42} />
          <rect x={1512} y={538} width={11} height={7} rx={1} fill="#F2BA63" opacity={0.36} />
        </g>
      ))}

      {/* Concrete roadside utility poles & sagging wires */}
      {[0, 1, 2].map((tile) => {
        const px = poleOffset + tile * 960;
        return (
          <g key={`pole-${tile}`}>
            {/* Sagging wire between poles */}
            <path
              d={`M ${px} 368 Q ${px + 480} 418 ${px + 960} 368`}
              fill="none"
              stroke="#0C1022"
              strokeWidth={2}
              opacity={0.72}
            />
            <path
              d={`M ${px} 388 Q ${px + 480} 436 ${px + 960} 388`}
              fill="none"
              stroke="#0C1022"
              strokeWidth={1.6}
              opacity={0.56}
            />
            {/* Utility pole */}
            <rect x={px - 5} y={342} width={10} height={240} fill="#14192C" />
            <rect x={px - 28} y={362} width={56} height={6} rx={2} fill="#14192C" />
            <rect x={px - 24} y={356} width={4} height={6} fill="#314161" />
            <rect x={px + 20} y={356} width={4} height={6} fill="#314161" />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Shimmering dusk canal water with embankment wall and warm golden amber
 * reflection column aligned directly beneath the passing tea stall bulb.
 */
export const CanalWaterLayer: React.FC<{
  readonly frame: number;
  readonly cameraWorldX: number;
  readonly stallScreenX: number;
  readonly bulbFlicker: number;
}> = ({ frame, cameraWorldX, stallScreenX, bulbFlicker }) => {
  const wallOffset = -wrapOffset(cameraWorldX * 0.86, 640);
  const rippleShift = -wrapOffset(cameraWorldX * 0.65 + frame * 1.4, 320);

  return (
    <g>
      <defs>
        <linearGradient id="canal-surface-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#12213B" />
          <stop offset="45%" stopColor="#1B3455" />
          <stop offset="100%" stopColor="#0E1A30" />
        </linearGradient>
        <linearGradient id="canal-amber-refl" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFCB6B" stopOpacity={0.58 * bulbFlicker} />
          <stop offset="55%" stopColor="#E69A3A" stopOpacity={0.32 * bulbFlicker} />
          <stop offset="100%" stopColor="#A66524" stopOpacity={0.04} />
        </linearGradient>
      </defs>

      {/* Canal water surface */}
      <rect x={0} y={572} width={1920} height={114} fill="url(#canal-surface-grad)" />

      {/* Subtle dusk sky shimmer bands */}
      {[0, 1, 2, 3, 4, 5, 6].map((tile) => (
        <g key={`ripple-${tile}`} transform={`translate(${rippleShift + tile * 320} 0)`}>
          <rect x={18} y={590} width={76} height={3} rx={1.5} fill="#4D6E99" opacity={0.28} />
          <rect x={165} y={606} width={112} height={3.5} rx={1.7} fill="#42628C" opacity={0.24} />
          <rect x={68} y={628} width={92} height={3} rx={1.5} fill="#3F5D85" opacity={0.22} />
          <rect x={210} y={650} width={84} height={3.5} rx={1.7} fill="#50739F" opacity={0.2} />
        </g>
      ))}

      {/* Motivated amber tea-stall reflection column rippling across the canal */}
      <g>
        <rect
          x={stallScreenX - 185}
          y={574}
          width={370}
          height={104}
          fill="url(#canal-amber-refl)"
          opacity={0.52}
        />
        {[0, 1, 2, 3, 4, 5, 6].map((row) => {
          const ry = 582 + row * 14;
          const wobble = Math.sin(frame * 0.24 + row * 1.6) * (10 + row * 3);
          const rw = (118 + (row % 3) * 34) * (1 - row * 0.05);
          return (
            <rect
              key={row}
              x={stallScreenX - rw * 0.5 + wobble}
              y={ry}
              width={rw}
              height={4.2}
              rx={2}
              fill={row % 2 === 0 ? "#FFD982" : "#F3A947"}
              opacity={(0.6 - row * 0.06) * bulbFlicker}
            />
          );
        })}
      </g>

      {/* Far bank line */}
      <rect x={0} y={569} width={1920} height={6} fill="#0D1426" />

      {/* Near masonry canal embankment wall + coping stone + bollards */}
      <rect x={0} y={672} width={1920} height={48} fill="#1E253B" />
      <rect x={0} y={664} width={1920} height={11} fill="#334061" stroke={INK} strokeWidth={2.2} />
      <line x1={0} y1={666} x2={1920} y2={666} stroke="#5F79A2" strokeWidth={2} opacity={0.62} />

      {/* Warm edge highlight along parapet where tea stall sits */}
      <rect
        x={stallScreenX - 280}
        y={665}
        width={560}
        height={6}
        fill="#FFB94E"
        opacity={0.34 * bulbFlicker}
      />

      {/* Repeating joints, moss streaks, and low concrete bollards */}
      {[0, 1, 2, 3].map((tile) => {
        const bx = wallOffset + tile * 640;
        return (
          <g key={`wall-${tile}`}>
            <line x1={bx + 160} y1={675} x2={bx + 160} y2={718} stroke={INK} strokeWidth={2} opacity={0.55} />
            <line x1={bx + 320} y1={675} x2={bx + 320} y2={718} stroke={INK} strokeWidth={2} opacity={0.55} />
            <line x1={bx + 480} y1={675} x2={bx + 480} y2={718} stroke={INK} strokeWidth={2} opacity={0.55} />
            {/* Dark damp streaks */}
            <rect x={bx + 90} y={676} width={18} height={38} fill="#131929" opacity={0.35} />
            <rect x={bx + 402} y={676} width={22} height={36} fill="#1A2D2F" opacity={0.32} />
            {/* Parapet bollard */}
            <rect
              x={bx + 240}
              y={638}
              width={26}
              height={32}
              rx={4}
              fill="#2B3552"
              stroke={INK}
              strokeWidth={2.4}
            />
            <rect x={bx + 240} y={638} width={26} height={7} rx={2} fill="#4E658C" opacity={0.75} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Roadside Indian tea stall ("CHAI") with corrugated teal tin roof,
 * hand-painted vintage signboard, steaming brass kettle, glasses, biscuit jars,
 * flapping blue tarp, and a warm flickering bare tungsten bulb.
 */
export const TeaStall: React.FC<{
  readonly x: number;
  readonly frame: number;
  readonly bulbFlicker: number;
}> = ({ x, frame, bulbFlicker }) => {
  const bulbSway = Math.sin(frame * 0.085) * 4.5 + Math.sin(frame * 0.19) * 1.4;
  const tarpFlap = Math.sin(frame * 0.17) * 7;

  // Bulb local coords (relative to stall center x, base y = 716)
  const bulbLocalX = 8 + Math.sin((bulbSway * Math.PI) / 180) * 44;
  const bulbLocalY = -204 + Math.cos((bulbSway * Math.PI) / 180) * 44;

  return (
    <g transform={`translate(${x} 716)`}>
      <defs>
        <radialGradient id="stall-bulb-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF6C6" stopOpacity={0.95 * bulbFlicker} />
          <stop offset="22%" stopColor="#FFC758" stopOpacity={0.55 * bulbFlicker} />
          <stop offset="58%" stopColor="#E68F2C" stopOpacity={0.18 * bulbFlicker} />
          <stop offset="100%" stopColor="#C96F1A" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="stall-ground-pool" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FFD278" stopOpacity={0.44 * bulbFlicker} />
          <stop offset="52%" stopColor="#EE9B39" stopOpacity={0.25 * bulbFlicker} />
          <stop offset="100%" stopColor="#BE6E20" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="stall-back-glow" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#855125" />
          <stop offset="50%" stopColor="#3B251B" />
          <stop offset="100%" stopColor="#1D171B" />
        </linearGradient>
      </defs>

      {/* Warm golden pool of tea-stall light spilling forward onto wet tarmac */}
      <polygon
        points={`-155,-4 175,-4 460,260 -420,260`}
        fill="url(#stall-ground-pool)"
        pointerEvents="none"
      />

      {/* Stall raised stone/brick plinth */}
      <rect
        x={-186}
        y={-18}
        width={372}
        height={22}
        rx={2}
        fill="#2A2630"
        stroke={INK}
        strokeWidth={2.8}
      />

      {/* Interior warm back wall */}
      <rect
        x={-166}
        y={-216}
        width={332}
        height={198}
        fill="url(#stall-back-glow)"
        stroke={INK}
        strokeWidth={3}
      />
      {/* Plank siding lines */}
      {[-124, -82, -40, 2, 44, 86, 128].map((lx) => (
        <line
          key={lx}
          x1={lx}
          y1={-215}
          x2={lx}
          y2={-18}
          stroke="#181214"
          strokeWidth={2}
          opacity={0.55}
        />
      ))}
      {/* Back shelf with tea tins & glass jars */}
      <rect x={-144} y={-148} width={186} height={8} fill="#462F22" stroke={INK} strokeWidth={2} />
      <rect x={-130} y={-178} width={22} height={30} rx={3} fill="#C88732" stroke={INK} strokeWidth={1.8} />
      <rect x={-102} y={-172} width={18} height={24} rx={3} fill="#A33E2D" stroke={INK} strokeWidth={1.8} />
      <rect x={-76} y={-180} width={20} height={32} rx={4} fill="#D9B77B" stroke={INK} strokeWidth={1.8} opacity={0.9} />
      <rect x={-76} y={-184} width={20} height={6} rx={1.5} fill="#8C2C22" stroke={INK} strokeWidth={1.5} />
      <rect x={-48} y={-175} width={19} height={27} rx={4} fill="#C79F5E" stroke={INK} strokeWidth={1.8} opacity={0.9} />
      <rect x={-48} y={-179} width={19} height={6} rx={1.5} fill="#2D4A5C" stroke={INK} strokeWidth={1.5} />
      <rect x={-14} y={-168} width={18} height={20} rx={2} fill="#3A636E" stroke={INK} strokeWidth={1.8} />

      {/* Hanging bunch of bananas (authentic Kerala/Indian chai kadai silhouette) */}
      <g transform="translate(114 -194)">
        <line x1={0} y1={-12} x2={0} y2={8} stroke="#544234" strokeWidth={2.2} />
        <path d="M -2 6 Q -18 18 -14 38 Q -6 22 0 12 Z" fill="#C9A238" stroke={INK} strokeWidth={1.7} />
        <path d="M 1 6 Q -8 24 0 42 Q 6 24 4 12 Z" fill="#D9B643" stroke={INK} strokeWidth={1.7} />
        <path d="M 3 6 Q 18 18 15 36 Q 8 22 3 12 Z" fill="#B58F2C" stroke={INK} strokeWidth={1.7} />
      </g>

      {/* Steaming stove & brass chai kettle */}
      <g transform="translate(-82 -92)">
        {/* Subtle cel-shaded steam plumes rising */}
        {[0, 1, 2].map((i) => {
          const p = (frame * 0.028 + i * 0.33) % 1;
          const sx = 24 + Math.sin(p * Math.PI * 2 + i) * 9;
          const sy = -36 - p * 68;
          return (
            <ellipse
              key={i}
              cx={sx}
              cy={sy}
              rx={7 + p * 12}
              ry={5 + p * 8}
              fill="#F5E5C3"
              opacity={(1 - p) * 0.32}
            />
          );
        })}
        {/* Glowing kerosene/ember burner */}
        <rect x={-18} y={-8} width={52} height={10} rx={2} fill="#252936" stroke={INK} strokeWidth={2} />
        <rect x={-6} y={-11} width={28} height={4} rx={2} fill="#FF8C3B" opacity={0.75 * bulbFlicker} />
        {/* Brass kettle body */}
        <path
          d="M -10 -10 L -14 -26 Q -14 -38 8 -38 Q 30 -38 30 -26 L 26 -10 Z"
          fill="#CFA144"
          stroke={INK}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <path d="M 28 -22 L 41 -33" stroke="#CFA144" strokeWidth={5.5} strokeLinecap="round" />
        <path d="M -8 -36 Q 8 -54 24 -36" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        <ellipse cx={8} cy={-38} rx={12} ry={3.5} fill="#E7C268" stroke={INK} strokeWidth={1.6} />
      </g>

      {/* Glass tumbler rack on counter */}
      <g transform="translate(22 -92)">
        {[0, 14, 28, 42].map((gx) => (
          <path
            key={gx}
            d={`M ${gx} 0 L ${gx + 2} -14 L ${gx + 10} -14 L ${gx + 12} 0 Z`}
            fill="#CBDCE8"
            fillOpacity={0.72}
            stroke={INK}
            strokeWidth={1.5}
          />
        ))}
      </g>

      {/* Timber counter & weathered front panel */}
      <rect x={-166} y={-92} width={332} height={74} fill="#253244" stroke={INK} strokeWidth={3} />
      <rect x={-152} y={-78} width={304} height={48} fill="#1D2736" opacity={0.7} />
      <rect x={-174} y={-99} width={348} height={11} rx={2} fill="#5C3B27" stroke={INK} strokeWidth={2.6} />
      <line x1={-170} y1={-97} x2={170} y2={-97} stroke="#E4A651" strokeWidth={2.2} opacity={0.55 * bulbFlicker} />

      {/* Support timber posts */}
      <rect x={-170} y={-222} width={14} height={206} fill="#3F2B1F" stroke={INK} strokeWidth={2.6} />
      <rect x={156} y={-222} width={14} height={206} fill="#3F2B1F" stroke={INK} strokeWidth={2.6} />

      {/* Flapping blue monsoon plastic tarp on right side */}
      <path
        d={`M 164 -208 L 210 -198 Q ${214 + tarpFlap} -128 ${204 + tarpFlap * 1.4} -64 L 164 -76 Z`}
        fill="#1F4D6D"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path
        d={`M 176 -202 Q ${184 + tarpFlap * 0.6} -138 ${178 + tarpFlap} -78`}
        fill="none"
        stroke="#3D789C"
        strokeWidth={2}
        opacity={0.55}
      />

      {/* Corrugated teal-slate tin awning roof slanted against the rain */}
      <path
        d="M -210 -206 L 212 -206 L 194 -258 L -188 -258 Z"
        fill="#1E4B5D"
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* Corrugation ribs */}
      {[-160, -120, -80, -40, 0, 40, 80, 120, 160].map((rx) => (
        <line
          key={rx}
          x1={rx}
          y1={-258}
          x2={rx * 1.07}
          y2={-206}
          stroke="#133340"
          strokeWidth={3}
          opacity={0.75}
        />
      ))}
      <line x1={-206} y1={-208} x2={208} y2={-208} stroke="#639EB0" strokeWidth={2.5} opacity={0.55} />

      {/* Vintage hand-painted yellow wooden signboard: "CHAI" */}
      <g transform="translate(-8 -278)">
        <rect
          x={-98}
          y={-30}
          width={196}
          height={52}
          rx={5}
          fill="#CFA034"
          stroke={INK}
          strokeWidth={3}
        />
        <rect
          x={-91}
          y={-23}
          width={182}
          height={38}
          rx={3}
          fill="none"
          stroke="#593215"
          strokeWidth={2.2}
        />
        <text
          x={-8}
          y={6}
          textAnchor="middle"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight={800}
          fontSize={31}
          letterSpacing={5}
          fill="#26140A"
        >
          CHAI
        </text>
        {/* Tiny steaming glass emblem */}
        <path
          d="M 59 10 L 62 -6 L 74 -6 L 77 10 Z"
          fill="#593215"
        />
        <path d="M 65 -9 Q 63 -14 66 -18 M 71 -9 Q 69 -14 72 -18" fill="none" stroke="#593215" strokeWidth={1.8} strokeLinecap="round" />
      </g>

      {/* Stacked plastic crates & weathered wooden stool on plinth front */}
      <rect x={-158} y={-40} width={44} height={36} rx={3} fill="#255482" stroke={INK} strokeWidth={2.2} />
      <line x1={-152} y1={-28} x2={-120} y2={-28} stroke="#163656" strokeWidth={3} />
      <line x1={-152} y1={-18} x2={-120} y2={-18} stroke="#163656" strokeWidth={3} />
      <g transform="translate(116 -36)">
        <rect x={-22} y={0} width={44} height={7} rx={2} fill="#5C3B27" stroke={INK} strokeWidth={2} />
        <line x1={-16} y1={7} x2={-19} y2={36} stroke="#3D2619" strokeWidth={5} />
        <line x1={16} y1={7} x2={19} y2={36} stroke="#3D2619" strokeWidth={5} />
      </g>

      {/* Swaying cord + flickering bare tungsten bulb */}
      <g>
        <line
          x1={8}
          y1={-205}
          x2={bulbLocalX}
          y2={bulbLocalY - 9}
          stroke={INK}
          strokeWidth={2.6}
        />
        {/* Large warm amber halo */}
        <circle
          cx={bulbLocalX}
          cy={bulbLocalY}
          r={225}
          fill="url(#stall-bulb-halo)"
          pointerEvents="none"
        />
        {/* Socket cap */}
        <rect
          x={bulbLocalX - 5}
          y={bulbLocalY - 12}
          width={10}
          height={9}
          rx={2}
          fill="#222634"
          stroke={INK}
          strokeWidth={1.6}
        />
        {/* Bulb glass core */}
        <circle
          cx={bulbLocalX}
          cy={bulbLocalY + 2}
          r={10}
          fill={bulbFlicker > 0.72 ? "#FFF8D4" : "#FFD476"}
          stroke="#C88B2B"
          strokeWidth={1.8}
        />
        <circle cx={bulbLocalX} cy={bulbLocalY + 2} r={5} fill="#FFFFFF" opacity={0.9 * bulbFlicker} />
      </g>

      {/* Subtle rain droplets dripping off awning edge */}
      {[-172, -108, -32, 48, 128, 186].map((dx, i) => {
        const dropPhase = (frame * 0.08 + i * 0.19) % 1;
        return (
          <circle
            key={dx}
            cx={dx}
            cy={-204 + dropPhase * 120}
            r={2}
            fill="#9EBCE0"
            opacity={(1 - dropPhase) * 0.5}
          />
        );
      })}
    </g>
  );
};

/**
 * Wet tarmac canal road with muddy grass verge, dashed lane markings,
 * glistening twilight puddles, passing KM-4 stone, and dark foreground grass.
 */
export const WetRoadLayer: React.FC<{
  readonly cameraWorldX: number;
  readonly stallScreenX: number;
  readonly bulbFlicker: number;
  readonly bikeScreenX: number;
  readonly shadowShiftX: number;
  readonly shadowOpacity: number;
  readonly headlampIntensity: number;
}> = ({
  cameraWorldX,
  stallScreenX,
  bulbFlicker,
  bikeScreenX,
  shadowShiftX,
  shadowOpacity,
  headlampIntensity,
}) => {
  const dashOffset = -wrapOffset(cameraWorldX, 240);
  const puddleOffset = -wrapOffset(cameraWorldX, 960);
  const fgGrassOffset = -wrapOffset(cameraWorldX * 1.28, 640);
  const kmStoneScreenX = 960 + (2260 - cameraWorldX);

  return (
    <g>
      <defs>
        <linearGradient id="wet-tarmac-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1E273E" />
          <stop offset="28%" stopColor="#181F33" />
          <stop offset="100%" stopColor="#0E1222" />
        </linearGradient>
        <radialGradient id="road-warm-sheen" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFB84D" stopOpacity={0.38 * bulbFlicker} />
          <stop offset="55%" stopColor="#D67F29" stopOpacity={0.14 * bulbFlicker} />
          <stop offset="100%" stopColor="#995619" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="road-headlamp-pool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF0B2" stopOpacity={0.28 * headlampIntensity} />
          <stop offset="100%" stopColor="#B8CEE6" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Grassy muddy verge along canal parapet */}
      <rect x={0} y={712} width={1920} height={24} fill="#18222B" />

      {/* Main wet asphalt tarmac */}
      <rect x={0} y={726} width={1920} height={354} fill="url(#wet-tarmac-grad)" />
      {/* Subtle wet curb edge line */}
      <line x1={0} y1={728} x2={1920} y2={728} stroke="#44577A" strokeWidth={3} opacity={0.55} />

      {/* Tea stall warm wet tarmac sheen */}
      <ellipse cx={stallScreenX + 8} cy={835} rx={360} ry={108} fill="url(#road-warm-sheen)" />

      {/* Rain puddles mirroring twilight sky */}
      {[0, 1, 2].map((tile) => {
        const px = puddleOffset + tile * 960;
        return (
          <g key={`puddle-${tile}`}>
            <ellipse cx={px + 220} cy={876} rx={118} ry={16} fill="#253959" opacity={0.58} />
            <ellipse cx={px + 220} cy={874} rx={78} ry={8} fill="#46658F" opacity={0.34} />
            <ellipse cx={px + 710} cy={952} rx={142} ry={20} fill="#213352" opacity={0.52} />
            <ellipse cx={px + 710} cy={950} rx={92} ry={9} fill="#3E5C85" opacity={0.32} />
          </g>
        );
      })}

      {/* Faded dashed road center markings */}
      {[-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <rect
          key={i}
          x={dashOffset + i * 240}
          y={848}
          width={106}
          height={9}
          rx={3}
          fill="#6E7C99"
          opacity={0.42}
        />
      ))}

      {/* Headlamp wet road illumination ellipse ahead of Karthik's front tire */}
      {headlampIntensity > 0.05 && (
        <ellipse
          cx={bikeScreenX + 415}
          cy={916}
          rx={250}
          ry={34}
          fill="url(#road-headlamp-pool)"
        />
      )}

      {/* Grounded contact shadow beneath Karthik's bicycle */}
      <g opacity={shadowOpacity}>
        <ellipse
          cx={bikeScreenX + shadowShiftX * 0.4}
          cy={918}
          rx={188}
          ry={15}
          fill="#070914"
        />
        <ellipse
          cx={bikeScreenX - 116}
          cy={913}
          rx={38}
          ry={7}
          fill="#050710"
        />
        <ellipse
          cx={bikeScreenX + 118}
          cy={913}
          rx={38}
          ry={7}
          fill="#050710"
        />
      </g>

      {/* Passing roadside kilometer milestone stone ("KM 4") */}
      {kmStoneScreenX > -120 && kmStoneScreenX < 2040 && (
        <g transform={`translate(${kmStoneScreenX} 740)`}>
          <path
            d="M -22 0 L -22 -36 Q -22 -52 0 -52 Q 22 -52 22 -36 L 22 0 Z"
            fill="#69758E"
            stroke={INK}
            strokeWidth={2.4}
          />
          <path
            d="M -22 -30 L -22 -36 Q -22 -52 0 -52 Q 22 -52 22 -36 L 22 -30 Z"
            fill="#C7962B"
            stroke={INK}
            strokeWidth={1.8}
          />
          <text
            x={0}
            y={-12}
            textAnchor="middle"
            fontFamily="Arial, sans-serif"
            fontWeight={700}
            fontSize={12}
            fill="#141928"
          >
            KM 4
          </text>
        </g>
      )}

      {/* Low dark foreground grass tufts sliding faster for cinematic depth */}
      <g pointerEvents="none">
        {[0, 1, 2, 3].map((tile) => {
          const gx = fgGrassOffset + tile * 640;
          return (
            <g key={`fg-grass-${tile}`} fill="#0A0E1B">
              <path d={`M ${gx + 40} 1082 L ${gx + 54} 1030 L ${gx + 68} 1082 Z`} />
              <path d={`M ${gx + 56} 1082 L ${gx + 80} 1018 L ${gx + 88} 1082 Z`} />
              <path d={`M ${gx + 340} 1082 L ${gx + 356} 1038 L ${gx + 368} 1082 Z`} />
              <path d={`M ${gx + 356} 1082 L ${gx + 372} 1026 L ${gx + 388} 1082 Z`} />
              <path d={`M ${gx + 545} 1082 L ${gx + 566} 1032 L ${gx + 576} 1082 Z`} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

/**
 * The inciting clue: a delicate traditional silver Indian anklet (payal)
 * nestled half-submerged in a wet puddle with subtle metallic specular glints.
 */
export const SilverAnklet: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly frame: number;
  readonly glint1: number;
  readonly glint2: number;
}> = ({ x, y, frame, glint1, glint2 }) => {
  if (x < -120 || x > 2060) return null;

  const glint = Math.max(glint1, glint2);
  const rippleProgress = (frame % 48) / 48;

  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Dark shallow puddle cradling the anklet */}
      <ellipse cx={4} cy={4} rx={82} ry={16} fill="#16243D" opacity={0.82} />
      <ellipse cx={4} cy={2} rx={64} ry={11} fill="#365178" opacity={0.38} />
      {/* Expanding raindrop ripple ring across puddle */}
      <ellipse
        cx={-18}
        cy={2}
        rx={14 + rippleProgress * 46}
        ry={3 + rippleProgress * 9}
        fill="none"
        stroke="#8FB0D9"
        strokeWidth={1.6}
        opacity={(1 - rippleProgress) * 0.45}
      />

      {/* Anklet wet contact shadow */}
      <path
        d="M -28 2 Q -4 14 26 5 Q 36 2 30 -5"
        fill="none"
        stroke="#080B14"
        strokeWidth={7}
        strokeLinecap="round"
        opacity={0.75}
      />
      {/* Delicate curved silver payal chain */}
      <path
        d="M -28 0 Q -4 12 26 3 Q 36 -1 28 -7 Q 6 -12 -14 -4"
        fill="none"
        stroke="#A4B4CC"
        strokeWidth={4.6}
        strokeLinecap="round"
      />
      <path
        d="M -27 -0.8 Q -4 10.6 25 2"
        fill="none"
        stroke="#F1F6FF"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      {/* Tiny silver ghungroo beads along the curve */}
      {[
        { bx: -21, by: 6 },
        { bx: -11, by: 10 },
        { bx: 0, by: 11 },
        { bx: 11, by: 9 },
        { bx: 21, by: 5.5 },
        { bx: 29, by: 0.5 },
      ].map(({ bx, by }, idx) => (
        <circle
          key={idx}
          cx={bx}
          cy={by}
          r={2.5}
          fill={idx % 2 === 0 ? "#E9F1FF" : "#BDCBE0"}
          stroke="#1C2538"
          strokeWidth={0.9}
        />
      ))}

      {/* Faint continuous metallic catchlight shimmer inside headlamp cone */}
      <circle
        cx={6}
        cy={6}
        r={10 + glint * 14}
        fill="#EBF4FF"
        opacity={0.14 + glint * 0.25}
      />

      {/* Crisp four-point star glint when light hits the wet silver */}
      {glint > 0.02 && (
        <g transform={`translate(7 5) scale(${0.35 + glint * 1.15})`} opacity={glint}>
          <path
            d="M 0 -34 L 4 -5 L 34 0 L 4 5 L 0 34 L -4 5 L -34 0 L -4 -5 Z"
            fill="#F4F9FF"
          />
          <circle cx={0} cy={0} r={5.2} fill="#FFFFFF" />
        </g>
      )}
    </g>
  );
};

/**
 * Deterministic 3-layer angled monsoon rain streaks + ground splash ripples.
 * Mid-layer rain streaks automatically catch warm gold inside the tea-stall pool
 * and pale cream inside Karthik's headlamp cone.
 */
export const RainAndRipples: React.FC<{
  readonly frame: number;
  readonly cameraWorldX: number;
  readonly stallScreenX: number;
  readonly bikeScreenX: number;
  readonly bulbFlicker: number;
  readonly layer: "back" | "front";
}> = ({
  frame,
  cameraWorldX,
  stallScreenX,
  bikeScreenX,
  bulbFlicker,
  layer,
}) => {
  if (layer === "back") {
    const farDrops = Array.from({ length: 42 }, (_, i) => i);
    return (
      <g pointerEvents="none">
        {farDrops.map((i) => {
          const speed = 26 + hash01(i + 1.3) * 14;
          const x = wrapOffset(hash01(i * 3.1) * 2120 - frame * 6.5 - cameraWorldX * 0.25, 2120) - 100;
          const y = wrapOffset(hash01(i * 7.7) * 900 + frame * speed, 900) - 120;
          const len = 34 + hash01(i * 5.2) * 26;
          return (
            <line
              key={i}
              x1={x}
              y1={y}
              x2={x - len * 0.22}
              y2={y + len}
              stroke="#7E9EC9"
              strokeWidth={1.3}
              opacity={0.22}
              strokeLinecap="round"
            />
          );
        })}
      </g>
    );
  }

  const midDrops = Array.from({ length: 54 }, (_, i) => i);
  const nearDrops = Array.from({ length: 14 }, (_, i) => i);
  const ripples = Array.from({ length: 16 }, (_, i) => i);

  return (
    <g pointerEvents="none">
      {/* Ground puddle splash ripples along wet tarmac and canal edge */}
      {ripples.map((i) => {
        const period = 32 + (i % 4) * 9;
        const life = ((frame + Math.floor(hash01(i * 9.3) * 100)) % period) / period;
        const rxWorld = hash01(i * 4.4) * 1920;
        const x = wrapOffset(rxWorld - cameraWorldX * 0.96, 1920);
        const y = 744 + hash01(i * 6.1) * 245;
        const inStallPool = Math.abs(x - stallScreenX) < 340;
        const color = inStallPool ? "#FFD27D" : "#9BB9E0";
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={5 + life * (16 + (i % 3) * 9)}
            ry={1.5 + life * 4.2}
            fill="none"
            stroke={color}
            strokeWidth={1.5}
            opacity={(1 - life) * (inStallPool ? 0.5 * bulbFlicker : 0.34)}
          />
        );
      })}

      {/* Mid-ground rain catching tea-stall amber & headlamp beam */}
      {midDrops.map((i) => {
        const speed = 38 + hash01(i * 2.1 + 11) * 18;
        const x = wrapOffset(hash01(i * 11.7) * 2120 - frame * 9.2 - cameraWorldX * 0.65, 2120) - 100;
        const y = wrapOffset(hash01(i * 13.3) * 1180 + frame * speed, 1180) - 120;
        const len = 46 + hash01(i * 8.9) * 32;

        const nearStall = Math.abs(x - stallScreenX) < 250 && y > 470 && y < 960;
        const inBeam = x > bikeScreenX + 95 && x < bikeScreenX + 680 && y > 690 && y < 960;
        const stroke = nearStall ? "#FFE099" : inBeam ? "#FFF4CC" : "#9DB9DE";
        const opacity = nearStall ? 0.44 * bulbFlicker : inBeam ? 0.4 : 0.24;

        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x - len * 0.24}
            y2={y + len}
            stroke={stroke}
            strokeWidth={nearStall || inBeam ? 2.1 : 1.5}
            opacity={opacity}
            strokeLinecap="round"
          />
        );
      })}

      {/* Sparse fast foreground rain streaks */}
      {nearDrops.map((i) => {
        const speed = 56 + hash01(i * 3.7 + 41) * 22;
        const x = wrapOffset(hash01(i * 19.3) * 2240 - frame * 14 - cameraWorldX * 1.1, 2240) - 160;
        const y = wrapOffset(hash01(i * 23.1) * 1260 + frame * speed, 1260) - 160;
        const len = 82 + hash01(i * 5.8) * 44;
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x - len * 0.25}
            y2={y + len}
            stroke="#AFC7E6"
            strokeWidth={2.5}
            opacity={0.18}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};
