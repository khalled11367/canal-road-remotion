import React from "react";
import { RemotionRiveCanvas } from "@remotion/rive";
import {
  AbsoluteFill,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";

const RIVE_SRC = staticFile("rive/skins_demo.riv");
const ARTBOARD = "Skin Demo";

const FlatBackdrop: React.FC<{ label: string }> = ({ label }) => {
  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #dbeafe 0%, #eff6ff 58%, #fef3c7 100%)",
      }}
    >
      {/* Distant soft hills */}
      <svg
        width="1280"
        height="720"
        viewBox="0 0 1280 720"
        style={{ position: "absolute", inset: 0 }}
      >
        <circle cx="1060" cy="145" r="56" fill="#fde68a" opacity="0.9" />
        <path
          d="M0 515 Q260 405 560 475 T1280 445 L1280 720 L0 720 Z"
          fill="#bfdbfe"
        />
        <path
          d="M0 565 Q340 490 710 545 T1280 515 L1280 720 L0 720 Z"
          fill="#93c5fd"
          opacity="0.55"
        />
        {/* Clean flat ground band */}
        <rect x="0" y="592" width="1280" height="128" fill="#334155" />
        <rect x="0" y="592" width="1280" height="6" fill="#475569" />
        {/* Soft grounding ellipse */}
        <ellipse cx="640" cy="608" rx="120" ry="16" fill="#1e293b" opacity="0.35" />
      </svg>

      {/* Subtle corner badge */}
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 32,
          padding: "8px 16px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 23, 42, 0.72)",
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
};

export const RiveSkinsTest: React.FC = () => {
  const frame = useCurrentFrame();
  const phaseLabel =
    frame < 60
      ? "Rive · Idle (0.0s – 2.0s)"
      : "Rive · Run (2.0s – 4.0s)";

  return (
    <AbsoluteFill>
      <FlatBackdrop label={phaseLabel} />

      <Sequence durationInFrames={60} name="Idle">
        <RemotionRiveCanvas
          src={RIVE_SRC}
          artboard={ARTBOARD}
          animation="Idle"
          fit="contain"
          alignment="center"
          style={{
            position: "absolute",
            inset: 0,
            transform: "translateY(-14px)",
          }}
        />
      </Sequence>

      <Sequence from={60} durationInFrames={60} name="Run">
        <RemotionRiveCanvas
          src={RIVE_SRC}
          artboard={ARTBOARD}
          animation="Run"
          fit="contain"
          alignment="center"
          style={{
            position: "absolute",
            inset: 0,
            transform: "translateY(-14px)",
          }}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
