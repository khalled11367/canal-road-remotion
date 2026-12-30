import React from "react";
import { KARTHIK_COLORS as C } from "./palette";
import { getTuckedWaist, KARTHIK_ANCHORS, pinOffset } from "./anchors";
import {
  KarthikDetailedEye,
  KarthikEar,
  KarthikHairStrands,
  KarthikRelaxedSideHand,
  KarthikSculptedBrow,
  KarthikTextureDefs,
  type HairStrandTuple,
} from "./textures";
import {
  KarthikBack,
  KarthikDeepThreeQuarter,
  KarthikRearThreeQuarter,
  KarthikSide,
  KarthikThreeQuarter,
} from "./views";

export type KarthikView =
  | "front"
  | "three-quarter"
  | "deep-three-quarter"
  | "side"
  | "rear-three-quarter"
  | "back";
export type KarthikExpression = "neutral" | "happy" | "focused" | "surprised";
export type KarthikMouth = "smile" | "closed" | "talk" | "wide";

export interface KarthikProps {
  view?: KarthikView;
  flip?: boolean; // true mirrors horizontally for all left-facing angles
  flat?: boolean; // false (v24 default) = cohesive head-to-toe 3D cel depth + weave/twill/grain; true = pure flat
  expression?: KarthikExpression;
  mouth?: KarthikMouth;
  blink?: number; // 0 = open, 1 = fully closed
  headTilt?: number; // degrees
  breathe?: number; // vertical shift in px (subtle ±3)
  leftArmDeg?: number; // viewer's right (Karthik's left), outward negative
  rightArmDeg?: number; // viewer's left (Karthik's right), outward positive
  showShadow?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const FRONT_HAIR_STRANDS: readonly HairStrandTuple[] = [
  ["M189 94 C199 74 219 59 242 68", C.hairHighlight, 1.05, 0.82],
  ["M196 96 C208 75 227 66 248 79", C.hairSheen, 0.82, 0.6],
  ["M190 82 C205 62 224 56 244 64", C.hairHighlight, 0.92, 0.74],
  ["M206 99 C216 83 230 77 246 86", C.hairHighlight, 0.85, 0.66],
  ["M173 116 C175 95 180 81 188 72", C.hairHighlight, 0.8, 0.62],
  ["M206 60 C220 53 234 55 245 64", C.hairSheen, 0.78, 0.56],
  ["M232 88 C242 92 247 104 249 120", C.hairMid, 0.98, 0.86],
  ["M171.5 130 C172 114 174 102 178 92", C.hairHighlight, 0.72, 0.5],
  ["M210 92 L198 109 M222 92 L212 108 M194 94 L185 107", C.hairMid, 0.92, 0.68],
];

/**
 * Pure-code sculpted Karthik v24 — REAL ~6.5-heads-tall adult young man.
 * ViewBox: 0 0 420 900. Floor baseline: y = 855. Center axis: x = 210.
 *
 * v24: cohesive head-to-toe 3D cel depth, cotton weave, diagonal trouser twill, matte skin grain,
 * wavy layered hair with sideburns & compact ears, natural two-tone lips, shortened neck,
 * leveled crown height across all 6 views, single clean shoulder seams, closer 3° arm hang,
 * sturdy 19.6 px wrists, and arched 3-joint 5-digit adult hands with seamless wrist gradients.
 */
export const Karthik: React.FC<KarthikProps> = ({
  view = "front",
  flip = false,
  flat = false,
  expression = "neutral",
  mouth = "smile",
  blink = 0,
  headTilt = 0,
  breathe = 0,
  leftArmDeg = 0,
  rightArmDeg = 0,
  showShadow = true,
  className,
  style,
}) => {
  if (view !== "front") {
    const viewProps = {
      flat,
      expression,
      mouth,
      blink,
      headTilt,
      breathe,
      leftArmDeg,
      rightArmDeg,
      showShadow,
    };
    return (
      <svg
        viewBox="0 0 420 900"
        width="420"
        height="900"
        className={className}
        style={style}
        xmlns="http://www.w3.org/2000/svg"
      >
        <g transform={flip ? "translate(420 0) scale(-1 1)" : undefined}>
          {view === "three-quarter" && <KarthikThreeQuarter {...viewProps} />}
          {view === "deep-three-quarter" && <KarthikDeepThreeQuarter {...viewProps} />}
          {view === "side" && <KarthikSide {...viewProps} />}
          {view === "rear-three-quarter" && <KarthikRearThreeQuarter {...viewProps} />}
          {view === "back" && <KarthikBack {...viewProps} />}
        </g>
      </svg>
    );
  }

  const ink = (color: string) => (flat ? "none" : color);
  const sw = (width = 1.3) => (flat ? 0 : width);
  const pfx = "kfront";

  const eyeRy = expression === "surprised" ? 9.6 : expression === "happy" ? 7.2 : 7.6;
  const irisR = expression === "surprised" ? 5.2 : 6.1;

  const browConfig = {
    neutral: {
      l: "M204.2 131.0 C203.0 126.0 197.0 123.4 189.0 124.6 C183.8 125.4 180.0 128.2 178.8 131.2 C183.4 129.2 187.4 128.0 192.2 128.2 C197.4 128.4 201.0 129.8 204.2 131.0 Z",
      r: "M215.8 131.0 C217.0 126.0 223.0 123.4 231.0 124.6 C236.2 125.4 240.0 128.2 241.2 131.2 C236.6 129.2 232.6 128.0 227.8 128.2 C222.6 128.4 219.0 129.8 215.8 131.0 Z",
    },
    happy: {
      l: "M204.2 128.0 C203.0 122.8 197.0 120.0 189.0 121.2 C183.8 122.2 180.0 125.0 178.8 128.0 C183.4 126.2 187.4 125.0 192.2 125.2 C197.4 125.4 201.0 127.0 204.2 128.0 Z",
      r: "M215.8 128.0 C217.0 122.8 223.0 120.0 231.0 121.2 C236.2 122.2 240.0 125.0 241.2 128.0 C236.6 126.2 232.6 125.0 227.8 125.2 C222.6 125.4 219.0 127.0 215.8 128.0 Z",
    },
    focused: {
      l: "M204.4 134.0 C203.0 129.2 197.0 126.6 189.0 126.2 C183.8 126.0 180.0 127.8 178.8 130.0 C183.4 129.0 187.4 128.6 192.4 129.6 C197.6 130.6 201.2 132.4 204.4 134.0 Z",
      r: "M215.6 134.0 C217.0 129.2 223.0 126.6 231.0 126.2 C236.2 126.0 240.0 127.8 241.2 130.0 C236.6 129.0 232.6 128.6 227.6 129.6 C222.4 130.6 218.8 132.4 215.6 134.0 Z",
    },
    surprised: {
      l: "M204.2 124.2 C203.0 118.4 197.0 115.2 189.0 116.4 C183.8 117.4 180.0 120.4 178.8 123.6 C183.4 121.6 187.4 120.2 192.2 120.4 C197.4 120.6 201.0 122.8 204.2 124.2 Z",
      r: "M215.8 124.2 C217.0 118.4 223.0 115.2 231.0 116.4 C236.2 117.4 240.0 120.4 241.2 123.6 C236.6 121.6 232.6 120.2 227.8 120.4 C222.6 120.6 219.0 122.8 215.8 124.2 Z",
    },
  }[expression];

  const renderMouth = () => {
    switch (mouth) {
      case "closed":
        return (
          <path d="M199 176 Q210 179 221 176" fill="none" stroke={C.lipLine} strokeWidth="2.1" strokeLinecap="round" />
        );
      case "talk":
        return (
          <g>
            <path d="M199 173 Q210 175 221 173 Q220 185 210 186 Q200 185 199 173 Z" fill="#5B2A22" />
            <path d="M201 174 Q210 176 219 174 L218 177 Q210 178 202 177 Z" fill="#FAF8F4" />
            <ellipse cx="210" cy="183" rx="6" ry="2.8" fill="#C46A62" />
          </g>
        );
      case "wide":
        return (
          <g>
            <path d="M196 172 Q210 174 224 172 Q222 187 210 188 Q198 187 196 172 Z" fill="#5B2A22" />
            <path d="M198 173 Q210 175 222 173 L221 177 Q210 179 199 177 Z" fill="#FAF8F4" />
            <ellipse cx="210" cy="184" rx="7" ry="3.2" fill="#C46A62" />
          </g>
        );
      case "smile":
      default:
        return expression === "happy" ? (
          <g>
            <path d="M197 173 Q210 176 223 173 Q221 185 210 186 Q199 185 197 173 Z" fill="#5B2A22" />
            <path d="M199 174 Q210 176 221 174 L219 177 Q210 179 201 177 Z" fill="#FAF8F4" />
          </g>
        ) : (
          <g>
            {!flat && (
              <>
                <path
                  d="M197.8 177.8 Q206.0 174.4 210.2 175.8 Q214.6 173.8 225.8 172.8 Q213.8 179.8 197.8 177.8 Z"
                  fill={C.lipTop}
                  opacity="0.82"
                />
                <path
                  d="M199.4 178.4 Q211.8 184.0 224.2 174.8 Q214.6 187.8 199.4 178.4 Z"
                  fill={C.lipBot}
                  opacity="0.86"
                />
                <path
                  d="M206.0 182.2 Q211.8 183.8 217.4 180.6"
                  fill="none"
                  stroke={C.lipHi}
                  strokeWidth="1.45"
                  strokeLinecap="round"
                  opacity="0.65"
                />
              </>
            )}
            <path
              d="M197.6 177.8 Q212.2 183.2 226.2 172.8"
              fill="none"
              stroke={flat ? C.skinInk : C.lipLine}
              strokeWidth="1.95"
              strokeLinecap="round"
            />
            {!flat && (
              <path
                d="M196.8 176.6 L198.6 179.4 M225.0 171.6 L226.8 174.4"
                fill="none"
                stroke={C.lipLine}
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.68"
              />
            )}
          </g>
        );
    }
  };

  const A = KARTHIK_ANCHORS.front;
  const W = getTuckedWaist(A);
  const shL = pinOffset(A.shoulderL, 2, 1);
  const shR = pinOffset(A.shoulderR, -2, 1);

  const legLPath = `M${W.leftX} ${W.topY} L205 ${W.topY} C206 534 199 596 191 654 C188 678 189 706 187 732 C185 758 182 782 180 803 L156 803 C152 778 148 746 146 716 C144 690 148 666 149 650 C145 596 144 536 ${W.leftX} ${W.topY} Z`;
  const legRPath = `M215 ${W.topY} L${W.rightX} ${W.topY} C276 536 275 596 271 650 C272 666 276 690 274 716 C272 746 268 778 264 803 L240 803 C238 782 235 758 233 732 C231 706 232 678 229 654 C221 596 214 534 215 ${W.topY} Z`;
  const torsoPath = `M${A.neckL.x} ${A.neckL.y} L${A.shoulderL.x} ${A.shoulderL.y} C${A.shoulderL.x - 5} ${A.shoulderL.y + 3} ${A.shoulderL.x - 6} ${A.shoulderL.y + 10} ${A.shoulderL.x - 4} ${A.shoulderL.y + 22} L146 326 C148 374 150 420 ${A.hemLeftX} ${A.hemCornerY} C${A.hemLeftX} ${A.hemCornerY + 6} ${A.hemLeftX + 3} ${A.hemEdgeY - 1} ${A.hemLeftX + 9} ${A.hemEdgeY} Q210 ${A.hemEdgeY + 7} ${A.hemRightX - 9} ${A.hemEdgeY} C${A.hemRightX - 3} ${A.hemEdgeY - 1} ${A.hemRightX} ${A.hemCornerY + 6} ${A.hemRightX} ${A.hemCornerY} C270 420 272 374 274 326 L${A.shoulderR.x + 4} ${A.shoulderR.y + 22} C${A.shoulderR.x + 6} ${A.shoulderR.y + 10} ${A.shoulderR.x + 5} ${A.shoulderR.y + 3} ${A.shoulderR.x} ${A.shoulderR.y} L${A.neckR.x} ${A.neckR.y} Z`;
  const facePath =
    "M172 126 C171 100 187 82 210 82 C233 82 249 100 248 126 C248 153 242 173 230 187 C222 196 216 199 210 199 C204 199 198 196 190 187 C178 173 172 153 172 126 Z";
  const neckPath = "M190 184 L230 184 L232 222 L236 236 L210 282 L184 236 L188 222 Z";
  const collarLPath = "M186 216 L168 234 L184 261 L209 278 L190 229 Z";
  const collarRPath = "M234 216 L252 234 L236 261 L211 278 L230 229 Z";
  const sleeveLPath = `M${shL.x} ${shL.y} C${shL.x - 15} ${shL.y + 4} ${shL.x - 27} ${shL.y + 16} ${shL.x - 33} ${shL.y + 37} L106 322 Q134 333 161 322 L158 260 Z`;
  const sleeveRPath = `M${shR.x} ${shR.y} C${shR.x + 15} ${shR.y + 4} ${shR.x + 27} ${shR.y + 16} ${shR.x + 33} ${shR.y + 37} L314 322 Q286 333 259 322 L262 260 Z`;
  const cuffLPath = "M106 317 Q134 329 161 317 L159 331 Q134 343 105 331 Z";
  const cuffRPath = "M314 317 Q286 329 259 317 L261 331 Q286 343 315 331 Z";
  // Sturdy 19.6 px wrists (125.2..144.8 and 275.2..294.8 at y=504)
  const armLPath =
    "M123 276 C113 310 112 346 116 378 C117 390 116 398 117 408 C116 428 118.5 454 122 478 L125.2 506 L144.8 506 L147.5 478 C150.5 452 151 426 149 406 C150 398 150 390 149 380 C152 344 150 308 147 276 Z";
  const armRPath =
    "M297 276 C307 310 308 346 304 378 C303 390 304 398 303 408 C304 428 301.5 454 298 478 L294.8 506 L275.2 506 L272.5 478 C269.5 452 269 426 271 406 C270 398 270 390 271 380 C268 344 270 308 273 276 Z";
  const eyeClipLPath =
    expression === "surprised"
      ? "M180.8 142.2 C184.2 134.8 199.8 134.8 203.2 142.2 C203.2 151.6 198.4 155.2 192 155.2 C185.6 155.2 180.8 151.6 180.8 142.2 Z"
      : "M181.2 143.0 C184.5 137.0 199.5 137.0 202.8 143.0 C202.0 149.8 196.6 152.0 192.0 152.0 C187.4 152.0 182.0 149.8 181.2 143.0 Z";
  const eyeClipRPath =
    expression === "surprised"
      ? "M216.8 142.2 C220.2 134.8 235.8 134.8 239.2 142.2 C239.2 151.6 234.4 155.2 228 155.2 C221.6 155.2 216.8 151.6 216.8 142.2 Z"
      : "M217.2 143.0 C220.5 137.0 235.5 137.0 238.8 143.0 C238.0 149.8 232.6 152.0 228.0 152.0 C223.4 152.0 218.0 149.8 217.2 143.0 Z";

  const renderShoe = (cx: number, isRight: boolean) => {
    const g = isRight ? `${pfx}ShoeUpperR` : `${pfx}ShoeUpperL`;
    const toeShade = isRight ? 0.45 : 0.3;
    return (
      <g transform={`translate(${cx} 0)`}>
        {showShadow && !flat && (
          <ellipse cx={isRight ? 3 : -3} cy="856" rx="28" ry="5.5" fill={`url(#${pfx}Contact)`} />
        )}
        <path
          d="M-21 820 Q0 815 21 820 L22 831 Q0 835 -22 831 Z"
          fill={C.shoeAccent}
          stroke={ink(C.pantsInk)}
          strokeWidth={sw(1.2)}
        />
        <path
          d="M-12 817 Q0 813 12 817 L13 829 L-13 829 Z"
          fill={C.shoeUpper}
          stroke={ink(C.shoeInk)}
          strokeWidth={sw(1.1)}
        />
        {!flat && (
          <path d="M-13 817 Q0 813 13 817 L13 824 Q0 826 -13 824 Z" fill={C.shoeShade} opacity="0.48" />
        )}
        <path d="M-21 822 L21 822 C25 829 29 838 28 847 L-22 847 C-23 838 -25 829 -21 822 Z" fill={C.shoeUpper} />
        {!flat && (
          <path
            d="M-21 822 L21 822 C25 829 29 838 28 847 L-22 847 C-23 838 -25 829 -21 822 Z"
            fill={`url(#${g})`}
          />
        )}
        <path
          d={isRight ? "M22 827 L15 828 L18 845 L24 845 Z" : "M-22 827 L-15 828 L-18 845 L-24 845 Z"}
          fill={C.shoeAccent}
        />
        <path
          d={isRight ? "M16 832 L11 832 L13 845 L17 845 Z" : "M-16 832 L-11 832 L-13 845 L-17 845 Z"}
          fill={C.shoeStripe}
        />
        <path
          d="M-20 845 C-17 836 23 836 26 845"
          fill="none"
          stroke="#8C877C"
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity={flat ? 0.68 : 0.72}
        />
        {!flat && (
          <>
            <path
              d="M-14 842 Q2 838 18 842"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity={isRight ? 0.42 : 0.65}
            />
            <path
              d="M-21 822 L21 822 C25 829 29 838 28 847 L-22 847 C-23 838 -25 829 -21 822 Z"
              fill="none"
              stroke={C.shoeInk}
              strokeWidth="1.25"
            />
            <path
              d="M-8 826.4 L8 826.4 M-9 830.4 L9 830.4 M-10 834.4 L10 834.4"
              stroke="#7A756B"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.45"
            />
          </>
        )}
        <path
          d="M-8 825 L8 825 M-9 829 L9 829 M-10 833 L10 833"
          stroke={C.shoeAccent}
          strokeWidth="2.0"
          strokeLinecap="round"
        />
        {[
          [-10, 825],
          [10, 825],
          [-11, 829],
          [11, 829],
          [-12, 833],
          [12, 833],
        ].map(([ex, ey]) => (
          <circle key={`${ex}-${ey}`} cx={ex} cy={ey} r="1.25" fill="#475569" />
        ))}
        <path
          d="M-22 846 L28 846 L28 850 C28 853.5 25 855 21 855 L-15 855 C-19 855 -22 853.5 -22 850 Z"
          fill={C.shoeSole}
          stroke={ink(C.pantsInk)}
          strokeWidth={sw(1.2)}
        />
        {!flat && (
          <path
            d="M5 846 L28 846 L28 850 C28 853.5 25 855 21 855 L5 855 Z"
            fill={C.shoeSoleShade}
            opacity={toeShade + 0.45}
          />
        )}
        <line x1="-20" y1="848.8" x2="26" y2="848.8" stroke="#94A3B8" strokeWidth="1.2" opacity="0.78" />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 420 900"
      width="420"
      height="900"
      className={className}
      style={style}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <KarthikTextureDefs prefix={pfx} flat={flat} />
        {/* Unified userSpaceOnUse arm-to-hand gradients (0.000 color step across wrists!) */}
        {!flat && (
          <>
            <linearGradient id={`${pfx}ArmLUni`} x1="112" y1="0" x2="152" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinHighlight} stopOpacity="0.44" />
              <stop offset="30%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="72%" stopColor={C.skinShadow} stopOpacity="0.38" />
              <stop offset="100%" stopColor={C.skinShadowDeep} stopOpacity="0.56" />
            </linearGradient>
            <linearGradient id={`${pfx}ArmRUni`} x1="268" y1="0" x2="308" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinShadow} stopOpacity="0.16" />
              <stop offset="34%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="68%" stopColor={C.skinShadow} stopOpacity="0.46" />
              <stop offset="94%" stopColor={C.skinShadowDeep} stopOpacity="0.58" />
              <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0.14" />
            </linearGradient>
            <linearGradient id={`${pfx}HandGradL`} x1="-23" y1="0" x2="17" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinHighlight} stopOpacity="0.44" />
              <stop offset="30%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="72%" stopColor={C.skinShadow} stopOpacity="0.38" />
              <stop offset="100%" stopColor={C.skinShadowDeep} stopOpacity="0.56" />
            </linearGradient>
            <linearGradient id={`${pfx}HandGradR`} x1="17" y1="0" x2="-23" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinShadow} stopOpacity="0.16" />
              <stop offset="34%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="68%" stopColor={C.skinShadow} stopOpacity="0.46" />
              <stop offset="94%" stopColor={C.skinShadowDeep} stopOpacity="0.58" />
              <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0.14" />
            </linearGradient>
          </>
        )}
        <clipPath id="karthikFaceClip">
          <path d={facePath} />
        </clipPath>
        <clipPath id="karthikNeckClip">
          <path d={neckPath} />
        </clipPath>
        <clipPath id="karthikTorsoClip">
          <path d={torsoPath} />
        </clipPath>
        <clipPath id="karthikCollarLClip">
          <path d={collarLPath} />
        </clipPath>
        <clipPath id="karthikCollarRClip">
          <path d={collarRPath} />
        </clipPath>
        <clipPath id="karthikSleeveLClip">
          <path d={sleeveLPath} />
        </clipPath>
        <clipPath id="karthikSleeveRClip">
          <path d={sleeveRPath} />
        </clipPath>
        <clipPath id="karthikCuffLClip">
          <path d={cuffLPath} />
        </clipPath>
        <clipPath id="karthikCuffRClip">
          <path d={cuffRPath} />
        </clipPath>
        <clipPath id="karthikArmLClip">
          <path d={armLPath} />
        </clipPath>
        <clipPath id="karthikArmRClip">
          <path d={armRPath} />
        </clipPath>
        <clipPath id="karthikEyeLClip">
          <path d={eyeClipLPath} />
        </clipPath>
        <clipPath id="karthikEyeRClip">
          <path d={eyeClipRPath} />
        </clipPath>
        <clipPath id="karthikLegLClip">
          <path d={legLPath} />
        </clipPath>
        <clipPath id="karthikLegRClip">
          <path d={legRPath} />
        </clipPath>
      </defs>

      {showShadow && (
        <ellipse
          cx="210"
          cy="858"
          rx={flat ? 92 : 102}
          ry={flat ? 12 : 13}
          fill={flat ? "#1E293B" : `url(#${pfx}FloorAO)`}
          opacity={flat ? 0.16 : 1}
        />
      )}

      {/* === LEFT LEG (viewer's left — cylindrical rounding + diagonal twill + cuff depth) === */}
      <g id="leg-right">
        <rect x="159" y="800" width="18" height="34" rx="6" fill={C.skinBase} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && (
          <>
            <rect x="159" y="800" width="18" height="34" rx="6" fill={`url(#${pfx}ArmL)`} />
            <rect x="159" y="800" width="18" height="20" fill={`url(#${pfx}SleeveSh)`} />
            <rect x="159" y="800" width="18" height="34" rx="6" fill={`url(#${pfx}SkinGrain)`} />
          </>
        )}
        <g clipPath="url(#karthikLegLClip)">
          <rect x="140" y="462" width="72" height="346" fill={C.pantsBase} />
          {!flat && (
            <>
              <rect x="140" y="462" width="72" height="346" fill={`url(#${pfx}LegLWrap)`} />
              <ellipse cx="163" cy="575" rx="14" ry="52" fill={`url(#${pfx}KneeFade)`} />
              <ellipse cx="166" cy="656" rx="11" ry="20" fill={`url(#${pfx}KneeFade)`} opacity="0.8" />
              <path d="M142 476 Q176 490 208 478 L208 518 Q176 528 142 514 Z" fill={`url(#${pfx}HemCast)`} />
              <rect x="140" y="462" width="72" height="346" fill={`url(#${pfx}TwillWeave)`} />
            </>
          )}
          <path d="M150 488 L151 654 L154 796" fill="none" stroke="#4D6E9E" strokeWidth="1.15" strokeDasharray="4 3.5" opacity={flat ? 0.48 : 0.62} />
          <path d="M152 510 Q166 520 177 531 M151 527 Q163 535 171 543" fill="none" stroke={C.pantsShadow} strokeWidth="1.9" strokeLinecap="round" opacity={flat ? 0.6 : 0.72} />
          <path d="M158 644 Q169 639 180 644" fill="none" stroke="#486898" strokeWidth="1.4" strokeLinecap="round" opacity="0.58" />
          <path d="M155 656 Q168 663 182 655" fill="none" stroke={C.pantsInk} strokeWidth="2.0" strokeLinecap="round" opacity={flat ? 0.55 : 0.92} />
          <path d="M156 668 Q169 674 181 667 M156 789 Q168 795 180 789" fill="none" stroke={C.pantsInk} strokeWidth="1.5" strokeLinecap="round" opacity={flat ? 0.45 : 0.75} />
        </g>
        {!flat && <path d={legLPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <path d="M150 798 Q168 806 185 798 L184 815 Q168 823 151 815 Z" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        {!flat && <path d="M150 798 Q168 806 185 798 L184 815 Q168 823 151 815 Z" fill={`url(#${pfx}TwillWeave)`} opacity="0.7" />}
        <path d="M152 802 Q168 809 183 802" fill="none" stroke="#40608E" strokeWidth="1.5" opacity={flat ? 0.72 : 0.88} />
        {renderShoe(168, false)}
      </g>

      {/* === RIGHT LEG (viewer's right — slightly deeper core shade + twill) === */}
      <g id="leg-left">
        <rect x="243" y="800" width="18" height="34" rx="6" fill={C.skinBase} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && (
          <>
            <rect x="243" y="800" width="18" height="34" rx="6" fill={`url(#${pfx}ArmR)`} />
            <rect x="243" y="800" width="18" height="20" fill={`url(#${pfx}SleeveSh)`} />
            <rect x="243" y="800" width="18" height="34" rx="6" fill={`url(#${pfx}SkinGrain)`} />
          </>
        )}
        <g clipPath="url(#karthikLegRClip)">
          <rect x="208" y="462" width="72" height="346" fill={C.pantsBase} />
          {!flat && (
            <>
              <rect x="208" y="462" width="72" height="346" fill={`url(#${pfx}LegRWrap)`} />
              <ellipse cx="242" cy="575" rx="12" ry="48" fill={`url(#${pfx}KneeFade)`} opacity="0.55" />
              <ellipse cx="244" cy="656" rx="10" ry="18" fill={`url(#${pfx}KneeFade)`} opacity="0.45" />
              <path d="M212 478 Q244 490 278 476 L278 514 Q244 528 212 518 Z" fill={`url(#${pfx}HemCast)`} />
              <rect x="208" y="462" width="72" height="346" fill={`url(#${pfx}TwillWeave)`} />
            </>
          )}
          <path d="M270 488 L269 654 L266 796" fill="none" stroke="#456490" strokeWidth="1.15" strokeDasharray="4 3.5" opacity={flat ? 0.48 : 0.56} />
          <path d="M268 510 Q254 520 243 531 M269 527 Q257 535 249 543" fill="none" stroke={C.pantsShadow} strokeWidth="1.9" strokeLinecap="round" opacity={flat ? 0.6 : 0.72} />
          <path d="M240 644 Q251 639 262 644" fill="none" stroke="#3B557E" strokeWidth="1.3" strokeLinecap="round" opacity="0.48" />
          <path d="M238 655 Q252 663 265 656" fill="none" stroke={C.pantsInk} strokeWidth="2.0" strokeLinecap="round" opacity={flat ? 0.55 : 0.94} />
          <path d="M239 667 Q251 674 264 668 M240 789 Q252 795 264 789" fill="none" stroke={C.pantsInk} strokeWidth="1.5" strokeLinecap="round" opacity={flat ? 0.45 : 0.76} />
        </g>
        {!flat && <path d={legRPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <path d="M235 798 Q252 806 270 798 L269 815 Q252 823 236 815 Z" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        {!flat && <path d="M235 798 Q252 806 270 798 L269 815 Q252 823 236 815 Z" fill={`url(#${pfx}TwillWeave)`} opacity="0.7" />}
        <path d="M237 802 Q252 809 268 802" fill="none" stroke="#38547D" strokeWidth="1.5" opacity={flat ? 0.72 : 0.82} />
        {renderShoe(252, true)}
      </g>

      {/* Pelvis bridge + soft shirt-hem fade + fly stitch + twill */}
      <path d={`M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L217 514 L211 508 L205 514 L${W.leftX} 514 Z`} fill={C.pantsBase} />
      {!flat && (
        <>
          <path d={`M212 ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L217 514 L211 508 Z`} fill={C.pantsShadow} opacity="0.54" />
          <path d={`M${W.leftX - 1} ${W.topY + 1} Q210 ${W.topY + 17} ${W.rightX + 1} ${W.topY + 1} L${W.rightX + 1} 514 L${W.leftX - 1} 514 Z`} fill={`url(#${pfx}HemCast)`} />
          <path d={`M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L217 514 L211 508 L205 514 L${W.leftX} 514 Z`} fill={`url(#${pfx}TwillWeave)`} opacity="0.85" />
        </>
      )}
      <path d="M211 486 L211 501 Q211 507 204 507" fill="none" stroke="#4F73A6" strokeWidth="1.25" opacity={flat ? 0.55 : 0.76} />

      {/* === UPPER BODY GROUP (breathing) === */}
      <g transform={`translate(0, ${breathe})`}>
        {/* --- RIGHT ARM (viewer's left — closer 3° hang + sturdy 19.6px wrist + arched 3-joint 5-digit hand) --- */}
        <g transform={`rotate(${rightArmDeg + 3} 136 254)`}>
          <g clipPath="url(#karthikArmLClip)">
            <path d={armLPath} fill={C.skinBase} />
            {!flat && (
              <>
                <path d={armLPath} fill={`url(#${pfx}ArmLUni)`} />
                <ellipse cx="130" cy="392" rx="10" ry="14" fill={`url(#${pfx}KnuckleWarm)`} />
                <path d="M118 318 L152 318 L152 362 Q134 370 116 360 Z" fill={`url(#${pfx}SleeveSh)`} />
                <path d={armLPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          {!flat && (
            <>
              <path
                d="M123 276 C113 310 112 346 116 378 C117 390 116 398 117 408 C116 428 118.5 454 122 478 L125.2 504"
                fill="none"
                stroke={C.skinInk}
                strokeWidth="1.3"
              />
              <path
                d="M147 276 C150 308 152 344 149 380 C150 390 150 398 149 406 C150.5 426 150.5 452 147.5 478 L144.8 504"
                fill="none"
                stroke={C.skinInk}
                strokeWidth="1.3"
              />
            </>
          )}
          <path d="M124 396 Q133 402 142 395" fill="none" stroke={C.skinInk} strokeWidth="1.65" strokeLinecap="round" opacity={flat ? 0.52 : 0.62} />
          <g id="hand-right">
            <KarthikRelaxedSideHand
              tx={135}
              ty={504}
              gradUrl={flat ? undefined : `url(#${pfx}HandGradL)`}
              grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
              warmUrl={flat ? undefined : `url(#${pfx}KnuckleWarm)`}
              clipId={`${pfx}HandLClip`}
              flat={flat}
            />
          </g>
          <g clipPath="url(#karthikSleeveLClip)">
            <path d={sleeveLPath} fill={C.shirtBase} />
            {!flat && (
              <>
                <path d={sleeveLPath} fill={`url(#${pfx}SleeveWrapL)`} />
                <ellipse cx="128" cy="264" rx="22" ry="18" fill={`url(#${pfx}ShoulderLit)`} />
                <rect x="104" y="240" width="60" height="94" fill={`url(#${pfx}CottonWeave)`} />
              </>
            )}
          </g>
          {!flat && (
            <path
              d={`M${shL.x} ${shL.y} C${shL.x - 15} ${shL.y + 4} ${shL.x - 27} ${shL.y + 16} ${shL.x - 33} ${shL.y + 37} L106 322`}
              fill="none"
              stroke={C.shirtInk}
              strokeWidth="1.35"
            />
          )}
          <path d={cuffLPath} fill={C.shirtShadow} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          {!flat && <rect x="104" y="316" width="58" height="28" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#karthikCuffLClip)" />}
          <path d="M108 323 Q134 334 159 323" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.72" />
        </g>

        {/* --- LEFT ARM (viewer's right — symmetrical -3° hang + sturdy 19.6px wrist + arched 3-joint 5-digit hand) --- */}
        <g transform={`rotate(${leftArmDeg - 3} 284 254)`}>
          <g clipPath="url(#karthikArmRClip)">
            <path d={armRPath} fill={C.skinBase} />
            {!flat && (
              <>
                <path d={armRPath} fill={`url(#${pfx}ArmRUni)`} />
                <ellipse cx="290" cy="392" rx="10" ry="14" fill={`url(#${pfx}KnuckleWarm)`} />
                <path d="M268 318 L302 318 L302 362 Q285 370 268 360 Z" fill={`url(#${pfx}SleeveSh)`} />
                <path d={armRPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          {!flat && (
            <>
              <path
                d="M297 276 C307 310 308 346 304 378 C303 390 304 398 303 408 C304 428 301.5 454 298 478 L294.8 504"
                fill="none"
                stroke={C.skinInk}
                strokeWidth="1.3"
              />
              <path
                d="M273 276 C270 308 268 344 271 380 C270 390 270 398 271 406 C269.5 426 269.5 452 272.5 478 L275.2 504"
                fill="none"
                stroke={C.skinInk}
                strokeWidth="1.3"
              />
            </>
          )}
          <path d="M278 395 Q287 402 296 396" fill="none" stroke={C.skinInk} strokeWidth="1.65" strokeLinecap="round" opacity={flat ? 0.52 : 0.62} />
          <g id="hand-left">
            <KarthikRelaxedSideHand
              tx={285}
              ty={504}
              mirrorX
              gradUrl={flat ? undefined : `url(#${pfx}HandGradR)`}
              grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
              warmUrl={flat ? undefined : `url(#${pfx}KnuckleWarm)`}
              clipId={`${pfx}HandRClip`}
              flat={flat}
            />
          </g>
          <g clipPath="url(#karthikSleeveRClip)">
            <path d={sleeveRPath} fill={C.shirtBase} />
            {!flat && (
              <>
                <path d={sleeveRPath} fill={`url(#${pfx}SleeveWrapR)`} />
                <rect x="256" y="240" width="60" height="94" fill={`url(#${pfx}CottonWeave)`} />
              </>
            )}
          </g>
          {!flat && (
            <path
              d={`M${shR.x} ${shR.y} C${shR.x + 15} ${shR.y + 4} ${shR.x + 27} ${shR.y + 16} ${shR.x + 33} ${shR.y + 37} L314 322`}
              fill="none"
              stroke={C.shirtInk}
              strokeWidth="1.35"
            />
          )}
          <path d={cuffRPath} fill={flat ? C.shirtShadow : C.shirtShadowDeep} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} opacity={flat ? 1 : 0.94} />
          {!flat && <rect x="258" y="316" width="58" height="28" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#karthikCuffRClip)" />}
          <path d="M312 323 Q286 334 261 323" fill="none" stroke={C.shirtInk} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.72" />
        </g>

        {/* --- V-TAPER SHIRT TORSO (single clean shoulder seam — duplicate inner armhole lines REMOVED!) --- */}
        <g clipPath="url(#karthikTorsoClip)">
          <rect x="116" y="210" width="188" height="292" fill={C.shirtBase} />
          {!flat && (
            <>
              <rect x="116" y="210" width="188" height="292" fill={`url(#${pfx}ShirtWrap)`} />
              <rect x="116" y="210" width="188" height="292" fill={`url(#${pfx}ShirtBottomSh)`} />
              <ellipse cx="166" cy="252" rx="44" ry="30" fill={`url(#${pfx}ShoulderLit)`} />
              <ellipse cx="192" cy="306" rx="34" ry="38" fill={`url(#${pfx}ShoulderLit)`} opacity="0.48" />
              <path d="M164 234 L182 268 L210 288 L238 268 L256 234 L256 220 L164 220 Z" fill={C.shirtShadowDeep} opacity="0.34" />
            </>
          )}
          <path
            d="M161 312 Q170 318 176 329 M161 323 Q168 328 173 336 M259 341 Q252 346 247 352"
            fill="none"
            stroke={C.shirtShadowDeep}
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity={flat ? 0.55 : 0.88}
          />
          <path
            d="M164 432 Q170 449 167 468 M180 446 Q182 459 179 470 M256 432 Q250 449 253 468 M240 446 Q238 459 241 470"
            fill="none"
            stroke={C.shirtShadowDeep}
            strokeWidth="1.65"
            strokeLinecap="round"
            opacity={flat ? 0.48 : 0.72}
          />
          {!flat && <path d="M235 306 L265 306 L265 335 L250 342 L235 335 Z" fill={C.shirtShadowDeep} opacity="0.44" />}
          <path
            d="M232 302 L262 302 L262 331 L247 338 L232 331 Z"
            fill={flat ? C.shirtShadow : C.shirtBase}
            opacity={flat ? 0.34 : 1}
            stroke={ink(C.shirtInk)}
            strokeWidth={sw(1.35)}
          />
          <path d="M232 302 L262 302 L262 311 L232 311 Z" fill={C.shirtShadow} opacity={flat ? 0.25 : 0.52} />
          <rect x="249" y="286" width="4.5" height="20" rx="1.6" fill="#2A3548" stroke={ink("#0F172A")} strokeWidth={sw(0.9)} />
          <line x1="251.2" y1="289" x2="251.2" y2="299" stroke="#E2E8F0" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M234 306 L260 306" stroke={C.shirtInk} strokeWidth="0.9" strokeDasharray="2.5 2" opacity="0.65" />
          <line x1="232" y1="302" x2="232" y2="306" stroke={C.shirtInk} strokeWidth="2.1" />
          <line x1="262" y1="302" x2="262" y2="306" stroke={C.shirtInk} strokeWidth="2.1" />
          <rect x="202" y="274" width="16" height="214" fill={C.shirtHighlight} opacity={flat ? 0.16 : 0.34} />
          <line x1="202" y1="274" x2="202" y2="484" stroke={C.shirtInk} strokeWidth="1.15" opacity="0.48" />
          <line x1="218" y1="274" x2="218" y2="484" stroke={C.shirtInk} strokeWidth="1.35" opacity={flat ? 0.48 : 0.76} />
          {!flat && <line x1="220" y1="274" x2="220" y2="484" stroke={C.shirtShadowDeep} strokeWidth="2.4" opacity="0.3" />}
          {[300, 342, 384, 426, 462].map((by) => (
            <g key={by}>
              <line x1="205.5" y1={by} x2="214.5" y2={by} stroke={C.shirtInk} strokeWidth="1.0" opacity="0.58" />
              {!flat && <circle cx="211" cy={by + 1} r="3.5" fill={C.shirtShadowDeep} opacity="0.4" />}
              <circle cx="210" cy={by} r="3.5" fill={C.shirtShadowDeep} stroke={ink(C.shirtInk)} strokeWidth={sw(0.8)} />
              <circle cx="209" cy={by - 0.9} r="0.95" fill="#FFF8DC" opacity="0.82" />
            </g>
          ))}
          <path d="M148 463 Q210 481 272 463" fill="none" stroke={C.shirtInk} strokeWidth="1.1" strokeDasharray="3.5 2.5" opacity="0.58" />
          {!flat && <rect x="116" y="210" width="188" height="292" fill={`url(#${pfx}CottonWeave)`} pointerEvents="none" />}
        </g>
        {!flat && <path d={torsoPath} fill="none" stroke={C.shirtInk} strokeWidth="1.4" />}

        {/* --- NECK + COLLARBONE + OPEN 3D COLLAR --- */}
        <g id="neck-and-collar">
          <path d="M180 218 Q210 207 240 218 L244 234 Q210 223 176 234 Z" fill={C.shirtShadowDeep} stroke={ink(C.shirtInk)} strokeWidth={sw(1.2)} />
          <g clipPath="url(#karthikNeckClip)">
            <path d={neckPath} fill={C.skinBase} />
            {!flat && (
              <>
                <path d="M214 184 L236 184 L236 282 L210 282 L215 234 Z" fill={C.skinShadow} opacity="0.52" />
                <path d="M186 184 L234 184 L234 218 Q210 232 186 218 Z" fill={`url(#${pfx}NeckShadow)`} />
                <path d="M196 206 Q201 226 206 244 M224 206 Q219 226 214 244" fill="none" stroke={C.skinShadowDeep} strokeWidth="1.4" strokeLinecap="round" opacity="0.34" />
                <ellipse cx="210" cy="240" rx="5.5" ry="2.8" fill={C.skinShadowDeep} opacity="0.3" />
                <path d={neckPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
            {flat && <path d="M188 184 L232 184 L232 204 Q210 218 188 204 Z" fill={C.skinShadow} opacity="0.32" />}
          </g>
          <path d="M195 246 Q203 253 207 252 M225 246 Q217 253 213 252" fill="none" stroke={C.skinInk} strokeWidth="1.65" strokeLinecap="round" opacity="0.58" />
          <path d="M184 226 L210 282 L236 226" fill="none" stroke={flat ? C.shirtCollarIn : C.shirtInk} strokeWidth="1.85" strokeLinejoin="round" />
          {!flat && (
            <>
              <path d="M184 218 L166 240 L184 270 L209 282 L192 238 Z" fill={C.shirtShadowDeep} opacity="0.54" />
              <path d="M236 218 L254 240 L236 270 L211 282 L228 238 Z" fill={C.shirtShadowDeep} opacity="0.62" />
            </>
          )}
          <path d={collarLPath} fill={flat ? C.shirtBase : C.shirtHighlight} stroke={ink(C.shirtInk)} strokeWidth={sw(1.35)} strokeLinejoin="round" />
          <path d={collarRPath} fill={C.shirtBase} stroke={ink(C.shirtInk)} strokeWidth={sw(1.35)} strokeLinejoin="round" />
          {!flat && (
            <>
              <path d="M234 216 L252 234 L236 261 L224 238 Z" fill={C.shirtShadow} opacity="0.46" />
              <rect x="166" y="214" width="46" height="66" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#karthikCollarLClip)" />
              <rect x="208" y="214" width="46" height="66" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#karthikCollarRClip)" />
            </>
          )}
          <path d="M184 222 L171 234 L185 256 L205 270 M236 222 L249 234 L235 256 L215 270" fill="none" stroke={C.shirtInk} strokeWidth="0.95" strokeDasharray="2.5 2.5" opacity="0.65" />
        </g>

        {/* --- HEAD v24 (leveled scale 1.0 + shortened athletic neck + compact ears + seamless sideburns + 3D depth!) --- */}
        <g transform={`translate(0 13) rotate(${headTilt} 210 192)`}>
          <path d="M169 130 C167 104 180 74 210 72 C240 74 253 104 251 130 L248 144 L172 144 Z" fill={C.hairBack} />
          <KarthikEar
            cx={171.2}
            cy={146.5}
            side="left"
            scaleX={0.72}
            scaleY={0.88}
            fill={C.skinBase}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            flat={flat}
          />
          <KarthikEar
            cx={248.8}
            cy={146.5}
            side="right"
            scaleX={0.72}
            scaleY={0.88}
            fill={flat ? C.skinBase : "#9C5B36"}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            flat={flat}
          />

          <g clipPath="url(#karthikFaceClip)">
            <rect x="166" y="76" width="88" height="128" fill={C.skinBase} />
            {!flat && (
              <>
                <ellipse cx="187" cy="158" rx="15" ry="9" fill={`url(#${pfx}CheekBlush)`} />
                <ellipse cx="233" cy="158" rx="14" ry="8" fill={`url(#${pfx}CheekBlush)`} />
                <ellipse cx="209.5" cy="159" rx="7" ry="4.5" fill={`url(#${pfx}CheekBlush)`} opacity="0.7" />
                <path d="M210 82 C230 92 241 118 239 148 C237 175 224 192 200 200 L254 200 L254 82 Z" fill={`url(#${pfx}JawGrad)`} />
                <path d="M169 98 L183 114 L176 144 L169 136 Z" fill={C.skinShadow} opacity="0.28" />
                <path d="M174 162 Q188 168 197 180 Q186 184 176 174 Z" fill={`url(#${pfx}CheekHollow)`} />
                <path d="M246 162 Q232 168 223 180 Q234 184 244 174 Z" fill={C.skinShadowDeep} opacity="0.26" />
                <ellipse cx="188" cy="120" rx="20" ry="12" fill={`url(#${pfx}KeyGlow)`} />
                <ellipse cx="188" cy="152" rx="13" ry="7.5" fill={`url(#${pfx}KeyGlow)`} />
                <ellipse cx="229" cy="151" rx="8" ry="4.5" fill={`url(#${pfx}KeyGlow)`} opacity="0.45" />
                <ellipse cx="208" cy="190" rx="9" ry="4.5" fill={`url(#${pfx}KeyGlow)`} opacity="0.46" />
                <path d="M212.2 130 Q216.2 146 218.2 162 L210.5 164 L208.5 138 Z" fill={C.skinShadow} opacity="0.38" />
                <path d="M180 123 Q192 119 203 122" fill="none" stroke={C.skinHighlightPeak} strokeWidth="2.2" strokeLinecap="round" opacity="0.24" />
                <path d="M168 119 C178 110 186 118 196 112 C206 105 214 118 225 110 C236 104 244 114 252 122 L252 78 L168 78 Z" fill={`url(#${pfx}BangsGrad)`} />
                <path d="M208.0 167.0 L208.5 173.4 M212.4 167.0 L211.9 173.4" stroke={C.skinShadowDeep} strokeWidth="0.95" strokeLinecap="round" opacity="0.34" />
                <path d="M200.5 185.4 Q211 191.4 220.5 184.0 Q212 188.4 200.5 185.4 Z" fill={C.skinShadowDeep} opacity="0.56" />
                <rect x="166" y="76" width="88" height="128" fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          {!flat && <path d={facePath} fill="none" stroke={C.skinInk} strokeWidth="1.3" />}

          <g id="eyes">
            <KarthikDetailedEye
              cx={192}
              cy={143.6}
              rx={10.8}
              ry={eyeRy}
              lookX={1.4}
              lookY={0.8}
              irisR={irisR}
              clipId="karthikEyeLClip"
              tearSide="right"
              prefix={pfx}
              flat={flat}
              blink={blink}
            />
            <KarthikDetailedEye
              cx={228}
              cy={143.6}
              rx={10.8}
              ry={eyeRy}
              lookX={-1.4}
              lookY={0.8}
              irisR={irisR}
              clipId="karthikEyeRClip"
              tearSide="left"
              prefix={pfx}
              flat={flat}
              blink={blink}
            />
            {blink > 0.72 && (
              <>
                <path d="M182 146 Q192 151 202 146" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
                <path d="M218 146 Q228 151 238 146" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
              </>
            )}
          </g>

          <KarthikSculptedBrow
            d={browConfig.l}
            sheen={["M202.2 128.4 L196.8 126.0", "M197.4 126.4 L191.2 125.6", "M191.4 126.0 L185.0 126.8"]}
            flat={flat}
          />
          <KarthikSculptedBrow
            d={browConfig.r}
            sheen={["M217.8 128.4 L223.2 126.0", "M222.6 126.4 L228.8 125.6", "M228.6 126.0 L235.0 126.8"]}
            flat={flat}
          />

          {!flat && (
            <>
              <path d="M208.0 145.0 L209.2 159.6" fill="none" stroke={C.skinHighlightPeak} strokeWidth="1.6" strokeLinecap="round" opacity="0.54" />
              <ellipse cx="209.3" cy="160.8" rx="2.2" ry="1.3" fill={C.skinHighlightPeak} opacity="0.52" />
            </>
          )}
          <path
            d="M211.4 146.0 L214.4 162.6 Q210.0 168.0 204.2 164.6"
            fill="none"
            stroke={flat ? C.skinShadow : C.skinInk}
            strokeWidth={flat ? 2.4 : 2.0}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={flat ? 1 : 0.8}
          />
          {!flat && (
            <>
              <path
                d="M204.0 160.8 C202.0 162.2 202.4 164.8 204.8 165.4 M215.4 160.6 C217.2 161.8 217.0 164.2 214.6 164.8"
                fill="none"
                stroke={C.skinShadowDeep}
                strokeWidth="1.05"
                strokeLinecap="round"
                opacity="0.6"
              />
              <ellipse cx="206.4" cy="164.2" rx="1.45" ry="0.8" fill={C.skinShadowDeep} opacity="0.64" />
              <ellipse cx="212.2" cy="164.0" rx="1.65" ry="0.85" fill={C.skinShadowDeep} opacity="0.78" />
            </>
          )}

          {renderMouth()}

          {/* Fuller wavy layered hair + forward temple hairline + seamless tapered sideburns */}
          <path
            d="M170.0 144 L169.5 112 C169.0 96 172.0 82 177.5 74 C179.0 64 188.5 57 198.0 59 C205.5 50 218.5 49 230.0 55 C240.0 53 249.5 61 251.5 74 C255.0 80 254.0 92 251.5 104 L250.0 144 L245.2 144 L245.2 114 C243.8 104 238.0 98 229.0 97 L223.5 103 L218.0 96 C208.5 102 199.5 106 192.0 106 L188.5 111 L184.0 104 C178.5 104 175.0 110 174.8 120 L174.8 144 Z"
            fill={C.hairBase}
            stroke={ink(C.hairInk)}
            strokeWidth={sw(1.05)}
            strokeLinejoin="round"
          />
          <path d="M170.5 118 L175.4 118 C175.2 130 174.8 140 174.2 147 Q172.8 149 171.6 144 Z" fill={C.hairBase} />
          <path d="M244.6 118 L249.5 118 L248.4 144 Q247.2 149 245.8 147 C245.2 140 244.8 130 244.6 118 Z" fill={C.hairBase} />
          <path
            d="M210 92 C205 103 198 112 189 115 C199 113 209 105 216 94 Z M222 92 C218 101 212 108 205 113 C214 111 223 104 229 94 Z M193 93 C188 102 183 108 178 111 C186 109 194 103 199 95 Z M236 94 C240 100 243 106 245 111 C244 103 241 97 236 94 Z"
            fill={C.hairBase}
          />
          {!flat && (
            <>
              <path d="M189 68 Q186 78 185 88" fill="none" stroke="#8C6247" strokeWidth="1.05" strokeLinecap="round" opacity="0.45" />
              <path d="M184 78 C200 62 220 58 238 66 C223 67 204 74 188 86 Z" fill={C.hairMid} />
              <path d="M196 67 C210 58 227 58 240 67 C225 65 210 67 198 74 Z" fill={C.hairHighlight} opacity="0.76" />
              <path d="M214 81 C228 74 241 78 249 90 C239 83 227 81 215 87 Z" fill={C.hairMid} opacity="0.92" />
              <path d="M174 96 C179 82 187 73 196 68 C188 78 181 89 176 103 Z" fill={C.hairMid} opacity="0.82" />
              <KarthikHairStrands strands={FRONT_HAIR_STRANDS} flat={flat} />
            </>
          )}
        </g>
      </g>
    </svg>
  );
};
