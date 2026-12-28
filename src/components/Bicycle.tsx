import React from "react";

/**
 * Shared local coordinate contract for the classic black Indian commuter bicycle.
 * Origin (0, 0) sits directly on the tarmac contact patch centered between the wheels,
 * facing RIGHT (+x). Negative y goes UP.
 *
 * Karthik.tsx imports BIKE_GEOMETRY so hips, handlebar hands, and pedaling feet
 * lock pixel-perfectly to the bicycle across every future scene.
 */
export const BIKE_GEOMETRY = {
  wheelRadius: 72,
  tireThickness: 10,
  rearHub: { x: -116, y: -72 },
  frontHub: { x: 118, y: -72 },
  bottomBracket: { x: -14, y: -64 },
  crankRadius: 34,
  seatTubeTop: { x: -56, y: -186 },
  saddleCenter: { x: -64, y: -204 },
  headTubeBottom: { x: 84, y: -142 },
  headTubeTop: { x: 70, y: -192 },
  stemTop: { x: 64, y: -224 },
  handleGripNear: { x: 46, y: -224 },
  handleGripFar: { x: 56, y: -230 },
  headlampOrigin: { x: 96, y: -182 },
  rackCenterY: -162,
} as const;

export const getPedalPosition = (
  crankAngleDeg: number,
  side: "near" | "far",
): { readonly x: number; readonly y: number } => {
  const rad = ((crankAngleDeg + (side === "far" ? 180 : 0)) * Math.PI) / 180;
  return {
    x: BIKE_GEOMETRY.bottomBracket.x + Math.cos(rad) * BIKE_GEOMETRY.crankRadius,
    y: BIKE_GEOMETRY.bottomBracket.y + Math.sin(rad) * BIKE_GEOMETRY.crankRadius,
  };
};

export type BicycleLayer = "back" | "front";

export type BicycleProps = {
  /** Which pass to render so Karthik's far/near legs interleave naturally with the frame. */
  readonly layer?: BicycleLayer;
  /** Wheel rotation angle in degrees (clockwise = forward rightward travel). */
  readonly wheelAngleDeg: number;
  /** Crank arm angle in degrees (clockwise = forward pedaling). */
  readonly crankAngleDeg: number;
  /** Normalized speed (0..1) controlling water spray kicking off the rear tire. */
  readonly sprayIntensity?: number;
  /** Warm amber rim-light intensity (0..1) when riding through a lamp or tea-stall pool. */
  readonly rimLightAmount?: number;
  /** Headlamp beam brightness (0..1.25). */
  readonly headlampIntensity?: number;
  /** Whether to draw the headlamp beam cone (rendered in the "back" pass). */
  readonly showHeadlampCone?: boolean;
  /** Optional subtle red rear reflector shimmer. */
  readonly rearReflectorGlow?: number;
  /** Deterministic frame number for subtle tire water-spray animation. */
  readonly sprayPhase?: number;
  /** Unique prefix for SVG defs IDs if multiple bicycles share a frame. */
  readonly idPrefix?: string;
};

const INK = "#111322";
const TIRE = "#171A26";
const TIRE_EDGE = "#2B324A";
const FRAME = "#1C2130";
const FRAME_HIGHLIGHT = "#3C4663";
const CHROME = "#9EA8BE";
const CHROME_DARK = "#5E687E";
const LEATHER = "#4B2E1E";
const LEATHER_DARK = "#311C12";
const RIM_AMBER = "#FFBE5C";

const SPOKE_COUNT = 12;

