import React from "react";
import { KARTHIK_COLORS as C } from "./palette";
import { getTuckedWaist, KARTHIK_ANCHORS, pinOffset } from "./anchors";
import { KarthikEar, KarthikTextureDefs } from "./textures";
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
  flat?: boolean; // false (v17 default) = 2-tone cel + sculpted build + layered hair + thin tinted outlines; true = pure flat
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

/**
 * Pure-code sculpted 2-tone cel vector Karthik — REAL ~6.5-heads-tall adult young man.
 * ViewBox: 0 0 420 900. Floor baseline: y = 855. Center axis: x = 210.
 *
 * v17 upgrade: crisp 2-tone cel shading, athletic V-taper + calf/arm taper, layered hair locks,
 * open seamless wrists, matte cotton garment highlights, and thin same-hue tinted outlines.
 * Pass `flat={true}` anytime for pure unshaded flat-vector output.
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

  const eyeRy = expression === "surprised" ? 10.6 : expression === "happy" ? 8.2 : 7.8;
  const irisR = expression === "surprised" ? 5.2 : 6.2;
  const eyeScaleY = Math.max(0.06, 1 - blink);
  const ink = (color: string) => (flat ? "none" : color);
  const sw = (width = 1.3) => (flat ? 0 : width);

  const browConfig = {
    neutral: {
      l: "M204.2 131.4 C203.0 126.4 197.0 123.6 189.0 124.8 C183.8 125.6 180.0 128.4 179.0 131.2 C183.4 129.4 187.4 128.2 192.2 128.4 C197.4 128.6 201.0 130.2 204.2 131.4 Z",
      r: "M215.8 131.4 C217.0 126.4 223.0 123.6 231.0 124.8 C236.2 125.6 240.0 128.4 241.0 131.2 C236.6 129.4 232.6 128.2 227.8 128.4 C222.6 128.6 219.0 130.2 215.8 131.4 Z",
    },
    happy: {
      l: "M204.2 128.4 C203.0 123.0 197.0 120.2 189.0 121.4 C183.8 122.4 180.0 125.2 179.0 128.2 C183.4 126.4 187.4 125.2 192.2 125.4 C197.4 125.6 201.0 127.2 204.2 128.4 Z",
      r: "M215.8 128.4 C217.0 123.0 223.0 120.2 231.0 121.4 C236.2 122.4 240.0 125.2 241.0 128.2 C236.6 126.4 232.6 125.2 227.8 125.4 C222.6 125.6 219.0 127.2 215.8 128.4 Z",
    },
    focused: {
      l: "M204.4 134.0 C203.0 129.2 197.0 126.6 189.0 126.2 C183.8 126.0 180.0 127.8 179.0 130.0 C183.4 129.0 187.4 128.6 192.4 129.6 C197.6 130.6 201.2 132.4 204.4 134.0 Z",
      r: "M215.6 134.0 C217.0 129.2 223.0 126.6 231.0 126.2 C236.2 126.0 240.0 127.8 241.0 130.0 C236.6 129.0 232.6 128.6 227.6 129.6 C222.4 130.6 218.8 132.4 215.6 134.0 Z",
    },
    surprised: {
      l: "M204.2 124.2 C203.0 118.4 197.0 115.2 189.0 116.4 C183.8 117.4 180.0 120.4 179.0 123.6 C183.4 121.6 187.4 120.2 192.2 120.4 C197.4 120.6 201.0 122.8 204.2 124.2 Z",
      r: "M215.8 124.2 C217.0 118.4 223.0 115.2 231.0 116.4 C236.2 117.4 240.0 120.4 241.0 123.6 C236.6 121.6 232.6 120.2 227.8 120.4 C222.6 120.6 219.0 122.8 215.8 124.2 Z",
    },
  }[expression];

  const renderMouth = () => {
    switch (mouth) {
      case "closed":
        return (
          <path
            d="M199 175 Q210 178 221 175"
            fill="none"
            stroke={C.skinInk}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        );
      case "talk":
        return (
          <g>
            <path
              d="M199 173 Q210 175 221 173 Q220 185 210 186 Q200 185 199 173 Z"
              fill="#5B2A22"
            />
            <path d="M201 174 Q210 176 219 174 L218 177 Q210 178 202 177 Z" fill="#FAF8F4" />
            <ellipse cx="210" cy="183" rx="6" ry="2.8" fill="#C46A62" />
          </g>
        );
      case "wide":
        return (
          <g>
            <path
              d="M196 172 Q210 174 224 172 Q222 187 210 188 Q198 187 196 172 Z"
              fill="#5B2A22"
            />
            <path d="M198 173 Q210 175 222 173 L221 177 Q210 179 199 177 Z" fill="#FAF8F4" />
            <ellipse cx="210" cy="184" rx="7" ry="3.2" fill="#C46A62" />
          </g>
        );
      case "smile":
      default:
        return expression === "happy" ? (
          <g>
            <path
              d="M197 173 Q210 176 223 173 Q221 185 210 186 Q199 185 197 173 Z"
              fill="#5B2A22"
            />
            <path d="M199 174 Q210 176 221 174 L219 177 Q210 179 201 177 Z" fill="#FAF8F4" />
          </g>
        ) : (
          <g>
            {!flat && (
              <path
                d="M201 180.6 Q211 184.5 222 178.5 Q213 187.2 201 180.6 Z"
                fill={C.lipTint}
                opacity="0.3"
              />
            )}
            <path
              d="M198.2 178.0 Q212.2 183.2 225.8 173.2"
              fill="none"
              stroke={C.skinInk}
              strokeWidth="2.25"
              strokeLinecap="round"
            />
            {!flat && (
              <path
                d="M197.2 176.8 L199.0 179.4 M224.8 172.0 L226.8 174.4"
                fill="none"
                stroke={C.skinInk}
                strokeWidth="1.25"
                strokeLinecap="round"
                opacity="0.55"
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
  const eyeClipLPath =
    expression === "surprised"
      ? "M180.8 142.2 C184.2 134.8 199.8 134.8 203.2 142.2 C203.2 151.6 198.4 155.2 192 155.2 C185.6 155.2 180.8 151.6 180.8 142.2 Z"
      : "M181.2 142.8 C184.5 137.0 199.5 137.0 202.8 142.8 C202.8 150.5 198.2 153.2 192 153.2 C185.8 153.2 181.2 150.5 181.2 142.8 Z";
  const eyeClipRPath =
    expression === "surprised"
      ? "M216.8 142.2 C220.2 134.8 235.8 134.8 239.2 142.2 C239.2 151.6 234.4 155.2 228 155.2 C221.6 155.2 216.8 151.6 216.8 142.2 Z"
      : "M217.2 142.8 C220.5 137.0 235.5 137.0 238.8 142.8 C238.8 150.5 234.2 153.2 228 153.2 C221.8 153.2 217.2 150.5 217.2 142.8 Z";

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
        <KarthikTextureDefs prefix="kfront" flat={flat} />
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
        <ellipse cx="210" cy="857" rx="92" ry="12" fill="#1E293B" opacity={flat ? 0.16 : 0.2} />
      )}

      {/* === LEFT LEG (viewer's left — sculpted thigh, knee taper, subtle calf swell) === */}
      <g id="leg-right">
        <rect
          x="159"
          y="800"
          width="18"
          height="34"
          rx="6"
          fill={flat ? C.skinBase : C.skinShadow}
          stroke={ink(C.skinInk)}
          strokeWidth={sw(1.2)}
        />
        <g clipPath="url(#karthikLegLClip)">
          <rect x="140" y="462" width="72" height="346" fill={C.pantsBase} />
          {!flat && (
            <>
              <path
                d="M185 466 L208 466 L195 660 L184 806 L170 806 L177 658 L184 532 Z"
                fill={C.pantsShadow}
              />
              <path
                d="M142 522 Q151 584 152 648 Q151 708 158 804 L144 804 L140 520 Z"
                fill={C.pantsHighlight}
                opacity="0.34"
              />
              <path
                d="M144 476 Q176 492 206 480 L206 502 Q176 512 144 498 Z"
                fill={C.pantsShadow}
                opacity="0.72"
              />
            </>
          )}
          <path
            d="M150 488 L151 654 L154 796"
            fill="none"
            stroke="#476694"
            strokeWidth="1.15"
            strokeDasharray="4 3.5"
            opacity={flat ? 0.48 : 0.58}
          />
          <path
            d="M152 510 Q166 520 177 531"
            fill="none"
            stroke={C.pantsShadow}
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity={flat ? 0.65 : 1}
          />
          <path
            d="M151 527 Q163 535 171 543"
            fill="none"
            stroke={C.pantsShadow}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity={flat ? 0.52 : 0.9}
          />
          <path
            d="M158 644 Q169 639 180 644"
            fill="none"
            stroke="#3B557E"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.52"
          />
          <path
            d="M155 656 Q168 663 182 655"
            fill="none"
            stroke={C.pantsInk}
            strokeWidth="2.0"
            strokeLinecap="round"
            opacity={flat ? 0.55 : 0.95}
          />
          <path
            d="M156 668 Q169 674 181 667"
            fill="none"
            stroke={C.pantsInk}
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity={flat ? 0.42 : 0.65}
          />
          <path
            d="M156 789 Q168 795 180 789"
            fill="none"
            stroke={C.pantsInk}
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity={flat ? 0.55 : 0.9}
          />
        </g>
        {!flat && <path d={legLPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <path
          d="M150 798 Q168 806 185 798 L184 815 Q168 823 151 815 Z"
          fill={C.pantsCuff}
          stroke={ink(C.pantsInk)}
          strokeWidth={sw(1.3)}
        />
        <path
          d="M152 802 Q168 809 183 802"
          fill="none"
          stroke="#36517A"
          strokeWidth="1.5"
          opacity={flat ? 0.72 : 0.85}
        />
        <g transform="translate(168 0)">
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
          <line
            x1="-6"
            y1="818"
            x2="6"
            y2="818"
            stroke={C.shoeStripe}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M-21 822 L21 822 C25 829 23 838 22 847 L-28 847 C-29 838 -25 829 -21 822 Z"
            fill={C.shoeUpper}
          />
          {!flat && (
            <path d="M7 822 L21 822 C25 829 23 838 22 847 L5 847 Z" fill={C.shoeShade} opacity="0.82" />
          )}
          <path d="M-22 827 L-15 828 L-18 845 L-24 845 Z" fill={C.shoeAccent} />
          <path d="M-16 832 L-11 832 L-13 845 L-17 845 Z" fill={C.shoeStripe} />
          <path
            d="M-26 845 C-23 836 17 836 20 845"
            fill="none"
            stroke="#9E998E"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {!flat && (
            <path
              d="M-21 822 L21 822 C25 829 23 838 22 847 L-28 847 C-29 838 -25 829 -21 822 Z"
              fill="none"
              stroke={C.shoeInk}
              strokeWidth="1.25"
            />
          )}
          <path
            d="M-8 825 L8 825 M-9 829 L9 829 M-10 833 L10 833"
            stroke={C.shoeAccent}
            strokeWidth="2.0"
            strokeLinecap="round"
          />
          <circle cx="-10" cy="825" r="1.2" fill="#475569" />
          <circle cx="10" cy="825" r="1.2" fill="#475569" />
          <circle cx="-11" cy="829" r="1.2" fill="#475569" />
          <circle cx="11" cy="829" r="1.2" fill="#475569" />
          <circle cx="-12" cy="833" r="1.2" fill="#475569" />
          <circle cx="12" cy="833" r="1.2" fill="#475569" />
          <path
            d="M-28 846 L22 846 L22 850 C22 853.5 19 855 15 855 L-21 855 C-25 855 -28 853.5 -28 850 Z"
            fill={C.shoeSole}
            stroke={ink(C.pantsInk)}
            strokeWidth={sw(1.2)}
          />
          {!flat && (
            <path
              d="M4 846 L22 846 L22 850 C22 853.5 19 855 15 855 L4 855 Z"
              fill={C.shoeSoleShade}
            />
          )}
          <line x1="-26" y1="849.2" x2="20" y2="849.2" stroke="#94A3B8" strokeWidth="1.15" opacity="0.72" />
        </g>
      </g>

      {/* === RIGHT LEG (viewer's right) === */}
      <g id="leg-left" transform="translate(2 0)">
        <rect
          x="242"
          y="800"
          width="18"
          height="34"
          rx="6"
          fill={C.skinBase}
          stroke={ink(C.skinInk)}
          strokeWidth={sw(1.2)}
        />
        {!flat && <path d="M242 800 L260 800 L260 818 L242 818 Z" fill={C.skinShadow} opacity="0.52" />}
        <g clipPath="url(#karthikLegRClip)">
          <rect x="210" y="462" width="72" height="346" fill={C.pantsBase} />
          {!flat && (
            <>
              <path
                d="M251 466 L276 466 L276 654 L265 806 L248 806 L256 658 L254 532 Z"
                fill={C.pantsShadow}
              />
              <path
                d="M214 476 Q244 492 276 480 L276 502 Q244 512 214 498 Z"
                fill={C.pantsShadow}
                opacity="0.76"
              />
            </>
          )}
          <path
            d="M270 488 L269 654 L266 796"
            fill="none"
            stroke="#476694"
            strokeWidth="1.15"
            strokeDasharray="4 3.5"
            opacity={flat ? 0.48 : 0.52}
          />
          <path
            d="M268 510 Q254 520 243 531"
            fill="none"
            stroke={C.pantsShadow}
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity={flat ? 0.65 : 1}
          />
          <path
            d="M269 527 Q257 535 249 543"
            fill="none"
            stroke={C.pantsShadow}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity={flat ? 0.52 : 0.9}
          />
          <path
            d="M240 644 Q251 639 262 644"
            fill="none"
            stroke="#3B557E"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.48"
          />
          <path
            d="M238 655 Q252 663 265 656"
            fill="none"
            stroke={C.pantsInk}
            strokeWidth="2.0"
            strokeLinecap="round"
            opacity={flat ? 0.55 : 0.95}
          />
          <path
            d="M239 667 Q251 674 264 668"
            fill="none"
            stroke={C.pantsInk}
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity={flat ? 0.42 : 0.65}
          />
          <path
            d="M240 789 Q252 795 264 789"
            fill="none"
            stroke={C.pantsInk}
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity={flat ? 0.55 : 0.9}
          />
        </g>
        {!flat && <path d={legRPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <path
          d="M235 798 Q252 806 270 798 L269 815 Q252 823 236 815 Z"
          fill={C.pantsCuff}
          stroke={ink(C.pantsInk)}
          strokeWidth={sw(1.3)}
        />
        <path
          d="M237 802 Q252 809 268 802"
          fill="none"
          stroke="#36517A"
          strokeWidth="1.5"
          opacity={flat ? 0.72 : 0.85}
        />
        <g transform="translate(252 0)">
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
          <line
            x1="-6"
            y1="818"
            x2="6"
            y2="818"
            stroke={C.shoeStripe}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M-21 822 L21 822 C25 829 29 838 28 847 L-22 847 C-23 838 -25 829 -21 822 Z"
            fill={C.shoeUpper}
          />
          {!flat && (
            <path d="M7 822 L21 822 C25 829 29 838 28 847 L7 847 Z" fill={C.shoeShade} opacity="0.86" />
          )}
          <path d="M22 827 L15 828 L18 845 L24 845 Z" fill={C.shoeAccent} />
          <path d="M16 832 L11 832 L13 845 L17 845 Z" fill={C.shoeStripe} />
          <path
            d="M-20 845 C-17 836 23 836 26 845"
            fill="none"
            stroke="#9E998E"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {!flat && (
            <path
              d="M-21 822 L21 822 C25 829 29 838 28 847 L-22 847 C-23 838 -25 829 -21 822 Z"
              fill="none"
              stroke={C.shoeInk}
              strokeWidth="1.25"
            />
          )}
          <path
            d="M-8 825 L8 825 M-9 829 L9 829 M-10 833 L10 833"
            stroke={C.shoeAccent}
            strokeWidth="2.0"
            strokeLinecap="round"
          />
          <circle cx="-10" cy="825" r="1.2" fill="#475569" />
          <circle cx="10" cy="825" r="1.2" fill="#475569" />
          <circle cx="-11" cy="829" r="1.2" fill="#475569" />
          <circle cx="11" cy="829" r="1.2" fill="#475569" />
          <circle cx="-12" cy="833" r="1.2" fill="#475569" />
          <circle cx="12" cy="833" r="1.2" fill="#475569" />
          <path
            d="M-22 846 L28 846 L28 850 C28 853.5 25 855 21 855 L-15 855 C-19 855 -22 853.5 -22 850 Z"
            fill={C.shoeSole}
            stroke={ink(C.pantsInk)}
            strokeWidth={sw(1.2)}
          />
          {!flat && (
            <path
              d="M8 846 L28 846 L28 850 C28 853.5 25 855 21 855 L8 855 Z"
              fill={C.shoeSoleShade}
            />
          )}
          <line x1="-20" y1="849.2" x2="26" y2="849.2" stroke="#94A3B8" strokeWidth="1.15" opacity="0.72" />
        </g>
      </g>

      {/* Pelvis bridge + hem cast shadow + fly J-stitch (derived from shared waist pins!) */}
      <path d={`M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L217 514 L211 508 L205 514 L${W.leftX} 514 Z`} fill={C.pantsBase} />
      {!flat && (
        <>
          <path d={`M214 ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L217 514 L211 508 Z`} fill={C.pantsShadow} opacity="0.58" />
          <path
            d={`M${W.leftX - 1} ${W.topY + 2} Q210 ${W.topY + 18} ${W.rightX + 1} ${W.topY + 2} L${W.rightX + 1} ${W.topY + 18} Q210 ${W.topY + 30} ${W.leftX - 1} ${W.topY + 16} Z`}
            fill={C.pantsInk}
            opacity="0.48"
          />
        </>
      )}
      <path
        d="M211 486 L211 501 Q211 507 204 507"
        fill="none"
        stroke="#476694"
        strokeWidth="1.2"
        opacity={flat ? 0.52 : 0.68}
      />

      {/* === UPPER BODY GROUP (breathing) === */}
      <g transform={`translate(0, ${breathe})`}>
        {/* --- RIGHT ARM (viewer's left — open seamless wrist, no bracelet stripe!) --- */}
        <g transform={`rotate(${rightArmDeg + 7} 136 254)`}>
          <path
            d="M123 276 C113 310 112 346 116 378 C117 390 116 398 117 408 C116 428 119 452 124 478 L128 508 L142 508 L145 478 C149 450 151 426 149 406 C150 398 150 390 149 380 C152 344 150 308 147 276 Z"
            fill={C.skinBase}
          />
          {!flat && (
            <>
              <path d="M120 318 L149 318 L149 348 Q135 356 117 348 Z" fill={C.skinShadow} opacity="0.82" />
              <path
                d="M136 330 L149 330 L149 406 L142 508 L136 508 L139 406 Z"
                fill={C.skinShadow}
                opacity="0.5"
              />
              {/* Open side outlines — stops cleanly at wrist so skin flows seamlessly into hand */}
              <path
                d="M123 276 C113 310 112 346 116 378 C117 390 116 398 117 408 C116 428 119 452 124 478 L128 506"
                fill="none"
                stroke={C.skinInk}
                strokeWidth="1.3"
              />
              <path
                d="M147 276 C150 308 152 344 149 380 C150 390 150 398 149 406 C151 426 149 450 145 478 L142 506"
                fill="none"
                stroke={C.skinInk}
                strokeWidth="1.3"
              />
            </>
          )}
          <path
            d="M124 396 Q133 402 142 395"
            fill="none"
            stroke={C.skinInk}
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity={flat ? 0.55 : 0.68}
          />
          <g id="hand-right">
            <path
              d="M127 502 C124 513 122 524 123 535 C124 545 129 552 135 552 C141 552 146 547 148 538 C149 528 148 516 143 502 Z"
              fill={C.skinBase}
            />
            {!flat && (
              <path
                d="M138 505 L143 546 C146 544 148 541 148 536 C149 526 147 516 143 504 Z"
                fill={C.skinShadow}
                opacity="0.48"
              />
            )}
            <path
              d="M143 513 C150 517 153 524 152 532 C151 537 147 540 143 537 C142 533 143 526 142 520 Z"
              fill={C.skinBase}
            />
            {/* Open top outline (NO wrist bracelet stripe!) */}
            {!flat && (
              <>
                <path
                  d="M128 504 C124 514 122 524 123 535 C124 545 129 552 135 552 C141 552 146 547 148 538 C149 528 148 516 143 504"
                  fill="none"
                  stroke={C.skinInk}
                  strokeWidth="1.25"
                />
                <path
                  d="M143 513 C150 517 153 524 152 532 C151 537 147 540 143 537"
                  fill="none"
                  stroke={C.skinInk}
                  strokeWidth="1.25"
                />
              </>
            )}
            <path
              d="M139 525 C139 532 140 538 143 541"
              fill="none"
              stroke={C.skinInk}
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.62"
            />
          </g>
          {/* Single continuous shoulder-to-sleeve line pinned to shared shoulderL */}
          <path d={sleeveLPath} fill={C.shirtBase} />
          {!flat && (
            <>
              <path
                d={`M115 272 C121 254 132 245 ${shL.x - 2} ${shL.y + 5} L141 254 C131 256 123 263 119 278 Z`}
                fill={C.shirtHighlight}
                opacity="0.34"
              />
              <path d="M145 256 L158 260 L161 322 L144 326 Z" fill={C.shirtShadow} opacity="0.58" />
              <rect
                x="104"
                y="240"
                width="60"
                height="94"
                fill="url(#kfrontCottonWeave)"
                clipPath="url(#karthikSleeveLClip)"
              />
              <path
                d={`M${shL.x} ${shL.y} C${shL.x - 15} ${shL.y + 4} ${shL.x - 27} ${shL.y + 16} ${shL.x - 33} ${shL.y + 37} L106 322`}
                fill="none"
                stroke={C.shirtInk}
                strokeWidth="1.35"
              />
            </>
          )}
          <path
            d="M106 317 Q134 329 161 317 L159 331 Q134 343 105 331 Z"
            fill={C.shirtShadow}
            stroke={ink(C.shirtInk)}
            strokeWidth={sw(1.3)}
          />
          <path
            d="M108 323 Q134 334 159 323"
            fill="none"
            stroke={C.shirtShadowDeep}
            strokeWidth="1.0"
            strokeDasharray="3 2.5"
            opacity="0.72"
          />
        </g>

        {/* --- LEFT ARM (viewer's right — open seamless wrist, softer right shadow!) --- */}
        <g transform={`rotate(${leftArmDeg - 8} 284 254)`}>
          <path
            d="M297 276 C307 310 308 346 304 378 C303 390 304 398 303 408 C304 428 301 452 296 478 L292 508 L278 508 L275 478 C271 450 269 426 271 406 C270 398 270 390 271 380 C268 344 270 308 273 276 Z"
            fill={C.skinBase}
          />
          {!flat && (
            <>
              <path d="M271 318 L300 318 L303 348 Q285 356 271 348 Z" fill={C.skinShadow} opacity="0.86" />
              <path
                d="M286 276 L297 276 C307 310 308 346 304 378 L303 408 L296 478 L292 508 L283 508 L284 406 Z"
                fill={C.skinShadow}
                opacity="0.6"
              />
              <path
                d="M297 276 C307 310 308 346 304 378 C303 390 304 398 303 408 C304 428 301 452 296 478 L292 506"
                fill="none"
                stroke={C.skinInk}
                strokeWidth="1.3"
              />
              <path
                d="M273 276 C270 308 268 344 271 380 C270 390 270 398 271 406 C269 426 271 450 275 478 L278 506"
                fill="none"
                stroke={C.skinInk}
                strokeWidth="1.3"
              />
            </>
          )}
          <path
            d="M278 395 Q287 402 296 396"
            fill="none"
            stroke={C.skinInk}
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity={flat ? 0.55 : 0.68}
          />
          <g id="hand-left">
            <path
              d="M293 502 C296 513 298 524 297 535 C296 545 291 552 285 552 C279 552 274 547 272 538 C271 528 272 516 277 502 Z"
              fill={C.skinBase}
            />
            {!flat && (
              <path
                d="M284 502 L293 502 C296 513 298 524 297 535 C296 545 291 552 285 552 L283 552 Z"
                fill={C.skinShadow}
                opacity="0.54"
              />
            )}
            <path
              d="M277 513 C270 517 267 524 268 532 C269 537 273 540 277 537 C278 533 277 526 278 520 Z"
              fill={C.skinBase}
            />
            {!flat && (
              <>
                <path
                  d="M292 504 C296 514 298 524 297 535 C296 545 291 552 285 552 C279 552 274 547 272 538 C271 528 272 516 277 504"
                  fill="none"
                  stroke={C.skinInk}
                  strokeWidth="1.25"
                />
                <path
                  d="M277 513 C270 517 267 524 268 532 C269 537 273 540 277 537"
                  fill="none"
                  stroke={C.skinInk}
                  strokeWidth="1.25"
                />
              </>
            )}
            <path
              d="M281 525 C281 532 280 538 277 541"
              fill="none"
              stroke={C.skinInk}
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.62"
            />
          </g>
          {/* Single continuous shoulder-to-sleeve line pinned to shared shoulderR */}
          <path d={sleeveRPath} fill={C.shirtBase} />
          {!flat && (
            <>
              <path
                d={`M262 260 L${shR.x} ${shR.y + 2} C${shR.x + 14} ${shR.y + 5} ${shR.x + 27} ${shR.y + 17} ${shR.x + 33} ${shR.y + 37} L314 322 L268 326 Z`}
                fill={C.shirtShadow}
                opacity="0.58"
              />
              <rect
                x="256"
                y="240"
                width="60"
                height="94"
                fill="url(#kfrontCottonWeave)"
                clipPath="url(#karthikSleeveRClip)"
              />
              <path
                d={`M${shR.x} ${shR.y} C${shR.x + 15} ${shR.y + 4} ${shR.x + 27} ${shR.y + 16} ${shR.x + 33} ${shR.y + 37} L314 322`}
                fill="none"
                stroke={C.shirtInk}
                strokeWidth="1.35"
              />
            </>
          )}
          <path
            d="M314 317 Q286 329 259 317 L261 331 Q286 343 315 331 Z"
            fill={flat ? C.shirtShadow : C.shirtShadowDeep}
            stroke={ink(C.shirtInk)}
            strokeWidth={sw(1.3)}
            opacity={flat ? 1 : 0.92}
          />
          <path
            d="M312 323 Q286 334 261 323"
            fill="none"
            stroke={C.shirtInk}
            strokeWidth="1.0"
            strokeDasharray="3 2.5"
            opacity="0.72"
          />
        </g>

        {/* --- V-TAPER SHIRT TORSO + MATTE CEL PLANES + HEM LIP --- */}
        <g clipPath="url(#karthikTorsoClip)">
          <rect x="116" y="210" width="188" height="292" fill={C.shirtBase} />
          {!flat && (
            <>
              <path
                d="M126 234 L182 220 L190 242 L138 266 L132 326 L120 326 Z"
                fill={C.shirtHighlight}
                opacity="0.34"
              />
              <path
                d="M250 220 L300 220 L292 496 L246 496 C250 434 252 380 250 322 Z"
                fill={C.shirtShadow}
              />
              <path d="M122 246 L142 246 L151 328 L153 490 L132 490 Z" fill={C.shirtShadow} opacity="0.28" />
            </>
          )}
          <path
            d="M135 236 Q146 276 143 324 M285 236 Q274 276 277 324"
            fill="none"
            stroke={C.shirtInk}
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity={flat ? 0.58 : 0.72}
          />
          <path
            d="M161 312 Q170 318 176 329 M161 323 Q168 328 173 336 M259 341 Q252 346 247 352"
            fill="none"
            stroke={C.shirtShadowDeep}
            strokeWidth="1.65"
            strokeLinecap="round"
            opacity={flat ? 0.55 : 0.95}
          />
          <path
            d="M164 432 Q170 449 167 468 M180 446 Q182 459 179 470 M256 432 Q250 449 253 468 M240 446 Q238 459 241 470"
            fill="none"
            stroke={C.shirtShadowDeep}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity={flat ? 0.48 : 0.82}
          />
          {!flat && (
            <path
              d="M235 306 L265 306 L265 334 L250 341 L235 334 Z"
              fill={C.shirtShadowDeep}
              opacity="0.4"
            />
          )}
          <path
            d="M232 302 L262 302 L262 331 L247 338 L232 331 Z"
            fill={flat ? C.shirtShadow : C.shirtBase}
            opacity={flat ? 0.34 : 1}
            stroke={ink(C.shirtInk)}
            strokeWidth={sw(1.35)}
          />
          <path d="M232 302 L262 302 L262 310 L232 310 Z" fill={C.shirtShadow} opacity={flat ? 0.25 : 0.52} />
          <rect
            x="249"
            y="286"
            width="4.5"
            height="20"
            rx="1.6"
            fill="#2A3548"
            stroke={ink("#0F172A")}
            strokeWidth={sw(0.9)}
          />
          <line x1="251.2" y1="289" x2="251.2" y2="299" stroke="#E2E8F0" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M234 306 L260 306" stroke={C.shirtInk} strokeWidth="0.9" strokeDasharray="2.5 2" opacity="0.65" />
          <line x1="232" y1="302" x2="232" y2="306" stroke={C.shirtInk} strokeWidth="2.1" />
          <line x1="262" y1="302" x2="262" y2="306" stroke={C.shirtInk} strokeWidth="2.1" />
          <rect x="202" y="274" width="16" height="214" fill={C.shirtHighlight} opacity={flat ? 0.16 : 0.42} />
          <line x1="202" y1="274" x2="202" y2="484" stroke={C.shirtInk} strokeWidth="1.2" opacity="0.52" />
          <line x1="218" y1="274" x2="218" y2="484" stroke={C.shirtInk} strokeWidth="1.4" opacity={flat ? 0.48 : 0.8} />
          {!flat && (
            <line x1="220" y1="274" x2="220" y2="484" stroke={C.shirtShadowDeep} strokeWidth="2.2" opacity="0.28" />
          )}
          {[300, 342, 384, 426, 462].map((by) => (
            <g key={by}>
              <line x1="205.5" y1={by} x2="214.5" y2={by} stroke={C.shirtInk} strokeWidth="1.0" opacity="0.58" />
              <circle
                cx="210"
                cy={by}
                r="3.5"
                fill={C.shirtShadowDeep}
                stroke={ink(C.shirtInk)}
                strokeWidth={sw(0.8)}
              />
              <circle cx="209" cy={by - 0.9} r="0.85" fill="#FFF8DC" opacity="0.78" />
            </g>
          ))}
          {!flat && (
            <path d="M148 468 Q210 486 272 468 L272 486 Q210 496 148 486 Z" fill={C.shirtShadow} opacity="0.68" />
          )}
          <path
            d="M148 463 Q210 481 272 463"
            fill="none"
            stroke={C.shirtInk}
            strokeWidth="1.1"
            strokeDasharray="3.5 2.5"
            opacity="0.58"
          />
          {!flat && (
            <rect
              x="116"
              y="210"
              width="188"
              height="292"
              fill="url(#kfrontCottonWeave)"
              pointerEvents="none"
            />
          )}
        </g>
        {!flat && <path d={torsoPath} fill="none" stroke={C.shirtInk} strokeWidth="1.4" />}

        {/* --- NECK (clipped soft chin shadow — ZERO neckband overhang!) + COLLARBONE + OPEN 3D COLLAR --- */}
        <g id="neck-and-collar">
          <path
            d="M180 218 Q210 207 240 218 L244 234 Q210 223 176 234 Z"
            fill={C.shirtShadowDeep}
            stroke={ink(C.shirtInk)}
            strokeWidth={sw(1.2)}
          />
          <g clipPath="url(#karthikNeckClip)">
            <path d={neckPath} fill={C.skinBase} />
            {!flat && (
              <>
                <path
                  d="M214 184 L236 184 L236 282 L210 282 L215 234 Z"
                  fill={C.skinShadow}
                  opacity="0.46"
                />
                {/* Soft feathered chin-to-neck cast shadow strictly clipped inside neck */}
                <path
                  d="M186 184 L234 184 L234 218 Q210 232 186 218 Z"
                  fill="url(#kfrontNeckShadow)"
                />
                <path d={neckPath} fill="url(#kfrontSkinGrain)" />
              </>
            )}
            {flat && (
              <path
                d="M188 184 L232 184 L232 204 Q210 218 188 204 Z"
                fill={C.skinShadow}
                opacity="0.32"
              />
            )}
          </g>
          <path
            d="M195 246 Q203 253 207 252 M225 246 Q217 253 213 252"
            fill="none"
            stroke={C.skinInk}
            strokeWidth="1.65"
            strokeLinecap="round"
            opacity="0.58"
          />
          <path
            d="M184 226 L210 282 L236 226"
            fill="none"
            stroke={flat ? C.shirtCollarIn : C.shirtInk}
            strokeWidth="1.85"
            strokeLinejoin="round"
          />
          {!flat && (
            <>
              <path d="M184 218 L166 240 L184 270 L209 282 L192 238 Z" fill={C.shirtShadowDeep} opacity="0.58" />
              <path d="M236 218 L254 240 L236 270 L211 282 L228 238 Z" fill={C.shirtShadowDeep} opacity="0.68" />
            </>
          )}
          <path
            d={collarLPath}
            fill={flat ? C.shirtBase : C.shirtHighlight}
            stroke={ink(C.shirtInk)}
            strokeWidth={sw(1.35)}
            strokeLinejoin="round"
          />
          <path
            d={collarRPath}
            fill={C.shirtBase}
            stroke={ink(C.shirtInk)}
            strokeWidth={sw(1.35)}
            strokeLinejoin="round"
          />
          {!flat && (
            <>
              <path d="M234 216 L252 234 L236 261 L224 238 Z" fill={C.shirtShadow} opacity="0.5" />
              <rect
                x="166"
                y="214"
                width="46"
                height="66"
                fill="url(#kfrontCottonWeave)"
                clipPath="url(#karthikCollarLClip)"
              />
              <rect
                x="208"
                y="214"
                width="46"
                height="66"
                fill="url(#kfrontCottonWeave)"
                clipPath="url(#karthikCollarRClip)"
              />
            </>
          )}
          <path
            d="M184 222 L171 234 L185 256 L205 270 M236 222 L249 234 L235 256 L215 270"
            fill="none"
            stroke={C.shirtInk}
            strokeWidth="0.95"
            strokeDasharray="2.5 2.5"
            opacity="0.65"
          />
        </g>

        {/* --- HEAD + ANATOMICAL EARS + MATTE GRAIN + SLEEK LASH ARCS + BRUSHED HAIR --- */}
        <g transform={`translate(210 142) scale(1.06) translate(-210 -142) rotate(${headTilt} 210 192)`}>
          <path
            d="M161 124 C156 90 175 60 210 58 C246 57 264 88 258 124 C255 140 249 151 245 155 L175 155 C171 150 164 140 161 124 Z"
            fill={C.hairBack}
          />
          <KarthikEar
            cx={169.5}
            cy={146.5}
            side="left"
            fill={C.skinBase}
            grainUrl={flat ? undefined : "url(#kfrontSkinGrain)"}
            flat={flat}
          />
          <KarthikEar
            cx={250.5}
            cy={146.5}
            side="right"
            fill={flat ? C.skinBase : C.skinShadow}
            grainUrl={flat ? undefined : "url(#kfrontSkinGrain)"}
            flat={flat}
          />

          <g clipPath="url(#karthikFaceClip)">
            <rect x="166" y="76" width="88" height="128" fill={C.skinBase} />
            {!flat && (
              <>
                <ellipse cx="187" cy="161" rx="14" ry="8" fill="url(#kfrontCheekBlush)" />
                <ellipse cx="233" cy="161" rx="13" ry="7.5" fill="url(#kfrontCheekBlush)" />
                <path
                  d="M214 84 C232 94 242 118 240 148 C238 175 224 192 200 200 L254 200 L254 82 Z"
                  fill="url(#kfrontJawGrad)"
                />
                <path
                  d="M244.5 138 C242.5 160 235 178 222 190"
                  fill="none"
                  stroke={C.rimCool}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0.06"
                />
                <ellipse cx="187" cy="122" rx="18" ry="13" fill="url(#kfrontKeyGlow)" />
                <ellipse cx="189" cy="155" rx="13" ry="8" fill="url(#kfrontKeyGlow)" opacity="0.82" />
                <ellipse cx="208" cy="190" rx="8.5" ry="4.5" fill="url(#kfrontKeyGlow)" opacity="0.65" />
                <path
                  d="M171 102 C178 106 180 120 176 138 C172 132 170 118 171 102 Z"
                  fill={C.skinShadow}
                  opacity="0.14"
                />
                <path
                  d="M180 129 Q192 126 203 131 Q192 132 181 134 Z"
                  fill={C.skinShadow}
                  opacity="0.18"
                />
                <path
                  d="M217 131 Q228 126 240 129 Q239 134 228 132 Z"
                  fill={C.skinShadow}
                  opacity="0.28"
                />
                <path
                  d="M168 118 C182 108 194 114 205 108 C218 100 232 102 242 112 C247 116 250 120 252 124 L252 78 L168 78 Z"
                  fill="url(#kfrontBangsGrad)"
                />
                <path
                  d="M212 142 L216 160 Q212 167 203 166 L207 169 Q214 171 218 164 Z"
                  fill={C.skinShadow}
                  opacity="0.34"
                />
                <path
                  d="M203 185 Q211 190 219 184 Q212 187 203 185 Z"
                  fill={C.skinShadowDeep}
                  opacity="0.35"
                />
                <rect x="166" y="76" width="88" height="128" fill="url(#kfrontSkinGrain)" />
              </>
            )}
          </g>
          {!flat && <path d={facePath} fill="none" stroke={C.skinInk} strokeWidth="1.3" />}

          <g id="eyes">
            <g transform={`translate(192 145) scale(1 ${eyeScaleY}) translate(-192 -145)`}>
              {!flat && (
                <path
                  d="M183 136.5 Q192 131.8 201 136.5"
                  fill="none"
                  stroke={C.skinShadowDeep}
                  strokeWidth="0.95"
                  strokeLinecap="round"
                  opacity="0.32"
                />
              )}
              <g clipPath="url(#karthikEyeLClip)">
                <ellipse cx="192" cy="145.5" rx="10.8" ry={eyeRy + 0.2} fill={C.sclera} />
                {!flat && (
                  <path
                    d="M180 144.2 Q192 136 204 144.2 Q192 139.2 180 144.2 Z"
                    fill="#C9C4B8"
                    opacity="0.82"
                  />
                )}
                <circle cx="193.5" cy="145.2" r={irisR + 0.15} fill="#2A170E" />
                {!flat && (
                  <path
                    d="M188.6 146.5 A5.4 5.4 0 0 0 198.4 146.5 A5.8 3.2 0 0 1 188.6 146.5 Z"
                    fill="#63361F"
                  />
                )}
                <circle cx="193.5" cy="145.2" r={expression === "surprised" ? 2.5 : 3.0} fill="#120A07" />
                <circle cx="196.2" cy="142.3" r="2.1" fill={C.catchlight} />
                {!flat && <circle cx="191.0" cy="148.2" r="0.95" fill={C.catchlight} opacity="0.65" />}
              </g>
              <path
                d={
                  expression === "surprised"
                    ? "M180.4 142.2 C184.0 133.4 200.0 133.4 203.6 142.2 C199.6 136.4 184.4 136.4 180.4 142.2 Z"
                    : "M180.6 143.0 C184.2 135.8 199.8 135.8 203.4 143.0 C199.4 138.2 184.6 138.2 180.6 143.0 Z"
                }
                fill={C.hairBase}
              />
              {!flat && (
                <path
                  d="M185 153.6 Q192 155.8 199 153.4"
                  fill="none"
                  stroke={C.skinInk}
                  strokeWidth="1.05"
                  strokeLinecap="round"
                  opacity="0.44"
                />
              )}
            </g>

            <g transform={`translate(228 145) scale(1 ${eyeScaleY}) translate(-228 -145)`}>
              {!flat && (
                <path
                  d="M219 136.5 Q228 131.8 237 136.5"
                  fill="none"
                  stroke={C.skinShadowDeep}
                  strokeWidth="0.95"
                  strokeLinecap="round"
                  opacity="0.34"
                />
              )}
              <g clipPath="url(#karthikEyeRClip)">
                <ellipse cx="228" cy="145.5" rx="10.8" ry={eyeRy + 0.2} fill={C.sclera} />
                {!flat && (
                  <path
                    d="M216 144.2 Q228 136 240 144.2 Q228 139.2 216 144.2 Z"
                    fill="#C2BDB1"
                    opacity="0.86"
                  />
                )}
                <circle cx="226.5" cy="145.2" r={irisR + 0.15} fill="#2A170E" />
                {!flat && (
                  <path
                    d="M221.6 146.5 A5.4 5.4 0 0 0 231.4 146.5 A5.8 3.2 0 0 1 221.6 146.5 Z"
                    fill="#63361F"
                  />
                )}
                <circle cx="226.5" cy="145.2" r={expression === "surprised" ? 2.5 : 3.0} fill="#120A07" />
                <circle cx="229.2" cy="142.3" r="2.1" fill={C.catchlight} />
                {!flat && <circle cx="224.0" cy="148.2" r="0.95" fill={C.catchlight} opacity="0.65" />}
              </g>
              <path
                d={
                  expression === "surprised"
                    ? "M216.4 142.2 C220.0 133.4 236.0 133.4 239.6 142.2 C235.6 136.4 220.4 136.4 216.4 142.2 Z"
                    : "M216.6 143.0 C220.2 135.8 235.8 135.8 239.4 143.0 C235.4 138.2 220.6 138.2 216.6 143.0 Z"
                }
                fill={C.hairBase}
              />
              {!flat && (
                <path
                  d="M221 153.4 Q228 155.8 235 153.6"
                  fill="none"
                  stroke={C.skinInk}
                  strokeWidth="1.05"
                  strokeLinecap="round"
                  opacity="0.44"
                />
              )}
            </g>

            {blink > 0.72 && (
              <>
                <path d="M182 146 Q192 151 202 146" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
                <path d="M218 146 Q228 151 238 146" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
              </>
            )}
          </g>

          <path d={browConfig.l} fill={C.brow} />
          <path d={browConfig.r} fill={C.brow} />

          {!flat && (
            <>
              <path
                d="M208.5 147.8 L209.4 160.2"
                fill="none"
                stroke={C.skinHighlight}
                strokeWidth="1.45"
                strokeLinecap="round"
                opacity="0.34"
              />
              <ellipse cx="209.4" cy="161.2" rx="1.8" ry="1.1" fill={C.skinHighlight} opacity="0.36" />
            </>
          )}
          <path
            d="M211.2 147.5 L214.0 162.8 Q210.0 167.8 204.6 164.8"
            fill="none"
            stroke={flat ? C.skinShadow : C.skinInk}
            strokeWidth={flat ? 2.4 : 1.95}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={flat ? 1 : 0.72}
          />
          {!flat && (
            <>
              <ellipse cx="206.4" cy="164.2" rx="1.35" ry="0.75" fill={C.skinShadowDeep} opacity="0.52" />
              <ellipse cx="212.2" cy="164.0" rx="1.5" ry="0.8" fill={C.skinShadowDeep} opacity="0.66" />
            </>
          )}

          {renderMouth()}

          {/* Layered sculpted hair crown + brushed strand lines */}
          <path
            d="M169 128 C163 102 167 78 179 67 C192 55 212 53 231 59 C245 64 254 75 256 90 C257 104 253 118 248 128 C245 119 242 110 237 103 C230 92 217 91 202 97 C191 101 182 104 176 108 C172 112 170 120 169 128 Z"
            fill={C.hairBase}
            stroke={ink(C.hairInk)}
            strokeWidth={sw(1.1)}
          />
          <path
            d="M170 76 C165 65 174 60 184 64 C185 52 204 47 221 54 C233 47 251 56 254 71 C260 72 262 81 255 89 C242 74 223 70 204 74 C187 77 177 77 170 76 Z"
            fill={C.hairBase}
          />
          <path d="M188 100 C201 93 217 86 226 86 C217 97 207 103 197 106 Z" fill={C.hairBack} />
          {!flat && (
            <>
              <path d="M183 76 C198 63 220 60 236 69 C222 68 202 72 187 82 Z" fill={C.hairMid} />
              <path d="M196 68 C208 62 222 61 232 66 C222 65 208 67 198 72 Z" fill={C.hairHighlight} opacity="0.62" />
              <path d="M214 82 C226 76 239 79 247 89 C237 85 225 84 214 87 Z" fill={C.hairMid} opacity="0.9" />
              <path d="M177 96 C188 86 202 82 214 83 C201 87 188 92 179 101 Z" fill={C.hairMid} opacity="0.72" />
              <g fill="none" strokeLinecap="round" opacity="0.7">
                <path d="M174 102 C186 78 214 66 244 78" stroke={C.hairHighlight} strokeWidth="0.95" />
                <path d="M180 94 C194 74 220 68 242 84" stroke={C.hairMid} strokeWidth="1.2" />
                <path d="M176 84 C194 64 224 60 248 76" stroke={C.hairHighlight} strokeWidth="0.85" />
                <path d="M192 98 C206 84 226 80 244 92" stroke={C.hairHighlight} strokeWidth="0.8" />
                <path d="M186 74 C202 60 222 58 238 66" stroke="#6B6287" strokeWidth="0.75" opacity="0.65" />
                <path d="M174 114 C180 98 194 92 208 94" stroke={C.hairHighlight} strokeWidth="0.75" opacity="0.58" />
                <path d="M226 98 C236 98 244 108 246 120" stroke={C.hairMid} strokeWidth="0.95" />
                <path d="M171 124 L173 108" stroke={C.hairHighlight} strokeWidth="0.75" opacity="0.5" />
                <path d="M204 60 C218 54 234 57 246 66" stroke="#786F96" strokeWidth="0.65" opacity="0.45" />
                <path d="M184 68 C196 58 210 56 226 60" stroke={C.hairHighlight} strokeWidth="0.65" opacity="0.48" />
              </g>
            </>
          )}
          <path
            d="M170 122 L175 123 L174 139 Q172 140 170 135 Z M245 123 L250 122 L250 135 Q248 140 246 139 Z"
            fill={C.hairBase}
          />
        </g>
      </g>
    </svg>
  );
};
