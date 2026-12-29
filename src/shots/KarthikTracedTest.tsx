import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const blinkAmount = (frame: number, center: number) =>
  interpolate(
    frame,
    [center - 4, center - 1, center + 1, center + 4],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

const DaylightBackdrop: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "linear-gradient(180deg, #bae6fd 0%, #e0f2fe 50%, #fef3c7 100%)",
    }}
  >
    <svg
      width="1280"
      height="720"
      viewBox="0 0 1280 720"
      style={{ position: "absolute", inset: 0 }}
    >
      {/* Warm soft sun */}
      <circle cx="1020" cy="148" r="68" fill="#fde68a" opacity="0.55" />
      <circle cx="1020" cy="148" r="44" fill="#fef08a" opacity="0.9" />

      {/* Distant soft hills */}
      <path
        d="M0 498 Q260 390 540 462 T1060 442 Q1190 426 1280 462 L1280 720 L0 720 Z"
        fill="#a7f3d0"
        opacity="0.7"
      />
      <path
        d="M0 545 Q340 470 720 532 T1280 500 L1280 720 L0 720 Z"
        fill="#6ee7b7"
        opacity="0.55"
      />

      {/* Simple clean village canal-road band */}
      <rect x="0" y="592" width="1280" height="128" fill="#d6cbb8" />
      <rect x="0" y="586" width="1280" height="10" fill="#b8a890" />
      <line
        x1="0"
        y1="654"
        x2="1280"
        y2="654"
        stroke="#e7dfd0"
        strokeWidth="4"
        strokeDasharray="32 28"
        opacity="0.65"
      />

      {/* Soft grounded shadow right beneath Karthik's sneakers */}
      <ellipse cx="640" cy="642" rx="108" ry="15" fill="#7a6d5d" opacity="0.34" />
    </svg>

    <div
      style={{
        position: "absolute",
        top: 26,
        left: 30,
        padding: "7px 15px",
        borderRadius: 999,
        backgroundColor: "rgba(30, 41, 59, 0.72)",
        color: "#f8fafc",
        fontFamily: "system-ui, -apple-system, sans-serif",
        fontSize: 18,
        fontWeight: 600,
        letterSpacing: "0.02em",
      }}
    >
      Karthik · Traced Vector SVG Test (Zero Rive)
    </div>
  </AbsoluteFill>
);

const EyelidOverlay: React.FC<{ amount: number }> = ({ amount }) => {
  if (amount <= 0.01) {
    return null;
  }
  const lidScaleY = amount;
  return (
    <svg
      width="150"
      height="187"
      viewBox="353 68 150 187"
      style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
    >
      {/* Left eye (viewer's left) measured center (396, 173) */}
      <g transform={`translate(396 165) scale(1 ${lidScaleY})`}>
        <ellipse cx="0" cy="8" rx="13.5" ry="9" fill="#c7865b" />
        <path
          d="M-12.5 11 Q0 16 12.5 10"
          fill="none"
          stroke="#2a1e1b"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
      {/* Right eye (viewer's right) measured center (446, 172) */}
      <g transform={`translate(446 164) scale(1 ${lidScaleY})`}>
        <ellipse cx="0" cy="8" rx="14" ry="9" fill="#c7865b" />
        <path
          d="M-13 10 Q0 15.5 13 10.5"
          fill="none"
          stroke="#2a1e1b"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

export const KarthikTracedTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Slow subtle camera push-in (1.00 -> 1.04)
  const camScale = interpolate(frame, [0, 120], [1, 1.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Gentle breathing & upper-body life
  const breatheY = Math.sin(t * Math.PI * 1.1) * 2.5;
  const headTilt =
    Math.sin(t * Math.PI * 0.9) * 3.2 +
    interpolate(frame, [28, 52, 92, 114], [0, -3.5, -2.5, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  // Friendly gentle arm swing (kept within ±28° so tucked shoulder domes stay cleanly hidden behind torso)
  const armRightDeg = Math.sin(t * Math.PI * 0.9) * 4.5 + 1.5;
  const gesture = interpolate(frame, [18, 42, 66, 90, 108], [0, -24, -18, -26, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const armLeftDeg = gesture + Math.sin(t * Math.PI * 1.0) * 2.5;

  // Subtle grounded leg sway / shift
  const hipSwayX = Math.sin(t * Math.PI * 0.65) * 4;
  const legSwayDeg = Math.sin(t * Math.PI * 0.65) * 1.2;

  // Natural eye blinks
  const blink = Math.max(blinkAmount(frame, 36), blinkAmount(frame, 94));

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${camScale})`,
          transformOrigin: "640px 420px",
        }}
      >
        <DaylightBackdrop />

        {/* Karthik 6-part pure-SVG rig positioned in exact 864x1152 reference space, scaled cleanly onto ground line */}
        <div
          style={{
            position: "absolute",
            left: 640 - 432,
            top: 340 - 576,
            width: 864,
            height: 1152,
            transform: "scale(0.57)",
            transformOrigin: "432px 576px",
          }}
        >
          {/* Legs (back layer, subtly grounded at hip pivot) */}
          <Img
            src={staticFile("art/karthik-svg/05_leg_right.svg")}
            style={{
              position: "absolute",
              left: 270,
              top: 556,
              width: 163,
              height: 525,
              transform: `rotate(${legSwayDeg}deg)`,
              transformOrigin: "114px 44px",
            }}
          />
          <Img
            src={staticFile("art/karthik-svg/06_leg_left.svg")}
            style={{
              position: "absolute",
              left: 424,
              top: 556,
              width: 153,
              height: 550,
              transform: `rotate(${-legSwayDeg * 0.8}deg)`,
              transformOrigin: "46px 44px",
            }}
          />

          {/* Upper body group (gentle breath + hip shift) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `translate(${hipSwayX}px, ${breatheY}px)`,
            }}
          >
            {/* Arms behind torso shoulder curve */}
            <Img
              src={staticFile("art/karthik-svg/03_arm_right.svg")}
              style={{
                position: "absolute",
                left: 263,
                top: 281,
                width: 120,
                height: 415,
                transform: `rotate(${armRightDeg}deg)`,
                transformOrigin: "81px 61px",
              }}
            />
            <Img
              src={staticFile("art/karthik-svg/04_arm_left.svg")}
              style={{
                position: "absolute",
                left: 480,
                top: 281,
                width: 123,
                height: 425,
                transform: `rotate(${armLeftDeg}deg)`,
                transformOrigin: "34px 61px",
              }}
            />

            {/* Torso + exact neck + collar */}
            <Img
              src={staticFile("art/karthik-svg/02_torso_with_neck.svg")}
              style={{
                position: "absolute",
                left: 324,
                top: 210,
                width: 223,
                height: 416,
              }}
            />

            {/* Head + smooth eyelids pivoting naturally around neck joint */}
            <div
              style={{
                position: "absolute",
                left: 353,
                top: 68,
                width: 150,
                height: 187,
                transform: `rotate(${headTilt}deg)`,
                transformOrigin: "75px 172px",
              }}
            >
              <Img
                src={staticFile("art/karthik-svg/01_head.svg")}
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: 150,
                  height: 187,
                }}
              />
              <EyelidOverlay amount={blink} />
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