const Wheel: React.FC<{
  readonly cx: number;
  readonly cy: number;
  readonly angleDeg: number;
  readonly rimLightAmount: number;
}> = ({ cx, cy, angleDeg, rimLightAmount }) => {
  const rOuter = BIKE_GEOMETRY.wheelRadius;
  const rRim = rOuter - 9;
  const spokes = Array.from({ length: SPOKE_COUNT }, (_, i) => i * (180 / SPOKE_COUNT));

  return (
    <g transform={`translate(${cx} ${cy})`}>
      {/* Dark tire silhouette */}
      <circle
        r={rOuter}
        fill="none"
        stroke={INK}
        strokeWidth={14}
      />
      <circle
        r={rOuter}
        fill="none"
        stroke={TIRE}
        strokeWidth={9.5}
      />
      {/* Wet tire sheen arc */}
      <path
        d={`M ${-rOuter * 0.72} ${-rOuter * 0.68} A ${rOuter} ${rOuter} 0 0 1 ${rOuter * 0.72} ${-rOuter * 0.68}`}
        fill="none"
        stroke={TIRE_EDGE}
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.75}
      />
      {/* Chrome rim */}
      <circle
        r={rRim}
        fill="none"
        stroke={CHROME_DARK}
        strokeWidth={4.2}
      />
      <circle
        r={rRim + 0.6}
        fill="none"
        stroke={CHROME}
        strokeWidth={1.6}
        opacity={0.85}
      />
      {/* Subtle warm rim sheen along upper wheel edge under tea stall light */}
      {rimLightAmount > 0.02 && (
        <path
          d={`M ${-rOuter * 0.6} ${-rOuter * 0.8} A ${rOuter} ${rOuter} 0 0 1 ${rOuter * 0.62} ${-rOuter * 0.78}`}
          fill="none"
          stroke={RIM_AMBER}
          strokeWidth={2.6}
          strokeLinecap="round"
          opacity={rimLightAmount * 0.78}
        />
      )}
      {/* Rotating spokes & valve stem */}
      <g transform={`rotate(${angleDeg})`}>
        {spokes.map((deg) => (
          <line
            key={deg}
            x1={-rRim + 2}
            y1={0}
            x2={rRim - 2}
            y2={0}
            transform={`rotate(${deg})`}
            stroke={CHROME}
            strokeWidth={1.35}
            opacity={0.62}
          />
        ))}
        {/* Tiny rotating rim highlight tick so wheel rotation reads clearly */}
        <rect
          x={-3}
          y={-rRim + 1}
          width={6}
          height={9}
          rx={2}
          fill="#D4DEEE"
        />
        {/* Subtle amber spoke reflector */}
        <rect
          x={rRim * 0.56}
          y={-4}
          width={14}
          height={8}
          rx={3}
          fill="#E59B2C"
          stroke={INK}
          strokeWidth={1.3}
          opacity={0.88}
        />
      </g>
      {/* Axle hub */}
      <circle r={9} fill={CHROME_DARK} stroke={INK} strokeWidth={2.2} />
      <circle r={4.5} fill={CHROME} />
    </g>
  );
};

/** Classic curved rear tire spray droplets drifting back as bike rides across wet tarmac. */
const TireSpray: React.FC<{
  readonly intensity: number;
  readonly phase: number;
  readonly rimLightAmount: number;
}> = ({ intensity, phase, rimLightAmount }) => {
  if (intensity <= 0.04) return null;
  const droplets = [0, 1, 2, 3, 4, 5, 6];
  return (
    <g opacity={Math.min(1, intensity)}>
      {droplets.map((i) => {
        const life = ((phase * 0.095 + i * 0.143) % 1);
        const x = BIKE_GEOMETRY.rearHub.x - 16 - life * 88 - (i % 2) * 14;
        const y = -4 - Math.sin(life * Math.PI) * (18 + (i % 3) * 11) - life * 6;
        const r = (1 - life) * (3.2 + (i % 2) * 1.4);
        const fill = rimLightAmount > 0.35 && i % 2 === 0 ? "#F4C578" : "#8FA9CE";
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={r * 1.45}
            ry={r * 0.8}
            transform={`rotate(-18 ${x} ${y})`}
            fill={fill}
            opacity={(1 - life) * 0.65}
          />
        );
      })}
    </g>
  );
};

