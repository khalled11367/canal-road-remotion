import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Karthik, type KarthikView } from "../characters/karthik/Karthik";

interface Beat {
  start: number;
  end: number;
  view: KarthikView;
  label: string;
}

const BEATS: readonly Beat[] = [
  { start: 0, end: 30, view: "front", label: "0° Front" },
  { start: 30, end: 54, view: "three-quarter", label: "35° 3/4" },
  { start: 54, end: 78, view: "deep-three-quarter", label: "60° Deep 3/4" },
  { start: 78, end: 102, view: "side", label: "90° Side" },
  { start: 102, end: 126, view: "rear-three-quarter", label: "135° Rear 3/4" },
  { start: 126, end: 150, view: "back", label: "180° Back" },
];

const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);

const blinkAt = (frame: number): number => {
  // Natural quick double-blink timing on front & 3/4 beats
  const windows: readonly [number, number][] = [
    [16, 22],
    [40, 46],
    [88, 94],
  ];
  for (const [s, e] of windows) {
    if (frame >= s && frame <= e) {
      const mid = (s + e) / 2;
      return frame <= mid
        ? interpolate(frame, [s, mid], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : interpolate(frame, [mid, e], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    }
  }
  return 0;
};

/**
 * Tiny 5-second (150 frames @ 30 fps) turnaround preview of locked `karthik-v24`.
 * Pure-code SVG on a warm Canal Road morning stage with 3-plane parallax & subtle camera push-in.
 */
export const KarthikFiveSecDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS.find((b) => frame >= b.start && frame < b.end) ?? BEATS[BEATS.length - 1];
  const local = frame - beat.start;

  // Camera dolly push-in across 5 seconds (calm cubic ease)
  const camProgress = interpolate(frame, [0, 149], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camScale = 1 + camProgress * 0.06;
  const parallaxFar = -camProgress * 18;
  const parallaxMid = -camProgress * 42;
  const parallaxFg = -camProgress * 66;

  // Snappy 5-frame turnaround settle on every angle change
  const turnP =
    beat.start === 0
      ? 1
      : interpolate(local, [0, 5], [0, 1], {
          easing: EXPO_OUT,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const charScaleX = 0.92 + turnP * 0.08;
  const charShiftX = (1 - turnP) * -10;

  // Living idle breathing + gentle arm sway + natural blinks
  const breathe = Math.sin((frame / 30) * Math.PI * 1.1) * 2.2;
  const armSway = Math.sin((frame / 30) * Math.PI * 0.75) * 1.4;
  const headTilt = Math.sin((frame / 30) * Math.PI * 0.5) * 1.2;
  const blink = blinkAt(frame);

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #D9EEF7 0%, #F4E9CE 62%, #F6DFB0 100%)",
        overflow: "hidden",
      }}
    >
      {/* Plane 1: Far morning sky, sun & distant hills */}
      <svg
        width="1280"
        height="720"
        viewBox="0 0 1280 720"
        style={{ position: "absolute", inset: 0 }}
      >
        <g transform={`translate(${parallaxFar.toFixed(2)} 0)`}>
          <circle cx="1010" cy="148" r="76" fill="#FDE68A" opacity="0.48" />
          <circle cx="1010" cy="148" r="46" fill="#FEF3C7" opacity="0.92" />
          <path
            d="M-60 460 Q210 385 490 438 T1080 412 T1400 445 L1400 720 L-60 720 Z"
            fill="#C7DCCB"
            opacity="0.72"
          />
          <path
            d="M-60 492 Q280 435 610 478 T1360 456 L1360 720 L-60 720 Z"
            fill="#A6C4B2"
            opacity="0.72"
          />
        </g>

        {/* Plane 2: Midground Canal water, parapet wall & soft trees */}
        <g transform={`translate(${parallaxMid.toFixed(2)} 0)`}>
          <g fill="#7EA08F" opacity="0.7">
            <ellipse cx="185" cy="405" rx="76" ry="56" />
            <ellipse cx="242" cy="422" rx="52" ry="42" />
            <rect x="202" y="438" width="14" height="84" fill="#6F5947" />
            <ellipse cx="1115" cy="396" rx="84" ry="58" />
            <ellipse cx="1052" cy="418" rx="54" ry="40" />
            <rect x="1098" y="432" width="15" height="90" fill="#6F5947" />
          </g>
          {/* Canal water strip */}
          <rect x="-80" y="510" width="1480" height="58" fill="#8FB6C4" />
          <line x1="80" y1="530" x2="260" y2="530" stroke="#E0F2FE" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
          <line x1="560" y1="544" x2="820" y2="544" stroke="#E0F2FE" strokeWidth="2.2" strokeLinecap="round" opacity="0.45" />
          <line x1="980" y1="528" x2="1170" y2="528" stroke="#E0F2FE" strokeWidth="2.4" strokeLinecap="round" opacity="0.5" />
          {/* Canal concrete parapet & posts */}
          <rect x="-80" y="502" width="1480" height="10" fill="#D6C9B4" />
          <rect x="-80" y="512" width="1480" height="4" fill="#B5A48B" />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x={i * 128 - 40} y="486" width="12" height="26" rx="2" fill="#C7B8A0" />
          ))}
        </g>

        {/* Plane 3: Sidewalk pavement */}
        <g transform={`translate(${parallaxFg.toFixed(2)} 0)`}>
          <rect x="-100" y="568" width="1520" height="152" fill="#DFD3BF" />
          <rect x="-100" y="562" width="1520" height="10" fill="#BEB09A" />
          {Array.from({ length: 10 }).map((_, i) => (
            <line
              key={i}
              x1={i * 170 - 40}
              y1="572"
              x2={i * 170 - 110}
              y2="720"
              stroke="#C9BA9F"
              strokeWidth="2"
              opacity="0.7"
            />
          ))}
        </g>
      </svg>

      {/* Hero Character Plane (Karthik v24, pure-code SVG, camera push-in centered on torso) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
          paddingBottom: 28,
          transform: `scale(${camScale.toFixed(4)})`,
          transformOrigin: "50% 62%",
        }}
      >
        <div
          style={{
            transform: `translateX(${charShiftX.toFixed(2)}px) scaleX(${charScaleX.toFixed(4)})`,
            transformOrigin: "50% 100%",
          }}
        >
          <Karthik
            view={beat.view}
            expression="neutral"
            mouth="smile"
            blink={blink}
            headTilt={headTilt}
            breathe={breathe}
            leftArmDeg={-armSway}
            rightArmDeg={armSway}
            showShadow
            style={{ width: 300, height: 643, display: "block" }}
          />
        </div>
      </div>

      {/* Crisp minimal angle badge (≤ 3 words, zero generic glow/particles) */}
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 34,
          padding: "8px 18px",
          borderRadius: 999,
          backgroundColor: "#1F304D",
          color: "#FAF8F4",
          fontFamily: "Segoe UI, system-ui, -apple-system, sans-serif",
          fontSize: 20,
          fontWeight: 600,
          letterSpacing: "0.02em",
          boxShadow: "0 4px 14px rgba(15, 23, 42, 0.16)",
        }}
      >
        {beat.label}
      </div>

      {/* Subtle corner model tag */}
      <div
        style={{
          position: "absolute",
          top: 34,
          right: 36,
          color: "#1F304D",
          opacity: 0.72,
          fontFamily: "Segoe UI, system-ui, -apple-system, sans-serif",
          fontSize: 16,
          fontWeight: 600,
          letterSpacing: "0.04em",
        }}
      >
        karthik-v24
      </div>

      {/* Subtle bottom progress bar showing the 5s turnaround sweep */}
      <div
        style={{
          position: "absolute",
          left: 34,
          right: 34,
          bottom: 18,
          height: 4,
          borderRadius: 2,
          backgroundColor: "rgba(31, 48, 77, 0.16)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${((frame + 1) / 150) * 100}%`,
            height: "100%",
            backgroundColor: "#F2B83B",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
