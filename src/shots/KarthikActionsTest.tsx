import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  DEMO_TALK_CUES,
  KarthikAction,
  sampleLipSyncAtFrame,
  type KarthikAction as ActionType,
} from "../characters/karthik/KarthikPose";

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
      <circle cx="1060" cy="138" r="52" fill="#fde68a" opacity="0.65" />
      <circle cx="1060" cy="138" r="36" fill="#fef08a" />
      <path d="M0 492 Q280 392 560 462 T1280 440 L1280 720 L0 720 Z" fill="#a7f3d0" opacity="0.72" />
      <path d="M0 540 Q360 472 740 530 T1280 496 L1280 720 L0 720 Z" fill="#6ee7b7" opacity="0.58" />
      <rect x="0" y="618" width="1280" height="102" fill="#d6cbb8" />
      <rect x="0" y="612" width="1280" height="8" fill="#b8a890" />
      {Array.from({ length: 14 }).map((_, i) => {
        const x = ((i * 120 - (scrollX % 120)) + 120) % 1680 - 120;
        return (
          <rect key={i} x={x} y="664" width="54" height="6" rx="3" fill="#f1ece1" opacity="0.75" />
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
        backgroundColor: "rgba(15, 23, 42, 0.8)",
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
      <svg width="1280" height="720" viewBox="0 0 1280 720" style={{ position: "absolute", inset: 0 }}>
        {[
          [180, 110, 2.5], [340, 165, 2], [520, 88, 3], [730, 140, 2],
          [880, 96, 2.6], [1160, 190, 2.2], [260, 240, 1.8], [640, 210, 2],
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
        <circle cx="1040" cy="135" r="46" fill="#fef08a" opacity="0.95" />
        <circle cx="1058" cy="122" r="38" fill="#131e33" />
        <rect x="0" y="618" width="1280" height="102" fill="#1e293b" />
        <rect x="0" y="612" width="1280" height="6" fill="#475569" />
        <rect x="330" y="476" width="620" height="32" rx="6" fill="#93c5fd" />
        <rect x="338" y="446" width="114" height="32" rx="14" fill="#f1f5f9" />
        <rect x="322" y="508" width="636" height="24" rx="4" fill="#784a2a" />
        <rect x="342" y="532" width="20" height="84" fill="#5c381e" />
        <rect x="918" y="532" width="20" height="84" fill="#5c381e" />
        {[0, 1, 2].map((idx) => {
          const p = (zCycle + idx * 0.33) % 1;
          const x = 490 + idx * 38 + Math.sin(p * Math.PI * 2) * 12;
          const y = 390 - p * 115;
          const op = interpolate(p, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);
          return (
            <text
              key={idx}
              x={x}
              y={y}
              fill="#e2e8f0"
              opacity={op}
              fontFamily="system-ui, -apple-system, sans-serif"
              fontSize={24 + idx * 10}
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
        15/15 · Sleep
      </div>
    </AbsoluteFill>
  );
};

export const KarthikActionsTest: React.FC = () => {
  const frame = useCurrentFrame();
  const segment = Math.min(14, Math.floor(frame / 60));
  const local = frame % 60;
  const k = local / 60;

  if (segment === 14) {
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
    0: { action: "walk", label: "1/15 · Walk (v12)", t: (local / 30) % 1, scroll: local * 9.7 },
    1: { action: "walkHappy", label: "2/15 · Walk: Happy Bounce", t: (local / 28) % 1, scroll: local * 11.4 },
    2: { action: "walkSad", label: "3/15 · Walk: Sad Shuffle", t: (local / 42) % 1, scroll: local * 4.6 },
    3: { action: "walkAngry", label: "4/15 · Walk: Angry Stomp", t: (local / 26) % 1, scroll: local * 11.6 },
    4: { action: "walkSneak", label: "5/15 · Walk: Sneak Tiptoe", t: (local / 40) % 1, scroll: local * 5.8 },
    5: { action: "run", label: "6/15 · Run (Flight)", t: (local / 24) % 1, scroll: local * 25.7 },
    6: { action: "jump", label: "7/15 · Jump (Squash & Stretch)", t: k },
    7: { action: "doubleTake", label: "8/15 · Double-Take (Eyes First!)", t: k },
    8: { action: "talk", label: "9/15 · Talk (8-Shape Lip-Sync)", t: k },
    9: { action: "holdChai", label: "10/15 · Cutting Chai Grip (v12)", t: k },
    10: { action: "holdHeavy", label: "11/15 · Heavy Box (Back Lean)", t: k },
    11: { action: "sitDown", label: "12/15 · Sit Down (Weight Shift)", t: k },
    12: { action: "sad", label: "13/15 · Sad", t: k },
    13: { action: "angry", label: "14/15 · Angry", t: k },
  };
  const { action, label, t, scroll = 0 } = config[segment];

  const charScale = 0.62;
  const isMediumWide =
    action === "run" ||
    action === "pickup" ||
    action === "walkHappy" ||
    action === "walkAngry" ||
    action === "walkSneak" ||
    action === "holdHeavy" ||
    action === "holdChai" ||
    action === "wave" ||
    action === "talk" ||
    action === "doubleTake";
  const charW = (isMediumWide ? 600 : 420) * charScale;
  const charH = 900 * charScale;
  const floorY = 634;
  const charTop = floorY - 855 * charScale;
  const charLeft = 640 - charW / 2;

  const activePhoneme = segment === 8 ? sampleLipSyncAtFrame(DEMO_TALK_CUES, local, 2) : undefined;

  return (
    <AbsoluteFill>
      <DaylightStage scrollX={scroll} label={label} />

      {/* Wooden bench behind Sit Down */}
      {segment === 11 && (
        <svg width="1280" height="720" viewBox="0 0 1280 720" style={{ position: "absolute", inset: 0 }}>
          <rect x="548" y="524" width="142" height="16" rx="4" fill="#925e34" />
          <rect x="558" y="540" width="12" height="94" fill="#664022" />
          <rect x="668" y="540" width="12" height="94" fill="#664022" />
          <rect x="546" y="426" width="14" height="100" rx="3" fill="#664022" />
          <rect x="542" y="434" width="18" height="36" rx="4" fill="#925e34" />
        </svg>
      )}

      {/* Scripted speech bubble showing live phoneme code for 9/14 Talk */}
      {segment === 8 && (
        <div
          style={{
            position: "absolute",
            left: 745,
            top: 120,
            padding: "14px 22px",
            borderRadius: 18,
            backgroundColor: "#ffffff",
            boxShadow: "0 10px 28px rgba(15, 23, 42, 0.14)",
            fontFamily: "system-ui, -apple-system, sans-serif",
            color: "#0f172a",
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 700 }}>&ldquo;Hey! Where&rsquo;s that box?&rdquo;</div>
          <div style={{ fontSize: 15, color: "#475569", marginTop: 4 }}>
            Viseme: <strong style={{ color: "#d97706" }}>{activePhoneme}</strong> (2f audio lead)
          </div>
        </div>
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
          phoneme={activePhoneme}
          style={{ width: charW, height: charH, overflow: "visible" }}
        />
      </div>
    </AbsoluteFill>
  );
};