const PedalAssembly: React.FC<{
  readonly crankAngleDeg: number;
  readonly side: "near" | "far";
}> = ({ crankAngleDeg, side }) => {
  const { bottomBracket } = BIKE_GEOMETRY;
  const pedal = getPedalPosition(crankAngleDeg, side);
  const isNear = side === "near";
  return (
    <g>
      {/* Crank arm */}
      <line
        x1={bottomBracket.x}
        y1={bottomBracket.y}
        x2={pedal.x}
        y2={pedal.y}
        stroke={INK}
        strokeWidth={isNear ? 11 : 9}
        strokeLinecap="round"
      />
      <line
        x1={bottomBracket.x}
        y1={bottomBracket.y}
        x2={pedal.x}
        y2={pedal.y}
        stroke={isNear ? "#7E89A2" : "#4A5268"}
        strokeWidth={isNear ? 5.5 : 4.2}
        strokeLinecap="round"
      />
      {/* Flat rubber commuter pedal — stays level as crank turns */}
      <rect
        x={pedal.x - 16}
        y={pedal.y - 4.5}
        width={32}
        height={9}
        rx={3}
        fill={isNear ? "#222636" : "#181B27"}
        stroke={INK}
        strokeWidth={2}
      />
      {isNear && (
        <rect
          x={pedal.x - 7}
          y={pedal.y - 1.5}
          width={14}
          height={3}
          rx={1.5}
          fill="#E59B2C"
          opacity={0.75}
        />
      )}
    </g>
  );
};

/**
 * Reusable classic black Indian commuter bicycle component.
 * Render `layer="back"` behind Karthik and `layer="front"` in front of Karthik's far leg
 * (or omit for a standalone parked bicycle).
 */
