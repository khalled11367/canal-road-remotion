import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Char } from "../charai/char.esm.js";
import { CHARAI_SKINS } from "../charai/skins";

const GROUND_Y = 590;

const CHARAI_SCRIPT = `
film "Chai Break" 8s
stage width=1280 ground=${GROUND_Y} scale=92
actor Kisan = skin kisan at 220
actor Chaiwala = skin chaiwala at 880 facing left

0.0  cam: cut(to=640, zoom=1)
0.0  Kisan: walk(to=510), mood(happy)
+0   Kisan: wave(), mood(happy)
+0   Kisan: say("Namaste bhai! One chai please.", for=1.8)
+0.1 Chaiwala: wave(), mood(happy)
+0   Chaiwala: say("Coming right up!", for=1.4, style=excited)
`.trim();

/**
 * Deterministic Remotion wrapper for CharAI (pure function of frame/fps — zero DOM race conditions!).
 * Characters: CharAI by riponcm, https://github.com/riponcm/CharAI (CC BY 4.0)
 */
export const CharAITest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const film = useMemo(() => {
    const dummy = { innerHTML: "", style: {} as Record<string, string> };
    return Char.mount(dummy, {
      script: CHARAI_SCRIPT,
      skins: CHARAI_SKINS,
      width: 1280,
      height: 720,
    }).film;
  }, []);

  const svgMarkup = film.frame(frame / fps);

  return (
    <AbsoluteFill style={{ backgroundColor: "#F2E4B1", overflow: "hidden" }}>
      {/* Simple warm village backdrop behind CharAI's transparent stage (ground strictly at y=590) */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={1280}
        height={720}
        viewBox="0 0 1280 720"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <linearGradient id="ca-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D9C890" />
            <stop offset="62%" stopColor="#F2E4B1" />
            <stop offset="100%" stopColor="#F7EECF" />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1280} height={720} fill="url(#ca-sky)" />
        {/* Warm sun disc */}
        <circle cx={1020} cy={175} r={62} fill="#FFF2CA" opacity={0.85} />
        {/* Soft teal clouds */}
        <ellipse cx={260} cy={160} rx={110} ry={28} fill="#75A7AB" opacity={0.35} />
        <ellipse cx={335} cy={150} rx={78} ry={24} fill="#98C1C4" opacity={0.35} />
        <ellipse cx={760} cy={125} rx={130} ry={30} fill="#75A7AB" opacity={0.3} />
        {/* Distant tree silhouettes */}
        <ellipse cx={180} cy={500} rx={130} ry={95} fill="#5C7A63" opacity={0.45} />
        <ellipse cx={1120} cy={490} rx={150} ry={105} fill="#4F6B56" opacity={0.45} />
        {/* Ground plane aligned strictly with CharAI stage ground=590 */}
        <rect x={0} y={530} width={1280} height={60} fill="#B86B43" opacity={0.55} />
        <rect x={0} y={GROUND_Y} width={1280} height={130} fill="#9A492A" />
        <rect x={0} y={GROUND_Y} width={1280} height={10} fill="#7E391F" opacity={0.5} />
      </svg>

      {/* Transparent CharAI SVG stage layer */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          width: 1280,
          height: 720,
        }}
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
      />

      {/* Subtle corner badge */}
      <div
        style={{
          position: "absolute",
          top: 24,
          left: 28,
          backgroundColor: "rgba(35, 25, 20, 0.72)",
          color: "#F7EECF",
          padding: "8px 14px",
          borderRadius: 8,
          fontFamily: "Segoe UI, sans-serif",
          fontSize: 14,
          fontWeight: 600,
          letterSpacing: "0.05em",
        }}
      >
        CHARAI · KISAN + CHAIWALA TEST (8s · 30 FPS)
      </div>
    </AbsoluteFill>
  );
};
