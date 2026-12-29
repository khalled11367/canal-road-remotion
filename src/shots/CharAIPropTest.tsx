import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Char } from "../charai/char.esm.js";
import { CHARAI_SKINS, kisanSkin } from "../charai/skins";
import { registerCharAIProps } from "../charai/props";

const GROUND_Y = 590;

// Remove bamboo stick so both of Kisan's hands grip the heavy cardboard box cleanly!
const kisanCarrier = {
  ...kisanSkin,
  name: "kisancarry",
  wear: {
    top: (kisanSkin.wear as Record<string, unknown>).top,
    legs: (kisanSkin.wear as Record<string, unknown>).legs,
  },
};

const PROP_SKINS = {
  ...CHARAI_SKINS,
  kisancarry: kisanCarrier,
};

const CHARAI_PROP_SCRIPT = `
film "Front View and Prop Test" 8s
stage width=1280 ground=${GROUND_Y} scale=92
actor Kisan = skin kisancarry at 220
actor Priya = skin priya at 840 facing left
prop box as Box at 220

0.0  cam: cut(to=560, zoom=1)
0.0  Kisan: hold(prop=Box, how=front, weight=1, quick=1)
0.0  Kisan: walk(to=510, gait=carry)
2.2  cam: frame(on=Kisan, top=head, bottom=hip, x=0.45, over=0.5)
2.4  Kisan: say("This box is heavy, Priya!", for=1.9)
4.6  cam: frame(on=Priya, top=head, bottom=knee, x=0.5, over=0.45)
5.0  Priya: turn(to=front), mood(happy)
5.2  Priya: clap(for=1.2)
5.4  Priya: say("Thank you, Kisan dada!", for=1.8, style=excited)
`.trim();

/**
 * 8-second CharAI showcase: heavy box carry walk -> tight waist-up close-up -> front-view turn, clap & lip-sync.
 * Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)
 */
export const CharAIPropTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const film = useMemo(() => {
    registerCharAIProps();
    const dummy = { innerHTML: "", style: {} as Record<string, string> };
    return Char.mount(dummy, {
      script: CHARAI_PROP_SCRIPT,
      skins: PROP_SKINS,
      width: 1280,
      height: 720,
    }).film;
  }, []);

  const t = frame / fps;
  const svgMarkup = film.frame(t);
  const label =
    t < 2.2
      ? "1. HEAVY BOX CARRY WALK"
      : t < 4.6
        ? "2. CLOSE-UP: HANDS + PROP + TALKING"
        : "3. FRONT VIEW: TURN + CLAP + LIP-SYNC";

  return (
    <AbsoluteFill style={{ backgroundColor: "#F2E4B1", overflow: "hidden" }}>
      {/* Warm village daylight backdrop */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={1280}
        height={720}
        viewBox="0 0 1280 720"
        style={{ position: "absolute", inset: 0, zIndex: 1 }}
      >
        <defs>
          <linearGradient id="cp-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D9C890" />
            <stop offset="62%" stopColor="#F2E4B1" />
            <stop offset="100%" stopColor="#F7EECF" />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1280} height={720} fill="url(#cp-sky)" />
        <circle cx={1040} cy={170} r={58} fill="#FFF2CA" opacity={0.85} />
        <ellipse cx={280} cy={155} rx={110} ry={26} fill="#75A7AB" opacity={0.32} />
        <ellipse cx={740} cy={120} rx={125} ry={28} fill="#75A7AB" opacity={0.28} />
        <ellipse cx={160} cy={500} rx={130} ry={95} fill="#5C7A63" opacity={0.42} />
        <ellipse cx={1130} cy={490} rx={150} ry={105} fill="#4F6B56" opacity={0.42} />
        <rect x={0} y={530} width={1280} height={60} fill="#B86B43" opacity={0.55} />
        <rect x={0} y={GROUND_Y} width={1280} height={130} fill="#9A492A" />
        <rect x={0} y={GROUND_Y} width={1280} height={10} fill="#7E391F" opacity={0.5} />
      </svg>

      {/* Transparent CharAI SVG stage */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          width: 1280,
          height: 720,
          zIndex: 2,
        }}
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
      />

      {/* Explicit z-index label bar */}
      <div
        style={{
          position: "absolute",
          top: 22,
          left: 26,
          zIndex: 10,
          backgroundColor: "rgba(35, 25, 20, 0.78)",
          color: "#F7EECF",
          padding: "8px 16px",
          borderRadius: 8,
          fontFamily: "Segoe UI, sans-serif",
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: "0.05em",
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
};
