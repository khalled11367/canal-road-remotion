import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { KarthikAction, type KarthikAction as ActionType } from "../characters/karthik/KarthikPose";

const DaylightStage: React.FC<{ scrollX?: number; label: string }> = ({
  scrollX = 0,
  label,
}) => (
  <AbsoluteFill
    style={{
      background:
        "linear-gradient(180deg, #bae6fd 0%, #e0f2fe 54%, #fef3c7 100%)",
    }}
  >
    <svg
      width="1280"
      height="720"
      viewBox="0 0 1280 720"
      style={{ position: "absolute", inset: 0 }}
    >
      {/* Sun */}
      <circle cx="1060" cy="138" r="52" fill="#fde68a" opacity="0.65" />
      <circle cx="1060" cy="138" r="36" fill="#fef08a" />

      {/* Distant gentle hills */}
      <path
        d="M0 492 Q280 392 560 462 T1280 440 L1280 720 L0 720 Z"
        fill="#a7f3d0"
        opacity="0.72"
      />
      <path
        d="M0 540 Q360 472 740 530 T1280 496 L1280 720 L0 720 Z"
        fill="#6ee7b7"
        opacity="0.58"
      />

      {/* Village canal road ground band */}
      <rect x="0" y="618" width="1280" height="102" fill="#d6cbb8" />
      <rect x="0" y="612" width="1280" height="8" fill="#b8a890" />

      {/* Scrolling dashed road marks during Walk / Run */}
      {Array.from({ length: 14 }).map((_, i) => {
        const x = ((i * 120 - (scrollX % 120)) + 120) % 1680 - 120;
        return (
          <rect
            key={i}
            x={x}
            y="664"
            width="54"
            height="6"
            rx="3"
            fill="#f1ece1"
            opacity="0.75"
          />
        );
      })}
    </svg>

    <div
      style={{
        position: "absolute",
        top: 26,
        left: 32,
        padding: "8px 18px",
        borderRadius: 999,
        backgroundColor: "rgba(15, 23, 42, 0.78)",
        color: "#f8fafc",
        fontFamily: "system-ui, -apple-system, sans-serif",
        fontSize: 20,
        fontWeight: 600,
        letterSpacing: "0.02em",
      }}
    >
      {label}
    </div>
  </AbsoluteFill>
);

const NightSleepStage: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const zCycle = (localFrame % 60) / 60;
  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #0f172a 0%, #1e293b 65%, #334155 100%)",
      }}
    >
      <svg
        width="1280"
        height="720"
        viewBox="0 0 1280 720"
        style={{ position: "absolute", inset: 0 }}
      >
        {/* Stars */}
        {[
          [180, 110, 2.5],
          [340, 165, 2],
          [520, 88, 3],
          [730, 140, 2],
          [880, 96, 2.6],
          [1160, 190, 2.2],
          [260, 240, 1.8],
          [640, 210, 2],
        ].map(([cx, cy, r], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill="#fef9c3"
            opacity={0.55 + Math.sin(localFrame * 0.12 + i) * 0.35}
          />
        ))}
        {/* Soft moon */}
        <circle cx="1040" cy="135" r="46" fill="#fef08a" opacity="0.95" />
        <circle cx="1058" cy="122" r="38" fill="#131e33" />
        {/* Floor */}
        <rect x="0" y="618" width="1280" height="102" fill="#1e293b" />
        <rect x="0" y="612" width="1280" height="6" fill="#475569" />

        {/* Wooden cot + blue mattress + white pillow */}
        <rect x="330" y="476" width="620" height="32" rx="6" fill="#93c5fd" />
        <rect x="338" y="446" width="114" height="32" rx="14" fill="#f1f5f9" />
        <rect x="322" y="508" width="636" height="24" rx="4" fill="#784a2a" />
        <rect x="342" y="532" width="20" height="84" fill="#5c381e" />
        <rect x="918" y="532" width="20" height="84" fill="#5c381e" />

        {/* Floating Z z z */}
        {[0, 1, 2].map((idx) => {
          const p = (zCycle + idx * 0.33) % 1;
          const x = 490 + idx * 38 + Math.sin(p * Math.PI * 2) * 12;
          const y = 390 - p * 115;
          const op = interpolate(p, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
          const sz = 24 + idx * 10;
          return (
            <text
              key={idx}
              x={x}
              y={y}
              fill="#e2e8f0"
              opacity={op}
              fontFamily="system-ui, -apple-system, sans-serif"
              fontSize={sz}
              fontWeight="700"
            >
              Z
            </text>
          );
        })}
      </svg>

      <div
        style={{
          position: "absolute",
          top: 26,
          left: 32,
          padding: "8px 18px",
          borderRadius: 999,
          backgroundColor: "rgba(241, 245, 249, 0.16)",
          color: "#f8fafc",
          fontFamily: "system-ui, -apple-system, sans-serif",
          fontSize: 20,
          fontWeight: 600,
          letterSpacing: "0.02em",
        }}
      >
        12/12 · Sleep
      </div>
    </AbsoluteFill>
  );
};