export const Bicycle: React.FC<BicycleProps> = ({
  layer = "back",
  wheelAngleDeg,
  crankAngleDeg,
  sprayIntensity = 0,
  rimLightAmount = 0,
  headlampIntensity = 1,
  showHeadlampCone = true,
  rearReflectorGlow = 0.7,
  sprayPhase = 0,
  idPrefix = "karthik-bike",
}) => {
  const {
    rearHub,
    frontHub,
    bottomBracket,
    seatTubeTop,
    saddleCenter,
    headTubeBottom,
    headTubeTop,
    stemTop,
    handleGripNear,
    handleGripFar,
    headlampOrigin,
    wheelRadius,
  } = BIKE_GEOMETRY;

  if (layer === "front") {
    return (
      <g>
        {/* Near crank arm & pedal sit cleanly on top of chainring */}
        <PedalAssembly crankAngleDeg={crankAngleDeg} side="near" />
        {/* Center crank cap */}
        <circle
          cx={bottomBracket.x}
          cy={bottomBracket.y}
          r={6.5}
          fill={CHROME}
          stroke={INK}
          strokeWidth={2}
        />
      </g>
    );
  }

  const coneGradId = `${idPrefix}-beam-cone`;
  const headlampGlowId = `${idPrefix}-lamp-glow`;
  const rearGlowId = `${idPrefix}-rear-glow`;

  return (
    <g>
      <defs>
        <linearGradient id={coneGradId} x1="0%" y1="32%" x2="100%" y2="58%">
          <stop offset="0%" stopColor="#FFF6C8" stopOpacity={0.56 * headlampIntensity} />
          <stop offset="30%" stopColor="#F5DC91" stopOpacity={0.26 * headlampIntensity} />
          <stop offset="72%" stopColor="#CBD7EA" stopOpacity={0.09 * headlampIntensity} />
          <stop offset="100%" stopColor="#B8CAE5" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={headlampGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFBEA" stopOpacity={0.95} />
          <stop offset="38%" stopColor="#FFD97A" stopOpacity={0.42} />
          <stop offset="100%" stopColor="#FFBC4D" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={rearGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF5258" stopOpacity={0.75 * rearReflectorGlow} />
          <stop offset="100%" stopColor="#C4212C" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Headlamp volumetric cone cast across rain and wet tarmac ahead */}
      {showHeadlampCone && headlampIntensity > 0.05 && (
        <g pointerEvents="none">
          <polygon
            points={`${headlampOrigin.x + 8},${headlampOrigin.y - 10} ${headlampOrigin.x + 690},${headlampOrigin.y - 78} ${headlampOrigin.x + 690},${headlampOrigin.y + 235} ${headlampOrigin.x + 6},${headlampOrigin.y + 11}`}
            fill={`url(#${coneGradId})`}
          />
          {/* Subtle inner hot core ray */}
          <polygon
            points={`${headlampOrigin.x + 8},${headlampOrigin.y - 4} ${headlampOrigin.x + 480},${headlampOrigin.y + 42} ${headlampOrigin.x + 470},${headlampOrigin.y + 166} ${headlampOrigin.x + 7},${headlampOrigin.y + 7}`}
            fill="#FFF0B8"
            opacity={0.14 * headlampIntensity}
          />
        </g>
      )}

      {/* Far pedal behind frame */}
      <PedalAssembly crankAngleDeg={crankAngleDeg} side="far" />

      {/* Rear tire water spray */}
      <TireSpray
        intensity={sprayIntensity}
        phase={sprayPhase}
        rimLightAmount={rimLightAmount}
      />

      {/* Wheels */}
      <Wheel
        cx={rearHub.x}
        cy={rearHub.y}
        angleDeg={wheelAngleDeg}
        rimLightAmount={rimLightAmount}
      />
      <Wheel
        cx={frontHub.x}
        cy={frontHub.y}
        angleDeg={wheelAngleDeg}
        rimLightAmount={rimLightAmount}
      />

      {/* Classic full curved rear mudguard */}
      <path
        d={`M ${rearHub.x - wheelRadius - 7} ${rearHub.y + 24} A ${wheelRadius + 8} ${wheelRadius + 8} 0 0 1 ${rearHub.x + 60} ${rearHub.y - 54}`}
        fill="none"
        stroke={INK}
        strokeWidth={11}
        strokeLinecap="round"
      />
      <path
        d={`M ${rearHub.x - wheelRadius - 7} ${rearHub.y + 24} A ${wheelRadius + 8} ${wheelRadius + 8} 0 0 1 ${rearHub.x + 60} ${rearHub.y - 54}`}
        fill="none"
        stroke={FRAME}
        strokeWidth={6}
        strokeLinecap="round"
      />
      {rimLightAmount > 0.02 && (
        <path
          d={`M ${rearHub.x - 52} ${rearHub.y - 60} A ${wheelRadius + 8} ${wheelRadius + 8} 0 0 1 ${rearHub.x + 44} ${rearHub.y - 65}`}
          fill="none"
          stroke={RIM_AMBER}
          strokeWidth={2.4}
          strokeLinecap="round"
          opacity={rimLightAmount * 0.72}
        />
      )}
      {/* Mudguard stays */}
      <line
        x1={rearHub.x}
        y1={rearHub.y}
        x2={rearHub.x - wheelRadius - 5}
        y2={rearHub.y + 12}
        stroke={CHROME_DARK}
        strokeWidth={2.4}
      />
      <line
        x1={rearHub.x}
        y1={rearHub.y}
        x2={rearHub.x - 54}
        y2={rearHub.y - 56}
        stroke={CHROME_DARK}
        strokeWidth={2.2}
      />

      {/* Classic full curved front mudguard */}
      <path
        d={`M ${frontHub.x - 62} ${frontHub.y - 50} A ${wheelRadius + 8} ${wheelRadius + 8} 0 0 1 ${frontHub.x + 54} ${frontHub.y - 58}`}
        fill="none"
        stroke={INK}
        strokeWidth={11}
        strokeLinecap="round"
      />
      <path
        d={`M ${frontHub.x - 62} ${frontHub.y - 50} A ${wheelRadius + 8} ${wheelRadius + 8} 0 0 1 ${frontHub.x + 54} ${frontHub.y - 58}`}
        fill="none"
        stroke={FRAME}
        strokeWidth={6}
        strokeLinecap="round"
      />
      {rimLightAmount > 0.02 && (
        <path
          d={`M ${frontHub.x - 42} ${frontHub.y - 67} A ${wheelRadius + 8} ${wheelRadius + 8} 0 0 1 ${frontHub.x + 46} ${frontHub.y - 63}`}
          fill="none"
          stroke={RIM_AMBER}
          strokeWidth={2.4}
          strokeLinecap="round"
          opacity={rimLightAmount * 0.75}
        />
      )}
      <line
        x1={frontHub.x}
        y1={frontHub.y}
        x2={frontHub.x - 56}
        y2={frontHub.y - 38}
        stroke={CHROME_DARK}
        strokeWidth={2.2}
      />

      {/* Classic rear steel luggage rack + red reflector */}
      <g>
        <line
          x1={rearHub.x - 58}
          y1={BIKE_GEOMETRY.rackCenterY}
          x2={seatTubeTop.x + 6}
          y2={BIKE_GEOMETRY.rackCenterY + 6}
          stroke={INK}
          strokeWidth={8.5}
          strokeLinecap="round"
        />
        <line
          x1={rearHub.x - 58}
          y1={BIKE_GEOMETRY.rackCenterY}
          x2={seatTubeTop.x + 6}
          y2={BIKE_GEOMETRY.rackCenterY + 6}
          stroke={FRAME_HIGHLIGHT}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <line
          x1={rearHub.x - 46}
          y1={BIKE_GEOMETRY.rackCenterY + 2}
          x2={rearHub.x - 4}
          y2={rearHub.y - 4}
          stroke={INK}
          strokeWidth={5.5}
        />
        <line
          x1={rearHub.x - 46}
          y1={BIKE_GEOMETRY.rackCenterY + 2}
          x2={rearHub.x - 4}
          y2={rearHub.y - 4}
          stroke={FRAME}
          strokeWidth={2.8}
        />
        {/* Red rear reflector + soft glow */}
        <circle
          cx={rearHub.x - 62}
          cy={BIKE_GEOMETRY.rackCenterY + 4}
          r={22}
          fill={`url(#${rearGlowId})`}
        />
        <rect
          x={rearHub.x - 66}
          y={BIKE_GEOMETRY.rackCenterY - 4}
          width={9}
          height={15}
          rx={3}
          fill="#E13842"
          stroke={INK}
          strokeWidth={2}
        />
      </g>

      {/* Diamond commuter steel frame (double top-bar homage to classic Indian roadster) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* Outer ink strokes */}
        <g stroke={INK} strokeWidth={13} fill="none">
          <line x1={rearHub.x} y1={rearHub.y} x2={bottomBracket.x} y2={bottomBracket.y} />
          <line x1={rearHub.x} y1={rearHub.y} x2={seatTubeTop.x} y2={seatTubeTop.y + 10} />
          <line x1={bottomBracket.x} y1={bottomBracket.y} x2={seatTubeTop.x} y2={seatTubeTop.y} />
          <line x1={bottomBracket.x} y1={bottomBracket.y} x2={headTubeBottom.x} y2={headTubeBottom.y} />
          <line x1={seatTubeTop.x} y1={seatTubeTop.y + 10} x2={headTubeTop.x} y2={headTubeTop.y + 6} />
          <line x1={seatTubeTop.x + 2} y1={seatTubeTop.y + 27} x2={headTubeTop.x + 4} y2={headTubeTop.y + 23} />
          <line x1={headTubeBottom.x} y1={headTubeBottom.y} x2={headTubeTop.x} y2={headTubeTop.y} />
          <line x1={headTubeBottom.x} y1={headTubeBottom.y} x2={frontHub.x} y2={frontHub.y} />
        </g>
        {/* Base dark frame color */}
        <g stroke={FRAME} strokeWidth={7.5} fill="none">
          <line x1={rearHub.x} y1={rearHub.y} x2={bottomBracket.x} y2={bottomBracket.y} />
          <line x1={rearHub.x} y1={rearHub.y} x2={seatTubeTop.x} y2={seatTubeTop.y + 10} />
          <line x1={bottomBracket.x} y1={bottomBracket.y} x2={seatTubeTop.x} y2={seatTubeTop.y} />
          <line x1={bottomBracket.x} y1={bottomBracket.y} x2={headTubeBottom.x} y2={headTubeBottom.y} />
          <line x1={seatTubeTop.x} y1={seatTubeTop.y + 10} x2={headTubeTop.x} y2={headTubeTop.y + 6} />
          <line x1={seatTubeTop.x + 2} y1={seatTubeTop.y + 27} x2={headTubeTop.x + 4} y2={headTubeTop.y + 23} />
          <line x1={headTubeBottom.x} y1={headTubeBottom.y} x2={headTubeTop.x} y2={headTubeTop.y} />
          <line x1={headTubeBottom.x} y1={headTubeBottom.y} x2={frontHub.x} y2={frontHub.y} />
        </g>
        {/* Cool dusk tube specular highlight so black steel reads crisp against indigo night */}
        <g stroke={FRAME_HIGHLIGHT} strokeWidth={2} fill="none" opacity={0.85}>
          <line x1={seatTubeTop.x + 3} y1={seatTubeTop.y + 8} x2={headTubeTop.x - 2} y2={headTubeTop.y + 4} />
          <line x1={rearHub.x + 6} y1={rearHub.y - 6} x2={seatTubeTop.x - 4} y2={seatTubeTop.y + 14} />
          <line x1={headTubeBottom.x + 3} y1={headTubeBottom.y + 2} x2={frontHub.x - 3} y2={frontHub.y - 8} />
        </g>
        {/* Warm amber rim-light along top tubes when passing under the tea stall bulb */}
        {rimLightAmount > 0.02 && (
          <g stroke={RIM_AMBER} strokeWidth={2.5} fill="none" opacity={rimLightAmount * 0.85}>
            <line x1={seatTubeTop.x + 2} y1={seatTubeTop.y + 7} x2={headTubeTop.x} y2={headTubeTop.y + 3} />
            <line x1={rearHub.x + 2} y1={rearHub.y - 5} x2={seatTubeTop.x - 2} y2={seatTubeTop.y + 11} />
          </g>
        )}
      </g>

      {/* Enclosed retro steel chain guard */}
      <path
        d={`M ${rearHub.x - 4} ${rearHub.y - 10} L ${bottomBracket.x - 2} ${bottomBracket.y - 24} A 24 24 0 1 1 ${bottomBracket.x - 2} ${bottomBracket.y + 24} L ${rearHub.x - 4} ${rearHub.y + 10} Z`}
        fill="#171B28"
        stroke={INK}
        strokeWidth={2.6}
      />
      <path
        d={`M ${rearHub.x + 4} ${rearHub.y - 6} L ${bottomBracket.x - 4} ${bottomBracket.y - 17}`}
        fill="none"
        stroke={FRAME_HIGHLIGHT}
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.7}
      />
      <circle
        cx={bottomBracket.x}
        cy={bottomBracket.y}
        r={13}
        fill="#272D41"
        stroke={INK}
        strokeWidth={2}
      />

      {/* Seat post & classic sprung leather saddle */}
      <line
        x1={seatTubeTop.x}
        y1={seatTubeTop.y}
        x2={saddleCenter.x + 4}
        y2={saddleCenter.y + 4}
        stroke={CHROME}
        strokeWidth={7}
      />
      <path
        d={`M ${saddleCenter.x - 26} ${saddleCenter.y - 5} Q ${saddleCenter.x + 4} ${saddleCenter.y - 8} ${saddleCenter.x + 28} ${saddleCenter.y + 2} Q ${saddleCenter.x + 24} ${saddleCenter.y + 11} ${saddleCenter.x + 4} ${saddleCenter.y + 10} L ${saddleCenter.x - 22} ${saddleCenter.y + 13} Q ${saddleCenter.x - 32} ${saddleCenter.y + 7} ${saddleCenter.x - 26} ${saddleCenter.y - 5} Z`}
        fill={LEATHER}
        stroke={INK}
        strokeWidth={2.6}
      />
      <path
        d={`M ${saddleCenter.x - 22} ${saddleCenter.y + 8} Q ${saddleCenter.x + 6} ${saddleCenter.y + 4} ${saddleCenter.x + 24} ${saddleCenter.y + 5} L ${saddleCenter.x + 12} ${saddleCenter.y + 10} L ${saddleCenter.x - 19} ${saddleCenter.y + 12} Z`}
        fill={LEATHER_DARK}
      />

      {/* Chrome handlebar stem, swept-back bars, bell & curved brake cable */}
      <path
        d={`M ${handleGripFar.x + 12} ${headTubeTop.y - 2} Q ${headTubeTop.x + 28} ${headTubeTop.y - 6} ${headlampOrigin.x - 8} ${headlampOrigin.y + 20}`}
        fill="none"
        stroke={INK}
        strokeWidth={2}
        opacity={0.75}
      />
      <line
        x1={headTubeTop.x}
        y1={headTubeTop.y}
        x2={stemTop.x}
        y2={stemTop.y}
        stroke={INK}
        strokeWidth={11}
        strokeLinecap="round"
      />
      <line
        x1={headTubeTop.x}
        y1={headTubeTop.y}
        x2={stemTop.x}
        y2={stemTop.y}
        stroke={CHROME}
        strokeWidth={5.5}
        strokeLinecap="round"
      />
      {/* Far handlebar curve & grip */}
      <path
        d={`M ${stemTop.x} ${stemTop.y} Q ${stemTop.x + 6} ${handleGripFar.y - 4} ${handleGripFar.x - 6} ${handleGripFar.y}`}
        fill="none"
        stroke={CHROME_DARK}
        strokeWidth={6}
        strokeLinecap="round"
      />
      {/* Near handlebar curve & black grip */}
      <path
        d={`M ${stemTop.x} ${stemTop.y} Q ${stemTop.x + 2} ${handleGripNear.y - 2} ${handleGripNear.x - 8} ${handleGripNear.y}`}
        fill="none"
        stroke={INK}
        strokeWidth={10.5}
        strokeLinecap="round"
      />
      <path
        d={`M ${stemTop.x} ${stemTop.y} Q ${stemTop.x + 2} ${handleGripNear.y - 2} ${handleGripNear.x - 8} ${handleGripNear.y}`}
        fill="none"
        stroke={CHROME}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <line
        x1={handleGripNear.x - 10}
        y1={handleGripNear.y}
        x2={handleGripNear.x + 12}
        y2={handleGripNear.y}
        stroke={INK}
        strokeWidth={10}
        strokeLinecap="round"
      />
      {/* Tiny chrome bicycle bell */}
      <path
        d={`M ${stemTop.x + 8} ${stemTop.y - 4} A 7 7 0 0 1 ${stemTop.x + 22} ${stemTop.y - 4} Z`}
        fill={CHROME}
        stroke={INK}
        strokeWidth={1.8}
      />

      {/* Classic round chrome front dynamo headlamp */}
      <g>
        <line
          x1={headTubeBottom.x - 4}
          y1={headTubeBottom.y - 16}
          x2={headlampOrigin.x - 10}
          y2={headlampOrigin.y + 4}
          stroke={CHROME_DARK}
          strokeWidth={4}
          strokeLinecap="round"
        />
        {/* Glow bloom behind lens */}
        {headlampIntensity > 0.05 && (
          <circle
            cx={headlampOrigin.x + 8}
            cy={headlampOrigin.y}
            r={38}
            fill={`url(#${headlampGlowId})`}
            opacity={Math.min(1, headlampIntensity * 0.9)}
          />
        )}
        <path
          d={`M ${headlampOrigin.x - 14} ${headlampOrigin.y - 8} L ${headlampOrigin.x + 4} ${headlampOrigin.y - 12} L ${headlampOrigin.x + 4} ${headlampOrigin.y + 12} L ${headlampOrigin.x - 14} ${headlampOrigin.y + 8} Z`}
          fill="#262C3E"
          stroke={INK}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <ellipse
          cx={headlampOrigin.x + 5}
          cy={headlampOrigin.y}
          rx={4.5}
          ry={12}
          fill={headlampIntensity > 0.05 ? "#FFF7CE" : "#8FA0B8"}
          stroke={INK}
          strokeWidth={2}
        />
      </g>
    </g>
  );
};