export const KarthikActionsTest: React.FC = () => {
  const frame = useCurrentFrame();
  const segment = Math.min(11, Math.floor(frame / 60));
  const local = frame % 60;
  const k = local / 60;

  if (segment === 11) {
    return (
      <AbsoluteFill>
        <NightSleepStage localFrame={local} />
        <div
          style={{
            position: "absolute",
            left: 332,
            top: 259,
            width: 620,
            height: 317,
            overflow: "visible",
          }}
        >
          <KarthikAction
            action="sleep"
            t={k}
            style={{ width: 620, height: 317, overflow: "visible" }}
          />
        </div>
      </AbsoluteFill>
    );
  }

  const config: Record<number, { action: ActionType; label: string; t: number; scroll?: number }> = {
    0: { action: "walk", label: "1/12 · Walk (Fixed v10)", t: (local / 30) % 1, scroll: local * 9.7 },
    1: { action: "run", label: "2/12 · Run (Fixed v10)", t: (local / 24) % 1, scroll: local * 25.7 },
    2: { action: "jump", label: "3/12 · Jump", t: k },
    3: { action: "crouch", label: "4/12 · Crouch", t: k },
    4: { action: "wave", label: "5/12 · Wave", t: k },
    5: { action: "talk", label: "6/12 · Talk (Lip-Sync)", t: k },
    6: { action: "pickup", label: "7/12 · Pick Up", t: k },
    7: { action: "hold", label: "8/12 · Hold", t: k },
    8: { action: "sad", label: "9/12 · Sad", t: k },
    9: { action: "angry", label: "10/12 · Angry", t: k },
    10: { action: "sit", label: "11/12 · Sit", t: k },
  };
  const { action, label, t, scroll = 0 } = config[segment];

  const charScale = 0.62;
  const isMediumWide = action === "run" || action === "pickup";
  const charW = (isMediumWide ? 600 : 420) * charScale;
  const charH = 900 * charScale;
  const floorY = 634;
  const charTop = floorY - 855 * charScale;
  const charLeft = 640 - charW / 2;

  return (
    <AbsoluteFill>
      <DaylightStage scrollX={scroll} label={label} />

      {/* Simple clean wooden park bench behind seated Karthik */}
      {segment === 10 && (
        <svg
          width="1280"
          height="720"
          viewBox="0 0 1280 720"
          style={{ position: "absolute", inset: 0 }}
        >
          <rect x="548" y="524" width="142" height="16" rx="4" fill="#925e34" />
          <rect x="558" y="540" width="12" height="94" fill="#664022" />
          <rect x="668" y="540" width="12" height="94" fill="#664022" />
          <rect x="546" y="426" width="14" height="100" rx="3" fill="#664022" />
          <rect x="542" y="434" width="18" height="36" rx="4" fill="#925e34" />
        </svg>
      )}

      <div
        style={{
          position: "absolute",
          left: charLeft,
          top: charTop,
          width: charW,
          height: charH,
          overflow: "visible",
        }}
      >
        <KarthikAction
          action={action}
          t={t}
          style={{ width: charW, height: charH, overflow: "visible" }}
        />
      </div>
    </AbsoluteFill>
  );
};
