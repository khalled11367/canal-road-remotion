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

export interface ViewProps {
  flat: boolean;
  expression: "neutral" | "happy" | "focused" | "surprised";
  mouth: "smile" | "closed" | "talk" | "wide";
  blink: number;
  headTilt: number;
  breathe: number;
  leftArmDeg: number;
  rightArmDeg: number;
  showShadow: boolean;
}

const getEyeDims = (expression: ViewProps["expression"]) => ({
  eyeRyBase: expression === "surprised" ? 8.8 : expression === "happy" ? 6.9 : 7.2,
  irisRBase: expression === "surprised" ? 5.1 : 5.85,
});

const inkOf = (flat: boolean, color: string) => (flat ? "none" : color);
const swOf = (flat: boolean, width = 1.3) => (flat ? 0 : width);

/** Maps forearm userSpaceOnUse horizontal gradient bounds into a child KarthikRelaxedSideHand's local X coords. */
const handGradX = (x1: number, x2: number, tx: number, scaleX: number, mirrorX: boolean) => {
  const sx = mirrorX ? -scaleX : scaleX;
  return { x1: (x1 - tx) / sx, x2: (x2 - tx) / sx };
};

const TQ_HAIR_STRANDS: readonly HairStrandTuple[] = [
  ["M189 94 C199 74 219 59 242 68", C.hairHighlight, 1.05, 0.82],
  ["M196 96 C208 75 227 66 248 79", C.hairSheen, 0.82, 0.6],
  ["M190 82 C205 62 224 56 244 64", C.hairHighlight, 0.92, 0.74],
  ["M206 99 C216 83 230 77 245 86", C.hairHighlight, 0.85, 0.66],
  ["M175 116 C178 96 184 82 192 73", C.hairHighlight, 0.78, 0.6],
  ["M206 60 C220 53 234 55 245 64", C.hairSheen, 0.76, 0.56],
  ["M204 94 L193 110 M218 94 L208 109", C.hairMid, 0.92, 0.68],
  ["M178 128 L179 144", C.hairHighlight, 0.65, 0.4],
];

const DQ_HAIR_STRANDS: readonly HairStrandTuple[] = [
  ["M179 109 C191 81 215 65 241 73", C.hairHighlight, 1.04, 0.82],
  ["M186 98 C200 76 222 68 245 81", C.hairSheen, 0.82, 0.6],
  ["M179 94 C190 72 210 60 234 65", C.hairHighlight, 0.92, 0.74],
  ["M196 103 C209 86 226 78 243 87", C.hairHighlight, 0.84, 0.66],
  ["M175 132 C176 112 185 95 198 88", C.hairMid, 1.0, 0.86],
  ["M178 145 C180 128 186 114 194 104", C.hairHighlight, 0.7, 0.5],
  ["M202 65 C216 58 230 60 242 69", C.hairSheen, 0.76, 0.56],
  ["M193 124 L192.5 144", C.hairHighlight, 0.68, 0.42],
];

const SIDE_HAIR_STRANDS: readonly HairStrandTuple[] = [
  ["M175 115 C186 84 212 65 240 75", C.hairHighlight, 1.04, 0.82],
  ["M181 101 C196 77 220 69 243 82", C.hairSheen, 0.82, 0.6],
  ["M185 83 C201 66 224 61 242 72", C.hairHighlight, 0.9, 0.74],
  ["M174 138 C177 115 188 96 202 88", C.hairMid, 1.0, 0.86],
  ["M179 152 C183 132 190 114 198 104", C.hairHighlight, 0.72, 0.52],
  ["M198 98 C210 83 226 78 242 86", C.hairHighlight, 0.8, 0.62],
  ["M204 64 C218 57 232 59 242 69", C.hairSheen, 0.76, 0.56],
  ["M202 122 L200.5 144", C.hairHighlight, 0.7, 0.44],
];

const RQ_HAIR_STRANDS: readonly HairStrandTuple[] = [
  ["M204 60 C194 78 184 102 180 132", C.hairHighlight, 0.96, 0.72],
  ["M212 62 C206 86 198 116 196 158", C.hairSheen, 0.72, 0.48],
  ["M218 64 C222 82 222 104 214 138", C.hairHighlight, 0.88, 0.64],
  ["M192 66 C180 82 173 104 172 128", C.hairHighlight, 0.8, 0.58],
  ["M226 68 C234 78 240 90 242 104", C.hairHighlight, 0.78, 0.56],
  ["M198 114 C196 134 192 152 188 168", C.hairMid, 1.0, 0.82],
  ["M208 118 C206 138 204 152 202 168", C.hairHighlight, 0.66, 0.44],
  ["M182 132 C181 148 182 158 185 168", C.hairMid, 0.9, 0.72],
];

const BACK_HAIR_STRANDS: readonly HairStrandTuple[] = [
  ["M212 59 C200 80 190 108 186 148", C.hairHighlight, 0.96, 0.72],
  ["M216 60 C224 84 230 114 232 152", C.hairHighlight, 0.88, 0.62],
  ["M214 62 C212 90 210 124 210 166", C.hairSheen, 0.72, 0.48],
  ["M196 66 C182 84 174 108 173 134", C.hairHighlight, 0.8, 0.56],
  ["M226 66 C240 84 247 108 248 134", C.hairMid, 0.98, 0.82],
  ["M204 102 C200 124 198 146 197 166", C.hairMid, 0.98, 0.8],
  ["M222 102 C224 124 223 146 221 166", C.hairHighlight, 0.66, 0.42],
  ["M188 130 C188 146 190 160 194 168", C.hairMid, 0.86, 0.68],
];

/** 3/4 View facing viewer's RIGHT (~35°) — v24 depth, weaves, leveled crown & sturdy wrists */
export const KarthikThreeQuarter: React.FC<ViewProps> = ({
  flat,
  expression,
  mouth,
  blink,
  headTilt,
  breathe,
  leftArmDeg,
  rightArmDeg,
  showShadow,
}) => {
  const pfx = "ktq";
  const { eyeRyBase, irisRBase } = getEyeDims(expression);
  const ink = (c: string) => inkOf(flat, c);
  const sw = (w = 1.3) => swOf(flat, w);

  const A = KARTHIK_ANCHORS.threeQuarter;
  const W = getTuckedWaist(A);
  const shL = pinOffset(A.shoulderL, 4, -1);
  const shR = pinOffset(A.shoulderR, -2, 1);

  const facePath =
    "M174 126 C173 99 190 82 214 82 C236 82 249 98 249 124 C249 143 247 161 241 176 C235 189 227 199 218 199 C211 199 205 195 197 188 C189 181 182 174 178 166 C175 159 174 144 174 126 Z";
  const neckPath = "M190 184 L227 184 L232 222 L236 236 L218 282 L187 236 L189 222 Z";
  const collarLPath = "M186 216 L169 234 L186 261 L217 278 L193 229 Z";
  const collarRPath = "M234 216 L248 234 L236 261 L219 278 L232 229 Z";
  const sleeveNearPath = `M${shL.x} ${shL.y} C${shL.x - 13} ${shL.y + 5} ${shL.x - 22} ${shL.y + 16} 120 270 L111 318 C110 323 113 327 119 329 L149 337 C153 338 157 335 158 330 L164 264 Z`;
  const cuffNearPath = "M111 316 L152 326 L149 338 C148 340 145 340 142 339 L110 330 C107 329 106 326 107 323 Z";
  const sleeveFarPath = `M${shR.x} ${shR.y} C${shR.x + 10} ${shR.y + 4} ${shR.x + 17} ${shR.y + 15} 291 268 L300 318 C301 323 298 327 293 329 L268 336 C264 337 260 334 259 329 L256 264 Z`;
  const torsoPath = `M${A.neckL.x} ${A.neckL.y} L${A.shoulderL.x} ${A.shoulderL.y} C${A.shoulderL.x - 5} ${A.shoulderL.y + 3} ${A.shoulderL.x - 7} ${A.shoulderL.y + 10} ${A.shoulderL.x - 6} ${A.shoulderL.y + 21} L146 326 C152 374 154 422 ${A.hemLeftX} ${A.hemCornerY} C${A.hemLeftX} ${A.hemCornerY + 5} ${A.hemLeftX + 3} ${A.hemEdgeY - 1} ${A.hemLeftX + 9} ${A.hemEdgeY} Q214 ${A.hemEdgeY + 7} ${A.hemRightX - 11} ${A.hemEdgeY} C${A.hemRightX - 5} ${A.hemEdgeY - 1} ${A.hemRightX} ${A.hemCornerY + 5} ${A.hemRightX} ${A.hemCornerY} C270 422 272 374 273 324 L${A.shoulderR.x + 6} ${A.shoulderR.y + 20} C${A.shoulderR.x + 7} ${A.shoulderR.y + 10} ${A.shoulderR.x + 5} ${A.shoulderR.y + 3} ${A.shoulderR.x} ${A.shoulderR.y} L${A.neckR.x} ${A.neckR.y} Z`;
  const legNearPath = `M${W.leftX - 1} ${W.topY} L214 ${W.topY} L212 544 L203 664 L194 812 C193 817 189 820 183 820 L170 820 C164 820 160 816 160 811 L156 660 L150 532 Z`;
  const legFarPath = `M210 ${W.topY} L${W.rightX} ${W.topY} L268 534 L263 660 L256 811 C256 816 252 820 246 820 L234 820 C228 820 224 817 224 812 L219 664 L212 544 Z`;
  // Sturdy wrists: near 19.0 px (106.5..125.5 at y=504, scaleX=0.97), far 15.6 px (283.2..298.8 at y=504, scaleX=0.80)
  const armNearPath =
    "M128 278 C117 310 112 350 110 392 C108 424 106 462 106.5 505.5 L125.5 505.5 C129 464 136 424 142 394 C148 356 152 312 154 278 Z";
  const armFarPath =
    "M280 278 C290 308 296 350 298 394 C300 426 299.5 464 298.8 505.5 L283.2 505.5 C279.5 464 273 424 268 396 C264 358 261 312 260 278 Z";

  const hgN = handGradX(106, 152, 116, 0.97, false);
  const hgF = handGradX(260, 300, 291, 0.8, true);

  const nearBrow =
    expression === "focused"
      ? "M212.0 131.6 Q200.5 127.0 188.0 128.4 C192.4 127.6 196.4 127.8 201.4 129.0 C206.0 130.0 209.4 130.8 212.0 131.6 Z"
      : expression === "surprised"
        ? "M212.0 123.0 C210.4 117.4 204.2 114.4 196.8 115.6 C191.6 116.4 188.2 119.2 187.0 122.2 C191.4 120.2 195.8 119.0 200.4 119.2 C205.2 119.4 208.8 121.4 212.0 123.0 Z"
        : expression === "happy"
          ? "M212.0 127.6 C210.4 122.6 204.2 119.8 196.8 121.0 C191.6 121.8 188.2 124.4 187.0 127.2 C191.4 125.2 195.8 124.2 200.4 124.4 C205.2 124.6 208.8 126.4 212.0 127.6 Z"
          : "M212.0 129.6 C210.4 124.6 204.2 122.0 196.8 123.2 C191.6 124.0 188.2 126.6 187.0 129.6 C191.4 127.6 195.8 126.4 200.4 126.6 C205.2 126.8 208.8 128.4 212.0 129.6 Z";
  const farBrow =
    expression === "focused"
      ? "M223.8 131.6 Q232.6 127.2 241.8 128.4 C237.8 127.6 234.4 127.8 230.2 129.2 Z"
      : expression === "surprised"
        ? "M223.8 123.0 C225.2 117.8 230.2 115.2 236.2 116.2 C239.8 116.8 242.4 119.2 243.4 121.8 C239.8 120.2 236.4 119.2 232.8 119.4 C229.0 119.6 226.4 121.4 223.8 123.0 Z"
        : expression === "happy"
          ? "M223.8 127.6 C225.2 122.8 230.2 120.4 236.2 121.4 C239.8 122.0 242.4 124.2 243.4 126.6 C239.8 125.0 236.4 124.2 232.8 124.4 C229.0 124.6 226.4 126.4 223.8 127.6 Z"
          : "M223.8 129.6 C225.2 124.8 230.2 122.4 236.2 123.4 C239.8 124.0 242.4 126.2 243.4 128.8 C239.8 127.0 236.4 126.2 232.8 126.4 C229.0 126.6 226.4 128.4 223.8 129.6 Z";

  return (
    <>
      <defs>
        <KarthikTextureDefs prefix={pfx} flat={flat} />
        {!flat && (
          <>
            <linearGradient id={`${pfx}ArmNUni`} x1="106" y1="0" x2="152" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinHighlight} stopOpacity="0.44" />
              <stop offset="30%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="72%" stopColor={C.skinShadow} stopOpacity="0.38" />
              <stop offset="100%" stopColor={C.skinShadowDeep} stopOpacity="0.56" />
            </linearGradient>
            <linearGradient id={`${pfx}HandNGrad`} x1={hgN.x1} y1="0" x2={hgN.x2} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinHighlight} stopOpacity="0.44" />
              <stop offset="30%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="72%" stopColor={C.skinShadow} stopOpacity="0.38" />
              <stop offset="100%" stopColor={C.skinShadowDeep} stopOpacity="0.56" />
            </linearGradient>
            <linearGradient id={`${pfx}ArmFUni`} x1="260" y1="0" x2="300" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.32" />
              <stop offset="48%" stopColor={C.skinShadow} stopOpacity="0" />
              <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0.12" />
            </linearGradient>
            <linearGradient id={`${pfx}HandFGrad`} x1={hgF.x1} y1="0" x2={hgF.x2} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.32" />
              <stop offset="48%" stopColor={C.skinShadow} stopOpacity="0" />
              <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0.12" />
            </linearGradient>
          </>
        )}
        <clipPath id="ktqFaceClip">
          <path d={facePath} />
        </clipPath>
        <clipPath id="ktqNeckClip">
          <path d={neckPath} />
        </clipPath>
        <clipPath id="ktqTorsoClip">
          <path d={torsoPath} />
        </clipPath>
        <clipPath id="ktqCollarLClip">
          <path d={collarLPath} />
        </clipPath>
        <clipPath id="ktqCollarRClip">
          <path d={collarRPath} />
        </clipPath>
        <clipPath id="ktqSleeveNearClip">
          <path d={sleeveNearPath} />
        </clipPath>
        <clipPath id="ktqCuffNearClip">
          <path d={cuffNearPath} />
        </clipPath>
        <clipPath id="ktqSleeveFarClip">
          <path d={sleeveFarPath} />
        </clipPath>
        <clipPath id="ktqArmNearClip">
          <path d={armNearPath} />
        </clipPath>
        <clipPath id="ktqArmFarClip">
          <path d={armFarPath} />
        </clipPath>
        <clipPath id="ktqLegNearClip">
          <path d={legNearPath} />
        </clipPath>
        <clipPath id="ktqLegFarClip">
          <path d={legFarPath} />
        </clipPath>
        <clipPath id="ktqNearEyeClip">
          <path d="M189.6 140.4 C193.0 134.4 207.0 134.4 210.4 140.4 C209.6 147.2 204.6 149.4 200.0 149.4 C195.4 149.4 190.4 147.2 189.6 140.4 Z" />
        </clipPath>
        <clipPath id="ktqFarEyeClip">
          <path d="M225.0 140.4 C227.6 134.8 238.4 134.8 241.0 140.4 C240.2 146.8 236.4 149.0 233.0 149.0 C229.6 149.0 225.8 146.8 225.0 140.4 Z" />
        </clipPath>
      </defs>

      {showShadow && (
        <ellipse
          cx="222"
          cy="858"
          rx={flat ? 88 : 98}
          ry={flat ? 12 : 13}
          fill={flat ? "#1E293B" : `url(#${pfx}FloorAO)`}
          opacity={flat ? 0.16 : 1}
        />
      )}

      {/* FAR LEG */}
      <g id="tq-leg-far">
        {showShadow && !flat && <ellipse cx="256" cy="856" rx="34" ry="5.5" fill={`url(#${pfx}Contact)`} />}
        <rect x="228" y="806" width="20" height="32" rx="7" fill={C.skinShadow} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && (
          <>
            <rect x="228" y="806" width="20" height="18" fill={`url(#${pfx}SleeveSh)`} />
            <rect x="228" y="806" width="20" height="32" rx="7" fill={`url(#${pfx}SkinGrain)`} />
          </>
        )}
        <g clipPath="url(#ktqLegFarClip)">
          <rect x="206" y="462" width="66" height="362" fill={C.pantsShadow} />
          {!flat && (
            <>
              <rect x="206" y="462" width="66" height="362" fill={`url(#${pfx}LegRWrap)`} opacity="0.55" />
              <path d="M206 476 Q238 492 272 478 L272 518 Q238 528 206 514 Z" fill={`url(#${pfx}HemCast)`} />
              <rect x="206" y="462" width="66" height="362" fill={`url(#${pfx}TwillWeave)`} />
            </>
          )}
          <path d="M225 655 Q239 662 253 655" fill="none" stroke={C.pantsInk} strokeWidth="2.1" strokeLinecap="round" opacity={flat ? 0.7 : 0.9} />
        </g>
        {!flat && <path d={legFarPath} fill="none" stroke={C.pantsInk} strokeWidth="1.3" />}
        <rect x="221" y="804" width="38" height="19" rx="5" fill="#131D2E" stroke={ink(C.pantsInk)} strokeWidth={sw(1.25)} />
        {!flat && <rect x="221" y="804" width="38" height="19" rx="5" fill={`url(#${pfx}TwillWeave)`} opacity="0.65" />}
        <path d="M222 806 Q240 812 258 806" fill="none" stroke="#2D4366" strokeWidth="2.4" opacity="0.6" />
        <path
          d="M225 823 C221 827 220 835 220 845 L220 848 C220 852 223 854 227 854 L288 854 C294 854 297 850 295 844 C292 835 282 830 266 828 L249 821 C242 825 232 825 225 823 Z"
          fill={C.shoeShade}
          stroke={ink(C.shoeInk)}
          strokeWidth={sw(1.2)}
        />
        {!flat && (
          <path
            d="M225 823 C221 827 220 835 220 845 L220 848 C220 852 223 854 227 854 L288 854 C294 854 297 850 295 844 C292 835 282 830 266 828 L249 821 C242 825 232 825 225 823 Z"
            fill={`url(#${pfx}ShoeUpperR)`}
            opacity="0.45"
          />
        )}
        <path d="M225 823 C221 827 220 835 220 844 L234 844 L235 824 Z" fill="#182438" />
        <path d="M260 829 L253 827 L246 845 L254 845 Z" fill="#182438" />
        <path d="M249 826 L242 824 L235 845 L243 845 Z" fill="#C99224" />
        <path
          d="M220 845 L295 845 L295 849 C295 853 292 855 288 855 L226 855 C222 855 219 852 220 847 Z"
          fill={C.shoeSoleShade}
          stroke={ink(C.pantsInk)}
          strokeWidth={sw(1.2)}
        />
        <line x1="222" y1="849.5" x2="293" y2="849.5" stroke="#64748B" strokeWidth="1.1" opacity="0.65" />
      </g>

      {/* NEAR LEG */}
      <g id="tq-leg-near">
        {showShadow && !flat && <ellipse cx="199" cy="856" rx="40" ry="6" fill={`url(#${pfx}Contact)`} />}
        <rect x="168" y="806" width="21" height="32" rx="7" fill={C.skinBase} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && (
          <>
            <rect x="168" y="806" width="21" height="32" rx="7" fill={`url(#${pfx}ArmL)`} />
            <rect x="168" y="806" width="21" height="18" fill={`url(#${pfx}SleeveSh)`} />
            <rect x="168" y="806" width="21" height="32" rx="7" fill={`url(#${pfx}SkinGrain)`} />
          </>
        )}
        <g clipPath="url(#ktqLegNearClip)">
          <rect x="146" y="462" width="72" height="362" fill={C.pantsBase} />
          {!flat && (
            <>
              <rect x="146" y="462" width="72" height="362" fill={`url(#${pfx}LegLWrap)`} />
              <ellipse cx="172" cy="575" rx="14" ry="52" fill={`url(#${pfx}KneeFade)`} />
              <ellipse cx="175" cy="656" rx="11" ry="20" fill={`url(#${pfx}KneeFade)`} opacity="0.82" />
              <path d="M148 476 Q182 492 216 478 L216 518 Q182 528 148 514 Z" fill={`url(#${pfx}HemCast)`} />
              <rect x="146" y="462" width="72" height="362" fill={`url(#${pfx}TwillWeave)`} />
            </>
          )}
          <path d="M165 656 Q179 663 193 655" fill="none" stroke={C.pantsInk} strokeWidth="2.2" strokeLinecap="round" opacity={flat ? 0.65 : 0.92} />
          <path d="M164 664 Q179 670 193 663" fill="none" stroke={C.pantsInk} strokeWidth="1.4" strokeLinecap="round" opacity={flat ? 0.48 : 0.62} />
          <path d="M156 510 Q171 520 182 530 M155 526 Q168 534 176 542" fill="none" stroke={C.pantsShadow} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.52 : 0.85} />
          <path d="M154 484 L158 658 L161 803" fill="none" stroke="#4D6E9E" strokeWidth="1.15" strokeDasharray="4 3.5" opacity={flat ? 0.48 : 0.62} />
          <path d="M162 796 Q177 801 192 796" fill="none" stroke={C.pantsInk} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.52 : 0.85} />
        </g>
        {!flat && <path d={legNearPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <rect x="157" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        {!flat && <rect x="157" y="804" width="40" height="19" rx="5" fill={`url(#${pfx}TwillWeave)`} opacity="0.7" />}
        <path d="M158 806 Q177 812 196 806" fill="none" stroke="#40608E" strokeWidth="2.2" opacity="0.86" />
        <path
          d="M162 823 C158 827 157 835 157 845 L157 848 C157 852 160 854 164 854 L236 854 C242 854 245 850 243 844 C240 835 230 830 212 828 L190 821 C182 825 170 825 162 823 Z"
          fill={C.shoeUpper}
        />
        {!flat && (
          <path
            d="M162 823 C158 827 157 835 157 845 L157 848 C157 852 160 854 164 854 L236 854 C242 854 245 850 243 844 C240 835 230 830 212 828 L190 821 C182 825 170 825 162 823 Z"
            fill={`url(#${pfx}ShoeUpperL)`}
          />
        )}
        <path d="M162 823 C158 827 157 835 157 844 L171 844 L172 824 Z" fill={C.shoeAccent} />
        <path d="M204 829 L196 827 L189 845 L198 845 Z" fill={C.shoeAccent} />
        <path d="M192 826 L185 824 L178 845 L186 845 Z" fill={C.shoeStripe} />
        {!flat && (
          <>
            <path d="M214 833.4 L207 835.4 M208 830.4 L202 832.4 M203 827.4 L196 829.4" stroke="#7A756B" strokeWidth="1.8" strokeLinecap="round" opacity="0.46" />
            <path
              d="M162 823 C158 827 157 835 157 845 L157 848 C157 852 160 854 164 854 L236 854 C242 854 245 850 243 844 C240 835 230 830 212 828 L190 821 C182 825 170 825 162 823 Z"
              fill="none"
              stroke={C.shoeInk}
              strokeWidth="1.2"
            />
          </>
        )}
        <path d="M214 832 L207 834 M208 829 L202 831 M203 826 L196 828" stroke={C.shoeAccent} strokeWidth="2" strokeLinecap="round" />
        <path d="M240 842 C231 834 218 831 206 831" fill="none" stroke="#9E998E" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M162 823 C158 817 163 815 166 821" fill="none" stroke={C.shoeStripe} strokeWidth="2.6" strokeLinecap="round" />
        <path
          d="M157 845 L243 845 L243 849 C243 853 240 855 236 855 L163 855 C159 855 156 852 157 847 Z"
          fill={C.shoeSole}
          stroke={ink(C.pantsInk)}
          strokeWidth={sw(1.2)}
        />
        {!flat && <path d="M214 845 L243 845 L243 849 C243 853 240 855 236 855 L214 855 Z" fill={C.shoeSoleShade} opacity="0.58" />}
        <line x1="159" y1="849.5" x2="241" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.72" />
      </g>

      {/* Pelvis bridge + soft hem fade + twill */}
      <path d={`M${W.leftX + 1} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L216 514 L212 498 L206 514 L${W.leftX} 514 Z`} fill={C.pantsBase} />
      {!flat && (
        <>
          <path d={`M216 ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L216 514 Z`} fill={C.pantsShadow} opacity="0.68" />
          <path d={`M${W.leftX} ${W.topY + 1} Q214 ${W.topY + 17} ${W.rightX + 2} ${W.topY + 1} L${W.rightX + 2} 514 L${W.leftX} 514 Z`} fill={`url(#${pfx}HemCast)`} />
          <path d={`M${W.leftX + 1} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L216 514 L212 498 L206 514 L${W.leftX} 514 Z`} fill={`url(#${pfx}TwillWeave)`} opacity="0.85" />
        </>
      )}

      {/* UPPER BODY */}
      <g transform={`translate(0, ${breathe})`}>
        {/* FAR ARM (closer natural hang, sturdy 15.6px wrist, unified gradient hand!) */}
        <g transform={`rotate(${leftArmDeg - 2} 266 258)`}>
          <g clipPath="url(#ktqArmFarClip)">
            <path d={armFarPath} fill={C.skinShadow} />
            {!flat && (
              <>
                <path d={armFarPath} fill={`url(#${pfx}ArmFUni)`} />
                <path d="M258 320 L298 320 L298 358 Q278 366 258 356 Z" fill={`url(#${pfx}SleeveSh)`} opacity="0.72" />
                <path d={armFarPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          {!flat && (
            <path d="M280 278 C290 308 296 350 298 394 C300 426 299.5 464 298.8 504" fill="none" stroke={C.skinInk} strokeWidth="1.25" />
          )}
          <KarthikRelaxedSideHand
            tx={291}
            ty={504}
            mirrorX
            scaleX={0.8}
            scaleY={0.94}
            shaded
            gradUrl={flat ? undefined : `url(#${pfx}HandFGrad)`}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            clipId={`${pfx}HandFClip`}
            flat={flat}
          />
          <g clipPath="url(#ktqSleeveFarClip)">
            <path d={sleeveFarPath} fill={C.shirtShadow} />
            {!flat && (
              <>
                <path d={sleeveFarPath} fill={`url(#${pfx}SleeveWrapR)`} opacity="0.55" />
                <rect x="252" y="242" width="52" height="98" fill={`url(#${pfx}CottonWeave)`} />
              </>
            )}
          </g>
          {!flat && <path d={sleeveFarPath} fill="none" stroke={C.shirtInk} strokeWidth="1.3" />}
        </g>

        {/* TORSO (single clean shoulder seam — duplicate inner armhole line REMOVED!) */}
        <g clipPath="url(#ktqTorsoClip)">
          <rect x="124" y="212" width="170" height="288" fill={C.shirtBase} />
          {!flat && (
            <>
              <rect x="124" y="212" width="170" height="288" fill={`url(#${pfx}ShirtWrap)`} />
              <rect x="124" y="212" width="170" height="288" fill={`url(#${pfx}ShirtBottomSh)`} />
              <ellipse cx="176" cy="252" rx="40" ry="28" fill={`url(#${pfx}ShoulderLit)`} />
              <ellipse cx="196" cy="306" rx="30" ry="36" fill={`url(#${pfx}ShoulderLit)`} opacity="0.45" />
              <path d="M170 232 L188 268 L218 286 L236 266 L248 232 L248 218 L170 218 Z" fill={C.shirtShadowDeep} opacity="0.34" />
            </>
          )}
          {!flat && <path d="M237 308 L260 308 L260 337 L248.5 343 L237 337 Z" fill={C.shirtShadowDeep} opacity="0.44" />}
          <rect x="247" y="288" width="4" height="19" rx="1.4" fill="#2A3548" stroke={ink("#0F172A")} strokeWidth={sw(0.8)} />
          <path d="M234 304 L257 304 L257 334 L245.5 340 L234 334 Z" fill={flat ? C.shirtShadow : C.shirtBase} opacity={flat ? 0.36 : 1} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          <path d="M234 304 L257 304 L257 313 L234 313 Z" fill={C.shirtShadow} opacity={flat ? 0.25 : 0.48} />
          <path d="M236 308 L255 308" stroke={C.shirtInk} strokeWidth="0.9" strokeDasharray="2 2" opacity="0.65" />
          <path d="M161 320 Q171 326 177 338 M162 332 Q169 337 174 345" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.6" strokeLinecap="round" opacity={flat ? 0.52 : 0.85} />
          <path d="M170 440 Q176 456 174 474 M254 440 Q250 456 252 474" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.55" strokeLinecap="round" opacity={flat ? 0.48 : 0.8} />
          <path d="M148 475 Q214 484 272 475" fill="none" stroke={C.shirtInk} strokeWidth="1.1" strokeDasharray="3.5 2.5" opacity="0.58" />
          <rect x="212" y="276" width="14" height="214" fill={C.shirtHighlight} opacity={flat ? 0.22 : 0.34} />
          <line x1="212" y1="276" x2="212" y2="490" stroke={C.shirtInk} strokeWidth="1.2" opacity="0.52" />
          <line x1="226" y1="276" x2="226" y2="490" stroke={C.shirtInk} strokeWidth="1.4" opacity={flat ? 0.52 : 0.82} />
          {!flat && <line x1="228" y1="276" x2="228" y2="490" stroke={C.shirtShadowDeep} strokeWidth="2.2" opacity="0.28" />}
          {[302, 344, 386, 428, 466].map((by) => (
            <g key={by}>
              {!flat && <circle cx="220" cy={by + 1} r="3.4" fill={C.shirtShadowDeep} opacity="0.38" />}
              <circle cx="219" cy={by} r="3.4" fill={C.shirtShadowDeep} stroke={ink(C.shirtInk)} strokeWidth={sw(0.8)} />
              <circle cx="218.2" cy={by - 0.8} r="0.95" fill="#FFF8DC" opacity="0.78" />
            </g>
          ))}
          {!flat && <rect x="124" y="212" width="170" height="288" fill={`url(#${pfx}CottonWeave)`} pointerEvents="none" />}
        </g>
        {!flat && <path d={torsoPath} fill="none" stroke={C.shirtInk} strokeWidth="1.4" />}

        {/* NEAR ARM (closer natural hang, sturdy 19px wrist, unified gradient hand!) */}
        <g transform={`rotate(${rightArmDeg + 2} 146 258)`}>
          <g clipPath="url(#ktqArmNearClip)">
            <path d={armNearPath} fill={C.skinBase} />
            {!flat && (
              <>
                <path d={armNearPath} fill={`url(#${pfx}ArmNUni)`} />
                <ellipse cx="122" cy="396" rx="10" ry="14" fill={`url(#${pfx}KnuckleWarm)`} />
                <path d="M112 320 L152 320 L150 362 Q132 369 112 358 Z" fill={`url(#${pfx}SleeveSh)`} />
                <path d={armNearPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          {!flat && (
            <>
              <path d="M128 278 C117 310 112 350 110 392 C108 424 106 462 106.5 504" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
              <path d="M154 278 C152 312 148 356 142 394 C136 424 129 464 125.5 504" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
            </>
          )}
          <path d="M118 398 Q128 403 136 397" fill="none" stroke={C.skinInk} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.55 : 0.65} />
          <KarthikRelaxedSideHand
            tx={116}
            ty={504}
            scaleX={0.97}
            scaleY={0.98}
            gradUrl={flat ? undefined : `url(#${pfx}HandNGrad)`}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            warmUrl={flat ? undefined : `url(#${pfx}KnuckleWarm)`}
            clipId={`${pfx}HandNClip`}
            flat={flat}
          />
          <g clipPath="url(#ktqSleeveNearClip)">
            <path d={sleeveNearPath} fill={C.shirtBase} />
            {!flat && (
              <>
                <path d={sleeveNearPath} fill={`url(#${pfx}SleeveWrapL)`} />
                <ellipse cx="136" cy="264" rx="22" ry="18" fill={`url(#${pfx}ShoulderLit)`} />
                <rect x="108" y="236" width="60" height="106" fill={`url(#${pfx}CottonWeave)`} />
              </>
            )}
          </g>
          {!flat && <path d={sleeveNearPath} fill="none" stroke={C.shirtInk} strokeWidth="1.35" />}
          <path d={cuffNearPath} fill={C.shirtShadow} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          {!flat && <rect x="106" y="315" width="48" height="28" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#ktqCuffNearClip)" />}
          <path d="M112 322 L149 331" stroke={C.shirtShadowDeep} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.7" />
        </g>

        {/* NECK & COLLAR */}
        <g>
          <path d="M180 218 Q210 207 238 218 L242 234 Q210 223 176 234 Z" fill={C.shirtShadowDeep} stroke={ink(C.shirtInk)} strokeWidth={sw(1.2)} />
          <g clipPath="url(#ktqNeckClip)">
            <path d={neckPath} fill={C.skinBase} />
            <path d="M214 184 L236 184 L236 282 L218 282 L214 234 Z" fill={C.skinShadow} opacity={flat ? 0.35 : 0.5} />
            {!flat ? (
              <>
                <path d="M186 184 L234 184 L234 218 Q210 232 186 218 Z" fill={`url(#${pfx}NeckShadow)`} />
                <path d={neckPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            ) : (
              <ellipse cx="209" cy="195" rx="18" ry="11" fill={C.skinShadow} opacity="0.34" />
            )}
          </g>
          <path d="M187 226 L218 282 L236 226" fill="none" stroke={flat ? C.shirtCollarIn : C.shirtInk} strokeWidth="2.0" strokeLinejoin="round" opacity={flat ? 0.58 : 0.9} />
          {!flat && (
            <>
              <path d="M184 218 L168 240 L187 268 L217 282 L195 238 Z" fill={C.shirtShadowDeep} opacity="0.58" />
              <path d="M236 218 L250 238 L236 266 L219 282 L230 238 Z" fill={C.shirtShadowDeep} opacity="0.65" />
            </>
          )}
          <path d={collarLPath} fill={flat ? C.shirtBase : C.shirtHighlight} stroke={ink(C.shirtInk)} strokeWidth={sw(1.35)} strokeLinejoin="round" />
          <path d={collarRPath} fill={C.shirtBase} stroke={ink(C.shirtInk)} strokeWidth={sw(1.35)} strokeLinejoin="round" />
          {!flat && (
            <>
              <rect x="166" y="214" width="54" height="66" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#ktqCollarLClip)" />
              <rect x="216" y="214" width="36" height="66" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#ktqCollarRClip)" />
            </>
          )}
          <path d="M184 222 L173 234 L187 256 L212 271 M235 222 L245 234 L235 256 L221 271" fill="none" stroke={C.shirtInk} strokeWidth="0.95" strokeDasharray="2.5 2.5" opacity="0.62" />
        </g>

        {/* HEAD v24 (leveled translate(0 13), compact ear, seamless sideburn, wavy hair, two-tone lips) */}
        <g transform={`translate(0 13) rotate(${headTilt} 208 192)`}>
          <path d="M169 128 C166 100 180 72 212 70 C240 70 252 96 250 126 L246 146 L174 146 Z" fill={C.hairBack} />
          <KarthikEar
            cx={173.0}
            cy={145.5}
            side="left"
            scaleX={0.78}
            scaleY={0.88}
            fill={C.skinBase}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            flat={flat}
          />
          <g clipPath="url(#ktqFaceClip)">
            <rect x="166" y="76" width="88" height="128" fill={C.skinBase} />
            {!flat && (
              <>
                <ellipse cx="194" cy="157" rx="15" ry="8.5" fill={`url(#${pfx}CheekBlush)`} />
                <ellipse cx="222" cy="159" rx="7" ry="4" fill={`url(#${pfx}CheekBlush)`} opacity="0.68" />
                <path d="M214 84 C234 94 245 118 243 150 C240 176 227 193 206 200 L254 200 L254 82 Z" fill={`url(#${pfx}JawGrad)`} />
                <path d="M178 164 Q192 170 206 184 Q192 186 180 174 Z" fill={`url(#${pfx}CheekHollow)`} />
                <path d="M174 102 L188 114 L182 142 L173 134 Z" fill={C.skinShadow} opacity="0.28" />
                <ellipse cx="194" cy="120" rx="19" ry="11.5" fill={`url(#${pfx}KeyGlow)`} />
                <ellipse cx="195" cy="151" rx="13" ry="7.5" fill={`url(#${pfx}KeyGlow)`} />
                <ellipse cx="218" cy="190" rx="8" ry="4" fill={`url(#${pfx}KeyGlow)`} opacity="0.44" />
                <path d="M222 130 Q227 146 229 160 L218 162 L216 138 Z" fill={C.skinShadow} opacity="0.34" />
                <path d="M168 119 C182 110 194 118 206 112 C218 104 232 108 246 118 L252 78 L168 78 Z" fill={`url(#${pfx}BangsGrad)`} />
                <path d="M210 180.5 Q219 185.8 228 178.8 Q220 184.0 210 180.5 Z" fill={C.skinShadowDeep} opacity="0.54" />
                <rect x="166" y="76" width="88" height="128" fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          {!flat && <path d={facePath} fill="none" stroke={C.skinInk} strokeWidth="1.3" />}

          <KarthikDetailedEye
            cx={200}
            cy={141.0}
            rx={10.4}
            ry={eyeRyBase}
            lookX={2.5}
            lookY={0.7}
            irisR={irisRBase}
            clipId="ktqNearEyeClip"
            tearSide="right"
            prefix={pfx}
            flat={flat}
            blink={blink}
          />
          <KarthikDetailedEye
            cx={233}
            cy={141.0}
            rx={8.0}
            ry={eyeRyBase * 0.97}
            lookX={1.8}
            lookY={0.7}
            irisR={irisRBase * 0.89}
            clipId="ktqFarEyeClip"
            tearSide="left"
            prefix={pfx}
            flat={flat}
            blink={blink}
          />
          {blink > 0.72 && (
            <>
              <path d="M190 142 Q200 147 210 142" fill="none" stroke={C.hairBase} strokeWidth="2.7" strokeLinecap="round" />
              <path d="M225 142 Q233 146 241 142" fill="none" stroke={C.hairBase} strokeWidth="2.5" strokeLinecap="round" />
            </>
          )}

          <KarthikSculptedBrow
            d={nearBrow}
            sheen={["M210.0 127.2 L204.4 124.8", "M204.6 125.2 L198.2 124.4", "M198.0 124.8 L192.2 126.0"]}
            flat={flat}
          />
          <KarthikSculptedBrow
            d={farBrow}
            sheen={["M225.8 127.2 L231.2 125.0", "M231.8 125.0 L237.6 125.0"]}
            flat={flat}
          />

          {!flat && (
            <>
              <path d="M217.5 144.0 L221.2 158.0" fill="none" stroke={C.skinHighlightPeak} strokeWidth="1.55" strokeLinecap="round" opacity="0.52" />
              <ellipse cx="221.4" cy="159.0" rx="1.9" ry="1.2" fill={C.skinHighlightPeak} opacity="0.5" />
            </>
          )}
          <path d="M219.2 143.6 L225.6 159.8 Q222.0 165.4 213.2 162.8" fill="none" stroke={flat ? C.skinShadow : C.skinInk} strokeWidth={flat ? 2.4 : 1.95} strokeLinecap="round" strokeLinejoin="round" opacity={flat ? 1 : 0.8} />
          {!flat && (
            <>
              <path d="M213.0 159.2 C211.2 160.6 211.6 163.0 213.8 163.6" fill="none" stroke={C.skinShadowDeep} strokeWidth="1.0" strokeLinecap="round" opacity="0.58" />
              <ellipse cx="216.2" cy="162.4" rx="1.3" ry="0.75" fill={C.skinShadowDeep} opacity="0.62" />
              <ellipse cx="222.2" cy="162.2" rx="1.4" ry="0.8" fill={C.skinShadowDeep} opacity="0.74" />
            </>
          )}

          {mouth === "talk" || mouth === "wide" ? (
            <g>
              <path d="M210 173 Q220 175 229 173 Q228 184 219 185 Q211 184 210 173 Z" fill="#5B2A22" />
              <path d="M212 174 Q220 176 227 174 L226 177 Q220 178 213 177 Z" fill="#FAF8F4" />
            </g>
          ) : (
            <g>
              {!flat && (
                <>
                  <path d="M207.8 173.8 Q215.8 170.8 220.4 172.4 Q224.2 171.2 229.4 172.2 Q219.8 177.2 207.8 173.8 Z" fill={C.lipTop} opacity="0.82" />
                  <path d="M209.6 174.8 Q219.6 180.4 228.4 174.2 Q220.4 184.0 209.6 174.8 Z" fill={C.lipBot} opacity="0.86" />
                  <path d="M215.4 179.0 Q220.4 180.0 224.4 177.8" fill="none" stroke={C.lipHi} strokeWidth="1.35" strokeLinecap="round" opacity="0.62" />
                </>
              )}
              <path d="M207.6 173.8 Q219.0 181.0 229.4 172.6" fill="none" stroke={flat ? C.skinInk : C.lipLine} strokeWidth="1.95" strokeLinecap="round" />
            </g>
          )}

          <path d="M170.5 138 C168.5 112 169.5 90 175.5 76 C177.5 64 187.5 57 198.5 58 C207.0 50 221.0 49 233.0 56 C242.5 55 251.5 64 252.5 77 C255.0 84 253.5 94 250.0 105 L248.0 124 C246.0 113 242.5 103 236.5 98 C231.0 94 224.0 95 218.0 99 L213.5 104 L208.0 98 C199.5 102 191.5 106 186.5 107 C182.0 108 179.5 116 179.5 128 L180.5 152 L175.0 152 L172.0 138 Z" fill={C.hairBase} stroke={ink(C.hairInk)} strokeWidth={sw(1.05)} strokeLinejoin="round" />
          <path d="M173.0 116 L181.5 116 C181.8 128 181.2 141 180.0 151 Q177.5 153 175.5 148 L173.2 132 Z" fill={C.hairBase} />
          <path d="M204 94 C199 104 191 112 183 115 C193 113 203 105 211 96 Z M219 94 C215 103 209 109 202 113 C211 111 220 104 226 96 Z M234 94 C238 100 241 106 244 111 C242 103 239 97 234 94 Z" fill={C.hairBase} />
          {!flat && (
            <>
              <path d="M189 68 Q186 78 185 88" fill="none" stroke="#8C6247" strokeWidth="1.0" strokeLinecap="round" opacity="0.45" />
              <path d="M185 78 C201 62 221 58 239 66 C224 67 205 74 189 86 Z" fill={C.hairMid} />
              <path d="M197 67 C211 58 228 58 241 67 C226 65 211 67 199 74 Z" fill={C.hairHighlight} opacity="0.76" />
              <path d="M216 81 C229 74 242 78 249 90 C239 83 227 81 216 87 Z" fill={C.hairMid} opacity="0.92" />
              <KarthikHairStrands strands={TQ_HAIR_STRANDS} flat={flat} />
            </>
          )}
        </g>
      </g>
    </>
  );
};

/** True Side Profile View facing viewer's RIGHT — v24 depth, leveled crown, sturdy wrist */
export const KarthikSide: React.FC<ViewProps> = ({
  flat,
  expression,
  mouth,
  blink,
  headTilt,
  breathe,
  rightArmDeg,
  showShadow,
}) => {
  const pfx = "kside";
  const { eyeRyBase, irisRBase } = getEyeDims(expression);
  const ink = (c: string) => inkOf(flat, c);
  const sw = (w = 1.3) => swOf(flat, w);

  const A = KARTHIK_ANCHORS.side;
  const W = getTuckedWaist(A);

  const sideLegPath = `M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} C254 522 251 584 243 656 C239 714 233 768 230 812 C229 817 225 820 219 820 L199 820 C193 820 190 816 190 811 C188 776 179 730 177 694 C176 676 180 662 180 650 C172 590 171 532 ${W.leftX} ${W.topY} Z`;
  const sideTorsoPath = `M${A.neckL.x} ${A.neckL.y} C170 232 162 254 164 282 C166 318 172 356 172 396 C172 426 ${A.hemLeftX} 452 ${A.hemLeftX} ${A.hemCornerY} C${A.hemLeftX} 477 179 483 187 ${A.hemEdgeY} L242 ${A.hemEdgeY} C250 483 ${A.hemRightX} 477 ${A.hemRightX} ${A.hemCornerY} C252 434 248 394 252 354 C258 308 258 256 ${A.neckR.x} ${A.neckR.y} Z`;
  const sideNeckPath = "M193 178 L225 192 L232 224 L184 226 C188 208 191 192 193 178 Z";
  const sideCollarPath = "M182 218 L230 220 L238 238 L225 256 L186 232 Z";
  const sideSleevePath = "M185 260 C186 239 197 229 211 232 C221 235 227 248 227 270 L227 326 L185 326 Z";
  const sideFacePath =
    "M186 88 C220 85 239 98 242 122 C243 132 242 138 245 144 C250 152 252 158 249 162 C247 165 242 165 241 168 C241 171 242 174 240 177 C240 180 239 183 237 185 C238 190 235 196 227 197 C217 196 207 190 198 182 C191 176 186 168 184 156 C181 140 178 116 186 88 Z";
  // Sturdy 18.8 px wrist (205.6..224.4 at y=504, scaleX=0.96)
  const sideArmPath =
    "M193 278 C189 318 188 360 192 398 C196 432 202.5 470 205.6 505.5 L224.4 505.5 C226 470 225 432 221 398 C220 358 221 314 218 278 Z";
  const hgS = handGradX(188, 226, 215, 0.96, false);

  return (
    <>
      <defs>
        <KarthikTextureDefs prefix={pfx} flat={flat} />
        {!flat && (
          <>
            <linearGradient id={`${pfx}ArmUni`} x1="188" y1="0" x2="226" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.46" />
              <stop offset="32%" stopColor={C.skinShadow} stopOpacity="0.16" />
              <stop offset="68%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0.34" />
            </linearGradient>
            <linearGradient id={`${pfx}HandGrad`} x1={hgS.x1} y1="0" x2={hgS.x2} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.46" />
              <stop offset="32%" stopColor={C.skinShadow} stopOpacity="0.16" />
              <stop offset="68%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0.34" />
            </linearGradient>
          </>
        )}
        <clipPath id="ksideFaceClip">
          <path d={sideFacePath} />
        </clipPath>
        <clipPath id="ksideNeckClip">
          <path d={sideNeckPath} />
        </clipPath>
        <clipPath id="ksideCollarClip">
          <path d={sideCollarPath} />
        </clipPath>
        <clipPath id="ksideSleeveClip">
          <path d={sideSleevePath} />
        </clipPath>
        <clipPath id="ksideArmClip">
          <path d={sideArmPath} />
        </clipPath>
        <clipPath id="ksideLegClip">
          <path d={sideLegPath} />
        </clipPath>
        <clipPath id="ksideEyeClip">
          <path d="M220.4 139.8 C223.2 134.0 235.2 134.0 237.8 139.8 C237.2 146.4 233.4 148.6 229.0 148.6 C224.6 148.6 221.0 146.4 220.4 139.8 Z" />
        </clipPath>
        <clipPath id="ksideTorsoClip">
          <path d={sideTorsoPath} />
        </clipPath>
      </defs>

      {showShadow && (
        <ellipse
          cx="224"
          cy="858"
          rx={flat ? 82 : 90}
          ry={flat ? 12 : 13}
          fill={flat ? "#1E293B" : `url(#${pfx}FloorAO)`}
          opacity={flat ? 0.16 : 1}
        />
      )}

      {/* PROFILE LEG & SNEAKER */}
      <g id="side-leg">
        {showShadow && !flat && <ellipse cx="230" cy="856" rx="44" ry="6" fill={`url(#${pfx}Contact)`} />}
        <rect x="200" y="806" width="22" height="32" rx="7" fill={C.skinBase} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && (
          <>
            <rect x="200" y="806" width="22" height="32" rx="7" fill={`url(#${pfx}ArmR)`} opacity="0.65" />
            <rect x="200" y="806" width="22" height="18" fill={`url(#${pfx}SleeveSh)`} />
            <rect x="200" y="806" width="22" height="32" rx="7" fill={`url(#${pfx}SkinGrain)`} />
          </>
        )}
        <g clipPath="url(#ksideLegClip)">
          <rect x="168" y="462" width="90" height="362" fill={C.pantsBase} />
          {!flat && (
            <>
              <rect x="168" y="462" width="90" height="362" fill={`url(#${pfx}LegRWrap)`} opacity="0.65" />
              <ellipse cx="222" cy="575" rx="14" ry="52" fill={`url(#${pfx}KneeFade)`} />
              <path d="M170 476 Q214 494 256 478 L256 520 Q214 532 170 516 Z" fill={`url(#${pfx}HemCast)`} />
              <rect x="168" y="462" width="90" height="362" fill={`url(#${pfx}TwillWeave)`} />
            </>
          )}
          <path d="M214 654 Q227 660 237 654" fill="none" stroke={C.pantsInk} strokeWidth="2.1" strokeLinecap="round" opacity={flat ? 0.65 : 0.9} />
          <path d="M181 644 Q195 650 205 643 M180 658 Q194 664 203 659" fill="none" stroke={C.pantsInk} strokeWidth="1.5" strokeLinecap="round" opacity={flat ? 0.55 : 0.78} />
          <path d="M216 496 Q226 516 236 524" fill="none" stroke="#4D6E9E" strokeWidth="1.5" strokeLinecap="round" opacity="0.62" />
          <path d="M210 492 L212 652 L210 803" fill="none" stroke="#4D6E9E" strokeWidth="1.1" strokeDasharray="4 3.5" opacity={flat ? 0.48 : 0.58} />
          <path d="M195 796 Q210 801 226 796" fill="none" stroke={C.pantsInk} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.54 : 0.88} />
        </g>
        {!flat && <path d={sideLegPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <rect x="188" y="804" width="44" height="19" rx="5" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        {!flat && <rect x="188" y="804" width="44" height="19" rx="5" fill={`url(#${pfx}TwillWeave)`} opacity="0.7" />}
        <path d="M189 806 Q210 812 231 806" fill="none" stroke="#40608E" strokeWidth="2.4" opacity="0.86" />
        <path
          d="M188 823 C184 827 183 835 183 845 L183 848 C183 852 186 854 190 854 L270 854 C276 854 279 850 277 844 C274 835 264 830 244 828 L220 821 C211 825 196 825 188 823 Z"
          fill={C.shoeUpper}
        />
        {!flat && (
          <path
            d="M188 823 C184 827 183 835 183 845 L183 848 C183 852 186 854 190 854 L270 854 C276 854 279 850 277 844 C274 835 264 830 244 828 L220 821 C211 825 196 825 188 823 Z"
            fill={`url(#${pfx}ShoeUpperL)`}
          />
        )}
        <path d="M188 823 C184 827 183 835 183 844 L199 844 L200 824 Z" fill={C.shoeAccent} />
        <path d="M233 829 L225 827 L218 845 L227 845 Z" fill={C.shoeAccent} />
        <path d="M221 826 L214 824 L207 845 L215 845 Z" fill={C.shoeStripe} />
        {!flat && (
          <>
            <path d="M243 833.4 L236 835.4 M237 830.4 L231 832.4 M232 827.4 L225 829.4" stroke="#7A756B" strokeWidth="1.8" strokeLinecap="round" opacity="0.46" />
            <path
              d="M188 823 C184 827 183 835 183 845 L183 848 C183 852 186 854 190 854 L270 854 C276 854 279 850 277 844 C274 835 264 830 244 828 L220 821 C211 825 196 825 188 823 Z"
              fill="none"
              stroke={C.shoeInk}
              strokeWidth="1.2"
            />
          </>
        )}
        <path d="M243 832 L236 834 M237 829 L231 831 M232 826 L225 828" stroke={C.shoeAccent} strokeWidth="2" strokeLinecap="round" />
        <path d="M274 842 C264 834 250 831 236 831" fill="none" stroke="#9E998E" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M191 823 C187 817 192 815 195 821" fill="none" stroke={C.shoeStripe} strokeWidth="2.6" strokeLinecap="round" />
        <path
          d="M183 845 L277 845 L277 849 C277 853 274 855 270 855 L189 855 C185 855 182 852 183 847 Z"
          fill={C.shoeSole}
          stroke={ink(C.pantsInk)}
          strokeWidth={sw(1.2)}
        />
        {!flat && <path d="M244 845 L277 845 L277 849 C277 853 274 855 270 855 L244 855 Z" fill={C.shoeSoleShade} opacity="0.58" />}
        <line x1="185" y1="849.5" x2="275" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.72" />
        <path d="M202 854 L204 851 M218 854 L220 851 M234 854 L236 851 M250 854 L252 851 M264 854 L266 851" stroke="#475569" strokeWidth="1.4" opacity="0.65" />
      </g>

      {/* UPPER BODY */}
      <g transform={`translate(0, ${breathe})`}>
        <g clipPath="url(#ksideTorsoClip)">
          <rect x="158" y="214" width="104" height="282" fill={C.shirtBase} />
          {!flat && (
            <>
              <rect x="158" y="214" width="104" height="282" fill={`url(#${pfx}ShirtWrap)`} opacity="0.88" />
              <rect x="158" y="214" width="104" height="282" fill={`url(#${pfx}ShirtBottomSh)`} />
              <ellipse cx="228" cy="264" rx="28" ry="26" fill={`url(#${pfx}ShoulderLit)`} opacity="0.65" />
            </>
          )}
          <path d="M206 328 L206 468" fill="none" stroke={C.shirtInk} strokeWidth="1.1" strokeDasharray="4 3.5" opacity="0.52" />
          <path d="M218 334 Q232 340 241 352 M180 434 Q188 450 186 468 M236 438 Q232 454 235 469" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.55" strokeLinecap="round" opacity={flat ? 0.5 : 0.8} />
          <path d="M174 475 Q214 483 254 475" fill="none" stroke={C.shirtInk} strokeWidth="1.1" strokeDasharray="3.5 2.5" opacity="0.55" />
          <path d="M198 484 L206 469 L214 484 Z" fill={C.pantsBase} opacity="0.92" />
          {!flat && <rect x="158" y="214" width="104" height="282" fill={`url(#${pfx}CottonWeave)`} pointerEvents="none" />}
        </g>
        {!flat && <path d={sideTorsoPath} fill="none" stroke={C.shirtInk} strokeWidth="1.4" />}

        {/* SLANTED PROFILE NECK + COLLAR */}
        <g>
          <g clipPath="url(#ksideNeckClip)">
            <path d={sideNeckPath} fill={C.skinBase} />
            {!flat ? (
              <>
                <path d="M188 182 L232 182 L232 216 Q210 226 188 214 Z" fill={`url(#${pfx}NeckShadow)`} />
                <path d={sideNeckPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            ) : (
              <path d="M192 184 C202 198 214 205 230 202 L228 184 Z" fill={C.skinShadow} opacity="0.34" />
            )}
          </g>
          <path d={sideNeckPath} fill="none" stroke={ink(C.skinInk)} strokeWidth={sw(1.25)} />
          <path d={sideCollarPath} fill={flat ? C.shirtBase : C.shirtHighlight} stroke={ink(C.shirtInk)} strokeWidth={sw(1.35)} strokeLinejoin="round" />
          {!flat && <rect x="180" y="216" width="60" height="42" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#ksideCollarClip)" />}
          <path d="M186 232 L225 256 L221 264 L180 236 Z" fill={C.shirtShadow} opacity="0.78" />
        </g>

        {/* NEAR ARM (sturdy 18.8px wrist + unified gradient hand!) */}
        <g transform={`rotate(${rightArmDeg} 206 258)`}>
          <g clipPath="url(#ksideArmClip)">
            <path d={sideArmPath} fill={C.skinBase} />
            {!flat && (
              <>
                <path d={sideArmPath} fill={`url(#${pfx}ArmUni)`} />
                <ellipse cx="206" cy="396" rx="10" ry="14" fill={`url(#${pfx}KnuckleWarm)`} />
                <path d="M188 320 L224 320 L224 360 Q206 368 188 358 Z" fill={`url(#${pfx}SleeveSh)`} />
                <path d={sideArmPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          {!flat && (
            <>
              <path d="M193 278 C189 318 188 360 192 398 C196 432 202.5 470 205.6 504" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
              <path d="M218 278 C221 314 220 358 221 398 C225 432 226 470 224.4 504" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
            </>
          )}
          <path d="M197 398 Q208 403 218 397" fill="none" stroke={C.skinInk} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.55 : 0.68} />
          <KarthikRelaxedSideHand
            tx={215}
            ty={504}
            scaleX={0.96}
            scaleY={0.98}
            gradUrl={flat ? undefined : `url(#${pfx}HandGrad)`}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            warmUrl={flat ? undefined : `url(#${pfx}KnuckleWarm)`}
            clipId={`${pfx}HandClip`}
            flat={flat}
          />
          <g clipPath="url(#ksideSleeveClip)">
            <path d={sideSleevePath} fill={C.shirtBase} />
            {!flat && (
              <>
                <path d={sideSleevePath} fill={`url(#${pfx}SleeveWrapR)`} opacity="0.72" />
                <ellipse cx="212" cy="256" rx="18" ry="18" fill={`url(#${pfx}ShoulderLit)`} />
                <rect x="184" y="228" width="46" height="100" fill={`url(#${pfx}CottonWeave)`} />
              </>
            )}
          </g>
          {!flat && <path d={sideSleevePath} fill="none" stroke={C.shirtInk} strokeWidth="1.35" />}
          <rect x="184" y="318" width="44" height="14" rx="4" fill={C.shirtShadow} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          <line x1="186" y1="324" x2="226" y2="324" stroke={C.shirtShadowDeep} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.7" />
        </g>

        {/* PROFILE HEAD v24 (leveled crown!) */}
        <g transform={`translate(0 13) rotate(${headTilt} 206 192)`}>
          <path d="M172 136 C169 98 182 68 210 66 C234 66 246 82 244 106 L196 170 C184 166 175 152 172 136 Z" fill={C.hairBack} />
          <g clipPath="url(#ksideFaceClip)">
            <path d={sideFacePath} fill={C.skinBase} />
            {!flat && (
              <>
                <ellipse cx="221" cy="158" rx="15" ry="9" fill={`url(#${pfx}CheekBlush)`} />
                <ellipse cx="242" cy="159" rx="7" ry="4" fill={`url(#${pfx}CheekBlush)`} opacity="0.6" />
                <path d="M180 154 C194 176 209 191 232 194 L227 197 C217 196 207 190 198 182 C191 176 186 168 184 156 Z" fill={C.skinShadow} opacity="0.54" />
                <path d="M198 164 Q212 169 224 182 Q209 185 198 175 Z" fill={`url(#${pfx}CheekHollow)`} />
                <path d="M188 118 C208 108 228 110 246 114 L246 82 L188 82 Z" fill={`url(#${pfx}BangsGrad)`} />
                <ellipse cx="220" cy="124" rx="16" ry="11" fill={`url(#${pfx}KeyGlow)`} opacity="0.78" />
                <ellipse cx="220" cy="149" rx="11" ry="7" fill={`url(#${pfx}KeyGlow)`} opacity="0.62" />
                <path d="M242.5 144 L248.4 156.5" fill="none" stroke={C.skinHighlightPeak} strokeWidth="1.35" strokeLinecap="round" opacity="0.52" />
                <path d="M238.5 178.5 Q234 183.4 231.0 181.2" fill="none" stroke={C.skinShadowDeep} strokeWidth="1.1" strokeLinecap="round" opacity="0.5" />
                <path d={sideFacePath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          <path d={sideFacePath} fill="none" stroke={ink(C.skinInk)} strokeWidth={sw(1.3)} />
          <path d="M237.5 162.8 L248.8 162.0 C244.0 166.0 239.0 166.8 235.6 164.6 Z" fill={C.skinShadow} opacity="0.62" />
          {!flat && (
            <>
              <path d="M238.0 158.2 C235.8 159.4 235.8 162.2 238.4 162.8" fill="none" stroke={C.skinInk} strokeWidth="1.2" strokeLinecap="round" opacity="0.72" />
              <ellipse cx="242.5" cy="162.2" rx="1.6" ry="0.75" fill={C.skinShadowDeep} opacity="0.74" />
            </>
          )}

          <KarthikDetailedEye
            cx={229}
            cy={140.4}
            rx={8.8}
            ry={eyeRyBase * 0.94}
            lookX={4.2}
            lookY={0.6}
            irisR={irisRBase * 0.92}
            clipId="ksideEyeClip"
            tearSide="none"
            prefix={pfx}
            flat={flat}
            blink={blink}
          />
          {blink > 0.72 && (
            <path d="M221 141 Q230 145 237 141" fill="none" stroke={C.hairBase} strokeWidth="2.6" strokeLinecap="round" />
          )}

          <KarthikSculptedBrow
            d={
              expression === "surprised"
                ? "M220.6 121.6 C222.8 116.4 229.8 114.4 237.0 116.2 C240.0 117.0 242.0 118.8 242.8 121.2 C239.2 119.8 235.8 119.0 232.0 119.4 C227.6 119.8 224.0 120.8 220.6 121.6 Z"
                : expression === "focused"
                  ? "M220.6 127.8 Q231.0 126.4 242.2 130.6 C238.2 128.8 234.4 128.2 229.6 128.8 Z"
                  : "M220.6 128.8 C222.8 123.8 229.8 122.0 237.0 123.6 C240.0 124.2 242.0 126.0 242.8 128.4 C239.2 127.0 235.8 126.2 232.0 126.6 C227.6 127.0 224.0 128.0 220.6 128.8 Z"
            }
            sheen={["M222.6 126.6 L228.4 124.8", "M228.8 124.8 L234.8 124.8", "M235.2 125.0 L240.4 126.4"]}
            flat={flat}
          />

          {mouth === "talk" || mouth === "wide" ? (
            <path d="M240 173 L232 174 Q233 183 239 183 Z" fill="#5B2A22" />
          ) : (
            <g>
              {!flat && (
                <>
                  <path d="M240.8 170.8 L232.6 173.6 Q236.5 174.6 241.0 174.2 Z" fill={C.lipTop} opacity="0.84" />
                  <path d="M241.0 174.4 L232.0 174.0 Q235.6 179.0 240.0 177.8 Z" fill={C.lipBot} opacity="0.88" />
                  <path d="M239.4 176.4 Q236.8 177.0 234.6 175.8" fill="none" stroke={C.lipHi} strokeWidth="1.15" strokeLinecap="round" opacity="0.58" />
                </>
              )}
              <path d="M240.4 174.2 Q234.4 176.2 229.2 173.0" fill="none" stroke={flat ? C.skinInk : C.lipLine} strokeWidth="1.95" strokeLinecap="round" />
            </g>
          )}

          {/* Hair crown leveled to y~50 (screen ~63) */}
          <path d="M170.5 136 C167.5 112 171.5 87 181.5 72 C185.0 62 194.5 55 205.5 56 C214.5 49 228.5 50 239.0 60 C246.5 64 251.5 73 251.0 84 C252.5 90 249.5 98 243.0 103 C239.0 95 232.0 93 224.0 96 C215.5 99 210.5 106 207.8 116 C205.8 123 203.2 128 198.5 130 L194.5 144 L189.5 162 L185.5 172 C179.0 166 173.0 152 170.5 136 Z" fill={C.hairBase} stroke={ink(C.hairInk)} strokeWidth={sw(1.05)} strokeLinejoin="round" />
          <path d="M228 95 C235 99 241 105 244 111 C243 102 238 96 228 95 Z" fill={C.hairBase} />
          <KarthikEar
            cx={187.5}
            cy={146.5}
            side="left"
            scaleX={0.84}
            scaleY={0.88}
            fill={C.skinBase}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            flat={flat}
          />
          <path d="M195.8 118 C199.5 112 206.5 109 209.6 111 C207.8 122 205.4 137 203.2 150 Q200.0 153 197.2 148 C196.2 138 195.8 128 195.8 118 Z" fill={C.hairBase} />
          {!flat && (
            <>
              <path d="M181 82 C196 66 218 62 237 71 C222 71 204 77 188 89 Z" fill={C.hairMid} />
              <path d="M195 72 C208 63 223 63 235 70 C222 69 208 72 197 79 Z" fill={C.hairHighlight} opacity="0.76" />
              <path d="M214 85 C228 77 240 80 248 90 C238 84 226 83 214 89 Z" fill={C.hairMid} opacity="0.9" />
              <KarthikHairStrands strands={SIDE_HAIR_STRANDS} flat={flat} />
            </>
          )}
        </g>
      </g>
    </>
  );
};

/** Exact Back View (180°) — v24 depth, wavy rear hair clumps, nape room, leveled crown & sturdy wrists */
export const KarthikBack: React.FC<ViewProps> = ({
  flat,
  headTilt,
  breathe,
  leftArmDeg,
  rightArmDeg,
  showShadow,
}) => {
  const pfx = "kback";
  const ink = (c: string) => inkOf(flat, c);
  const sw = (w = 1.3) => swOf(flat, w);

  const A = KARTHIK_ANCHORS.back;
  const W = getTuckedWaist(A);
  const shL = pinOffset(A.shoulderL, 2, 1);
  const shR = pinOffset(A.shoulderR, -2, 1);

  const torsoPath = `M${A.neckL.x} ${A.neckL.y} L${A.shoulderL.x} ${A.shoulderL.y} C${A.shoulderL.x - 5} ${A.shoulderL.y + 3} ${A.shoulderL.x - 6} ${A.shoulderL.y + 10} ${A.shoulderL.x - 4} ${A.shoulderL.y + 22} L146 326 C148 374 150 420 ${A.hemLeftX} ${A.hemCornerY} C${A.hemLeftX} ${A.hemCornerY + 6} ${A.hemLeftX + 3} ${A.hemEdgeY - 1} ${A.hemLeftX + 9} ${A.hemEdgeY} Q210 ${A.hemEdgeY + 7} ${A.hemRightX - 9} ${A.hemEdgeY} C${A.hemRightX - 3} ${A.hemEdgeY - 1} ${A.hemRightX} ${A.hemCornerY + 6} ${A.hemRightX} ${A.hemCornerY} C270 420 272 374 274 326 L${A.shoulderR.x + 4} ${A.shoulderR.y + 22} C${A.shoulderR.x + 6} ${A.shoulderR.y + 10} ${A.shoulderR.x + 5} ${A.shoulderR.y + 3} ${A.shoulderR.x} ${A.shoulderR.y} L${A.neckR.x} ${A.neckR.y} Z`;
  const backNeckPath = "M189 174 L231 174 L235 224 L185 224 Z";
  const backCollarPath = "M178 214 Q210 208 242 214 L245 234 Q210 242 175 234 Z";
  const backSleeveLPath = `M${shL.x} ${shL.y} C${shL.x - 14} ${shL.y + 4} ${shL.x - 25} ${shL.y + 16} ${shL.x - 31} ${shL.y + 35} L104 318 C103 323 106 327 112 329 L142 337 C146 338 150 335 151 330 L156 264 Z`;
  const backSleeveRPath = `M${shR.x} ${shR.y} C${shR.x + 14} ${shR.y + 4} ${shR.x + 25} ${shR.y + 16} ${shR.x + 31} ${shR.y + 35} L316 318 C317 323 314 327 308 329 L278 337 C274 338 270 335 269 330 L264 264 Z`;
  const legLPath = `M${W.leftX} ${W.topY} L207 ${W.topY} L204 544 L192 664 L184 812 C183 817 179 820 173 820 L161 820 C155 820 151 816 151 811 L147 660 L144 532 Z`;
  const legRPath = `M213 ${W.topY} L${W.rightX} ${W.topY} L276 532 L273 660 L269 811 C269 816 265 820 259 820 L247 820 C241 820 237 817 236 812 L228 664 L216 544 Z`;
  // Sturdy symmetrical 19.6 px wrists (125.2..144.8? no, back arm rests around x=122..142 on left and 278..298 on right, matching closer 3° hang!)
  const armLPath =
    "M124 276 C113 310 112 346 116 378 C117 390 116 398 117 408 C116 428 118.5 454 122 478 L125.2 505.5 L144.8 505.5 L147.5 478 C150.5 452 151 426 149 406 C150 398 150 390 149 380 C152 344 150 308 147 276 Z";
  const armRPath =
    "M296 276 C307 310 308 346 304 378 C303 390 304 398 303 408 C304 428 301.5 454 298 478 L294.8 505.5 L275.2 505.5 L272.5 478 C269.5 452 269 426 271 406 C270 398 270 390 271 380 C268 344 270 308 273 276 Z";
  const hgL = handGradX(112, 152, 135, 1, false);
  const hgR = handGradX(268, 308, 285, 1, true);

  return (
    <>
      <defs>
        <KarthikTextureDefs prefix={pfx} flat={flat} />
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
            <linearGradient id={`${pfx}HandGradL`} x1={hgL.x1} y1="0" x2={hgL.x2} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinHighlight} stopOpacity="0.44" />
              <stop offset="30%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="72%" stopColor={C.skinShadow} stopOpacity="0.38" />
              <stop offset="100%" stopColor={C.skinShadowDeep} stopOpacity="0.56" />
            </linearGradient>
            <linearGradient id={`${pfx}HandGradR`} x1={hgR.x1} y1="0" x2={hgR.x2} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinShadow} stopOpacity="0.16" />
              <stop offset="34%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="68%" stopColor={C.skinShadow} stopOpacity="0.46" />
              <stop offset="94%" stopColor={C.skinShadowDeep} stopOpacity="0.58" />
              <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0.14" />
            </linearGradient>
          </>
        )}
        <clipPath id="kbackTorsoClip">
          <path d={torsoPath} />
        </clipPath>
        <clipPath id="kbackNeckClip">
          <path d={backNeckPath} />
        </clipPath>
        <clipPath id="kbackCollarClip">
          <path d={backCollarPath} />
        </clipPath>
        <clipPath id="kbackSleeveLClip">
          <path d={backSleeveLPath} />
        </clipPath>
        <clipPath id="kbackSleeveRClip">
          <path d={backSleeveRPath} />
        </clipPath>
        <clipPath id="kbackArmLClip">
          <path d={armLPath} />
        </clipPath>
        <clipPath id="kbackArmRClip">
          <path d={armRPath} />
        </clipPath>
        <clipPath id="kbackLegLClip">
          <path d={legLPath} />
        </clipPath>
        <clipPath id="kbackLegRClip">
          <path d={legRPath} />
        </clipPath>
      </defs>

      {showShadow && (
        <ellipse
          cx="210"
          cy="858"
          rx={flat ? 94 : 102}
          ry={flat ? 12 : 13}
          fill={flat ? "#1E293B" : `url(#${pfx}FloorAO)`}
          opacity={flat ? 0.16 : 1}
        />
      )}

      {/* REAR LEGS & HEELS */}
      <g id="back-leg-left">
        {showShadow && !flat && <ellipse cx="169" cy="856" rx="28" ry="5.5" fill={`url(#${pfx}Contact)`} />}
        <rect x="159" y="806" width="21" height="32" rx="7" fill={flat ? C.skinBase : C.skinShadow} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && (
          <>
            <rect x="159" y="806" width="21" height="18" fill={`url(#${pfx}SleeveSh)`} />
            <rect x="159" y="806" width="21" height="32" rx="7" fill={`url(#${pfx}SkinGrain)`} />
          </>
        )}
        <g clipPath="url(#kbackLegLClip)">
          <rect x="140" y="462" width="72" height="362" fill={C.pantsBase} />
          {!flat && (
            <>
              <rect x="140" y="462" width="72" height="362" fill={`url(#${pfx}LegLWrap)`} />
              <path d="M142 476 Q176 490 208 478 L208 518 Q176 528 142 514 Z" fill={`url(#${pfx}HemCast)`} />
              <rect x="140" y="462" width="72" height="362" fill={`url(#${pfx}TwillWeave)`} />
            </>
          )}
          <path d="M156 652 Q170 658 184 652 M154 796 Q168 801 182 796" fill="none" stroke={C.pantsInk} strokeWidth="1.75" strokeLinecap="round" opacity={flat ? 0.55 : 0.9} />
          <path d="M148 488 L149 660 L150 803" fill="none" stroke="#4D6E9E" strokeWidth="1.15" strokeDasharray="4 3.5" opacity={flat ? 0.48 : 0.6} />
        </g>
        {!flat && <path d={legLPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <rect x="148" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        {!flat && <rect x="148" y="804" width="40" height="19" rx="5" fill={`url(#${pfx}TwillWeave)`} opacity="0.7" />}
        <path d="M149 806 Q168 812 187 806" fill="none" stroke="#40608E" strokeWidth="2.4" opacity="0.86" />
        <path d="M149 825 C149 822 153 820 169 820 C185 820 189 822 189 825 L191 846 L147 846 Z" fill={C.shoeUpper} />
        {!flat && <path d="M149 825 C149 822 153 820 169 820 C185 820 189 822 189 825 L191 846 L147 846 Z" fill={`url(#${pfx}ShoeUpperL)`} />}
        <path d="M149 825 C149 822 153 820 169 820 C185 820 189 822 189 825 L191 846 L147 846 Z" fill="none" stroke={ink(C.shoeInk)} strokeWidth={sw(1.2)} />
        <path d="M153 821 L185 821 L184 838 C176 841 162 841 154 838 Z" fill={C.shoeAccent} />
        <rect x="146" y="845" width="46" height="10" rx="4" fill={C.shoeSole} stroke={ink(C.pantsInk)} strokeWidth={sw(1.2)} />
      </g>

      <g id="back-leg-right">
        {showShadow && !flat && <ellipse cx="251" cy="856" rx="28" ry="5.5" fill={`url(#${pfx}Contact)`} />}
        <rect x="240" y="806" width="21" height="32" rx="7" fill={flat ? C.skinBase : C.skinShadow} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && (
          <>
            <rect x="240" y="806" width="21" height="18" fill={`url(#${pfx}SleeveSh)`} />
            <rect x="240" y="806" width="21" height="32" rx="7" fill={`url(#${pfx}SkinGrain)`} />
          </>
        )}
        <g clipPath="url(#kbackLegRClip)">
          <rect x="208" y="462" width="72" height="362" fill={C.pantsBase} />
          {!flat && (
            <>
              <rect x="208" y="462" width="72" height="362" fill={`url(#${pfx}LegRWrap)`} />
              <path d="M212 478 Q244 490 278 476 L278 514 Q244 528 212 518 Z" fill={`url(#${pfx}HemCast)`} />
              <rect x="208" y="462" width="72" height="362" fill={`url(#${pfx}TwillWeave)`} />
            </>
          )}
          <path d="M236 652 Q250 658 264 652 M238 796 Q252 801 266 796" fill="none" stroke={C.pantsInk} strokeWidth="1.75" strokeLinecap="round" opacity={flat ? 0.55 : 0.9} />
          <path d="M272 488 L271 660 L270 803" fill="none" stroke="#456490" strokeWidth="1.15" strokeDasharray="4 3.5" opacity={flat ? 0.48 : 0.56} />
        </g>
        {!flat && <path d={legRPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <rect x="232" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        {!flat && <rect x="232" y="804" width="40" height="19" rx="5" fill={`url(#${pfx}TwillWeave)`} opacity="0.7" />}
        <path d="M233 806 Q252 812 271 806" fill="none" stroke="#38547D" strokeWidth="2.4" opacity="0.82" />
        <path d="M231 825 C231 822 235 820 251 820 C267 820 271 822 271 825 L273 846 L229 846 Z" fill={C.shoeUpper} />
        {!flat && <path d="M231 825 C231 822 235 820 251 820 C267 820 271 822 271 825 L273 846 L229 846 Z" fill={`url(#${pfx}ShoeUpperR)`} />}
        <path d="M231 825 C231 822 235 820 251 820 C267 820 271 822 271 825 L273 846 L229 846 Z" fill="none" stroke={ink(C.shoeInk)} strokeWidth={sw(1.2)} />
        <path d="M235 821 L267 821 L266 838 C258 841 244 841 236 838 Z" fill={C.shoeAccent} />
        <rect x="228" y="845" width="46" height="10" rx="4" fill={C.shoeSole} stroke={ink(C.pantsInk)} strokeWidth={sw(1.2)} />
        {!flat && <path d="M251 845 L274 845 L274 855 L251 855 Z" fill={C.shoeSoleShade} opacity="0.62" />}
        <rect x="166.5" y="818" width="5" height="12" rx="2.2" fill={C.shoeStripe} stroke={ink(C.shirtInk)} strokeWidth={sw(0.85)} />
        <rect x="248.5" y="818" width="5" height="12" rx="2.2" fill={C.shoeStripe} stroke={ink(C.shirtInk)} strokeWidth={sw(0.85)} />
        <line x1="147" y1="849.5" x2="191" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.65" />
        <line x1="229" y1="849.5" x2="273" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.65" />
      </g>

      {/* Rear pelvis + clean back pockets + twill */}
      <path d={`M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 520 L214 520 L210 502 L206 520 L${W.leftX} 520 Z`} fill={C.pantsBase} />
      {!flat && (
        <>
          <path d={`M214 ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 520 L214 520 Z`} fill={C.pantsShadow} opacity="0.56" />
          <path d={`M${W.leftX - 1} ${W.topY + 1} Q210 ${W.topY + 17} ${W.rightX + 1} ${W.topY + 1} L${W.rightX + 1} 520 L${W.leftX - 1} 520 Z`} fill={`url(#${pfx}HemCast)`} />
          <path d={`M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 520 L214 520 L210 502 L206 520 L${W.leftX} 520 Z`} fill={`url(#${pfx}TwillWeave)`} opacity="0.85" />
        </>
      )}
      <line x1="210" y1="482" x2="210" y2="508" stroke={C.pantsInk} strokeWidth="2.2" opacity="0.72" />
      <path d="M158 488 L196 488 L196 510 L177 517 L158 510 Z" fill={C.pantsShadow} stroke={ink(C.pantsInk)} strokeWidth={sw(1.2)} opacity={flat ? 0.34 : 0.85} />
      <path d="M224 488 L262 488 L262 510 L243 517 L224 510 Z" fill={C.pantsShadow} stroke={ink(C.pantsInk)} strokeWidth={sw(1.2)} opacity={flat ? 0.34 : 0.92} />
      <path d="M160 492 L194 492 M226 492 L260 492" fill="none" stroke="#4A6B9C" strokeWidth="1.2" opacity="0.7" />
      <circle cx="161" cy="491" r="1.3" fill="#CBD5E1" opacity="0.78" />
      <circle cx="193" cy="491" r="1.3" fill="#CBD5E1" opacity="0.78" />
      <circle cx="227" cy="491" r="1.3" fill="#CBD5E1" opacity="0.78" />
      <circle cx="259" cy="491" r="1.3" fill="#CBD5E1" opacity="0.78" />

      {/* UPPER BODY */}
      <g transform={`translate(0, ${breathe})`}>
        {/* Left rear arm (closer 3° hang + sturdy 19.6px wrist + unified gradient hand) */}
        <g transform={`rotate(${rightArmDeg + 3} 136 254)`}>
          <g clipPath="url(#kbackArmLClip)">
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
              <path d="M124 276 C113 310 112 346 116 378 C117 390 116 398 117 408 C116 428 118.5 454 122 478 L125.2 504" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
              <path d="M147 276 C150 308 152 344 149 380 C150 390 150 398 149 406 C150.5 426 150.5 452 147.5 478 L144.8 504" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
            </>
          )}
          <KarthikRelaxedSideHand
            tx={135}
            ty={504}
            gradUrl={flat ? undefined : `url(#${pfx}HandGradL)`}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            warmUrl={flat ? undefined : `url(#${pfx}KnuckleWarm)`}
            clipId={`${pfx}HandLClip`}
            flat={flat}
          />
          <g clipPath="url(#kbackSleeveLClip)">
            <path d={backSleeveLPath} fill={C.shirtBase} />
            {!flat && (
              <>
                <path d={backSleeveLPath} fill={`url(#${pfx}SleeveWrapL)`} />
                <ellipse cx="128" cy="264" rx="22" ry="18" fill={`url(#${pfx}ShoulderLit)`} />
                <rect x="100" y="236" width="60" height="106" fill={`url(#${pfx}CottonWeave)`} />
              </>
            )}
          </g>
          {!flat && <path d={backSleeveLPath} fill="none" stroke={C.shirtInk} strokeWidth="1.35" />}
          <path d="M104 316 L145 326 L142 338 C141 340 138 340 135 339 L103 330 C100 329 99 326 100 323 Z" fill={C.shirtShadow} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          <path d="M106 322 L142 331" stroke={C.shirtShadowDeep} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.7" />
        </g>

        {/* Right rear arm (symmetrical -3° hang + sturdy 19.6px wrist + unified gradient hand) */}
        <g transform={`rotate(${leftArmDeg - 3} 284 254)`}>
          <g clipPath="url(#kbackArmRClip)">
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
              <path d="M296 276 C307 310 308 346 304 378 C303 390 304 398 303 408 C304 428 301.5 454 298 478 L294.8 504" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
              <path d="M273 276 C270 308 268 344 271 380 C270 390 270 398 271 406 C269.5 426 269.5 452 272.5 478 L275.2 504" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
            </>
          )}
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
          <g clipPath="url(#kbackSleeveRClip)">
            <path d={backSleeveRPath} fill={C.shirtBase} />
            {!flat && (
              <>
                <path d={backSleeveRPath} fill={`url(#${pfx}SleeveWrapR)`} />
                <rect x="260" y="236" width="60" height="106" fill={`url(#${pfx}CottonWeave)`} />
              </>
            )}
          </g>
          {!flat && <path d={backSleeveRPath} fill="none" stroke={C.shirtInk} strokeWidth="1.35" />}
          <path d="M316 316 L275 326 L278 338 C279 340 282 340 285 339 L317 330 C320 329 321 326 320 323 Z" fill={flat ? C.shirtShadow : C.shirtShadowDeep} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} opacity={flat ? 1 : 0.92} />
          <path d="M314 322 L278 331" stroke={C.shirtInk} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.72" />
        </g>

        {/* REAR TORSO (single clean shoulder seam — duplicate inner armhole lines REMOVED!) */}
        <g clipPath="url(#kbackTorsoClip)">
          <rect x="120" y="212" width="180" height="288" fill={C.shirtBase} />
          {!flat && (
            <>
              <rect x="120" y="212" width="180" height="288" fill={`url(#${pfx}ShirtWrap)`} />
              <rect x="120" y="212" width="180" height="288" fill={`url(#${pfx}ShirtBottomSh)`} />
              <ellipse cx="174" cy="250" rx="46" ry="26" fill={`url(#${pfx}ShoulderLit)`} />
              <path d="M138 238 Q210 250 282 238 L284 274 L136 274 Z" fill={C.shirtHighlight} opacity="0.22" />
            </>
          )}
          <line x1="138" y1="274" x2="282" y2="274" stroke={C.shirtInk} strokeWidth="1.8" opacity={flat ? 0.52 : 0.78} />
          <line x1="138" y1="270" x2="282" y2="270" stroke={C.shirtInk} strokeWidth="0.95" strokeDasharray="3 2.5" opacity="0.62" />
          <line x1="210" y1="274" x2="210" y2="334" stroke={C.shirtInk} strokeWidth="1.5" opacity={flat ? 0.38 : 0.55} />
          <path d="M204 275 L202 320 M216 275 L218 320" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.4" strokeLinecap="round" opacity={flat ? 0.44 : 0.74} />
          <path d="M148 318 Q160 326 168 338 M272 318 Q260 326 252 338" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.55" strokeLinecap="round" opacity={flat ? 0.48 : 0.75} />
          <path d="M164 436 Q170 452 168 472 M256 436 Q250 452 252 472" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.6" strokeLinecap="round" opacity={flat ? 0.48 : 0.78} />
          <path d="M144 475 Q210 484 276 475" fill="none" stroke={C.shirtInk} strokeWidth="1.1" strokeDasharray="3.5 2.5" opacity="0.58" />
          {!flat && <rect x="120" y="212" width="180" height="288" fill={`url(#${pfx}CottonWeave)`} pointerEvents="none" />}
        </g>
        {!flat && <path d={torsoPath} fill="none" stroke={C.shirtInk} strokeWidth="1.4" />}

        {/* REAR NECK & FULL BACK COLLAR */}
        <g>
          <g clipPath="url(#kbackNeckClip)">
            <path d={backNeckPath} fill={flat ? C.skinBase : C.skinShadow} />
            {!flat && (
              <>
                <path d="M185 174 L235 174 L235 206 Q210 216 185 206 Z" fill={`url(#${pfx}NeckShadow)`} />
                <path d={backNeckPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          <path d={backNeckPath} fill="none" stroke={ink(C.skinInk)} strokeWidth={sw(1.25)} />
          <path d={backCollarPath} fill={C.shirtBase} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          {!flat && <rect x="172" y="206" width="76" height="38" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#kbackCollarClip)" />}
          <path d="M175 230 Q210 238 245 230 L245 236 Q210 244 175 236 Z" fill={C.shirtShadow} opacity="0.82" />
          <path d="M178 218 Q210 213 242 218" fill="none" stroke={C.shirtInk} strokeWidth="0.95" strokeDasharray="2.5 2.5" opacity="0.65" />
        </g>

        {/* REAR HEAD v24 (leveled crown & ear y~159.5, wavy organic hair clumps, crisp nape room above collar!) */}
        <g transform={`translate(0 13) rotate(${headTilt} 210 192)`}>
          <KarthikEar
            cx={171.5}
            cy={146.0}
            side="left"
            scaleX={0.72}
            scaleY={0.88}
            fill={flat ? C.skinBase : "#9C5B36"}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            flat={flat}
            detailed={false}
          />
          <KarthikEar
            cx={248.5}
            cy={146.0}
            side="right"
            scaleX={0.72}
            scaleY={0.88}
            fill={flat ? C.skinBase : "#9C5B36"}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            flat={flat}
            detailed={false}
          />
          <path
            d="M168.0 128
               C164.5 108 166.0 86 173.5 72
               C175.5 63 184.5 57 195.0 58
               C203.0 51 217.0 51 226.0 58
               C236.5 57 245.0 64 247.5 74
               C254.0 88 255.5 108 252.0 128
               C250.0 144 245.0 158 236.5 168
               L228.0 173 L220.0 169 L210.0 175 L200.0 169 L192.0 173 L183.5 168
               C175.0 158 170.0 144 168.0 128 Z"
            fill={C.hairBase}
            stroke={ink(C.hairInk)}
            strokeWidth={sw(1.05)}
            strokeLinejoin="round"
          />
          {!flat && (
            <>
              <path d="M180 150 Q210 160 240 150 L235 169 L210 175 L185 169 Z" fill={C.hairBack} opacity="0.88" />
              <path d="M182 74 C196 60 214 58 228 70 C214 65 198 68 186 84 Z" fill={C.hairMid} />
              <path d="M200 62 C214 56 230 59 240 72 C228 65 214 64 202 70 Z" fill={C.hairHighlight} opacity="0.72" />
              <path d="M174 92 C186 82 196 98 198 124 C194 140 190 154 188 164 C180 144 174 120 174 92 Z" fill={C.hairMid} opacity="0.52" />
              <path d="M246 92 C234 82 224 98 222 124 C226 140 230 154 232 164 C240 144 246 120 246 92 Z" fill={C.hairBack} opacity="0.62" />
              <path d="M202 86 C212 102 218 124 214 150 C206 132 200 112 198 92 Z" fill={C.hairMid} opacity="0.45" />
              <KarthikHairStrands strands={BACK_HAIR_STRANDS} flat={flat} />
            </>
          )}
        </g>
      </g>
    </>
  );
};

/** Deep 3/4 / Half-Profile (~60° facing RIGHT) — v24 depth, leveled crown & sturdy wrists */
export const KarthikDeepThreeQuarter: React.FC<ViewProps> = ({
  flat,
  expression,
  mouth,
  blink,
  headTilt,
  breathe,
  leftArmDeg,
  rightArmDeg,
  showShadow,
}) => {
  const pfx = "kdq";
  const { eyeRyBase, irisRBase } = getEyeDims(expression);
  const ink = (c: string) => inkOf(flat, c);
  const sw = (w = 1.3) => swOf(flat, w);

  const A = KARTHIK_ANCHORS.deepThreeQuarter;
  const W = getTuckedWaist(A);
  const shL = pinOffset(A.shoulderL, 12, -6);
  const shR = pinOffset(A.shoulderR, 6, 4);

  const facePath =
    "M178 124 C178 97 194 82 216 82 C236 82 246 96 246 122 C246 135 247 146 249 154 C248 166 244 180 236 190 C231 196 226 199 220 198 C212 196 203 188 194 180 C187 174 184 167 182 158 C179 146 178 136 178 124 Z";
  const dqNeckPath = "M196 178 L228 184 L234 222 L238 238 L232 278 L190 236 C192 214 194 196 196 178 Z";
  const dqCollarLPath = "M184 216 L172 234 L192 260 L231 278 L200 229 Z";
  const dqCollarRPath = "M232 216 L244 234 L237 262 L232 278 L233 229 Z";
  const dqSleeveNearPath = `M${shL.x} ${shL.y} C${shL.x - 17} ${shL.y + 2} ${shL.x - 28} ${shL.y + 14} 148 270 L146 320 C145 325 149 329 154 331 L188 336 C193 337 196 333 197 328 L198 264 Z`;
  const dqCuffNearPath = "M146 318 L191 325 L189 337 C188 339 185 339 182 338 L145 330 C142 329 141 326 142 323 Z";
  const dqSleeveFarPath = `M${shR.x} ${shR.y} C${shR.x + 7} ${shR.y + 5} ${shR.x + 13} ${shR.y + 16} 270 270 L276 318 C276 323 273 327 268 329 L252 334 Z`;
  const torsoPath = `M${A.neckL.x} ${A.neckL.y} L${A.shoulderL.x} ${A.shoulderL.y} L161 266 L158 326 L${A.hemLeftX} ${A.hemCornerY} C${A.hemLeftX} ${A.hemCornerY + 6} ${A.hemLeftX + 4} ${A.hemEdgeY - 1} ${A.hemLeftX + 11} ${A.hemEdgeY} Q214 ${A.hemEdgeY + 8} ${A.hemRightX - 10} ${A.hemEdgeY} C${A.hemRightX - 3} ${A.hemEdgeY - 1} ${A.hemRightX} ${A.hemCornerY + 5} ${A.hemRightX} ${A.hemCornerY - 1} L260 326 L260 254 C260 245 256 237 ${A.shoulderR.x} ${A.shoulderR.y} L${A.neckR.x} ${A.neckR.y} Z`;
  const legNearPath = `M${W.leftX} ${W.topY} L224 ${W.topY} C227 532 223 590 216 660 L206 812 C205 817 201 820 195 820 L180 820 C174 820 171 816 171 811 L167 660 C162 594 159 532 ${W.leftX} ${W.topY} Z`;
  const legFarPath = `M204 ${W.topY} L${W.rightX} ${W.topY} L255 538 L249 662 L244 811 C243 816 240 820 234 820 L222 820 C216 820 213 817 213 812 L209 664 L204 544 Z`;
  // Sturdy wrists: near 18.4 px (160.8..179.2 at y=504, scaleX=0.94), far 14.2 px (257.4..271.6 at y=504, scaleX=0.72)
  const armNearPath =
    "M161 278 C156 312 153 356 154 398 C155 426 158 464 160.8 505.5 L179.2 505.5 C182 464 187 424 190 398 C192 358 193 314 192 278 Z";
  const armFarPath =
    "M262 278 C268 308 272 350 274 394 C275 424 273 464 271.6 505.5 L257.4 505.5 C256 464 255 424 254 396 C252 358 251 312 250 278 Z";

  const hgN = handGradX(154, 192, 170, 0.94, false);
  const hgF = handGradX(250, 274, 264.5, 0.72, true);

  return (
    <>
      <defs>
        <KarthikTextureDefs prefix={pfx} flat={flat} />
        {!flat && (
          <>
            <linearGradient id={`${pfx}ArmNUni`} x1="154" y1="0" x2="192" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinHighlight} stopOpacity="0.44" />
              <stop offset="30%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="72%" stopColor={C.skinShadow} stopOpacity="0.38" />
              <stop offset="100%" stopColor={C.skinShadowDeep} stopOpacity="0.56" />
            </linearGradient>
            <linearGradient id={`${pfx}HandNGrad`} x1={hgN.x1} y1="0" x2={hgN.x2} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinHighlight} stopOpacity="0.44" />
              <stop offset="30%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="72%" stopColor={C.skinShadow} stopOpacity="0.38" />
              <stop offset="100%" stopColor={C.skinShadowDeep} stopOpacity="0.56" />
            </linearGradient>
            <linearGradient id={`${pfx}ArmFUni`} x1="250" y1="0" x2="274" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.34" />
              <stop offset="50%" stopColor={C.skinShadow} stopOpacity="0" />
              <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id={`${pfx}HandFGrad`} x1={hgF.x1} y1="0" x2={hgF.x2} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.34" />
              <stop offset="50%" stopColor={C.skinShadow} stopOpacity="0" />
              <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0.1" />
            </linearGradient>
          </>
        )}
        <clipPath id="kdqFaceClip">
          <path d={facePath} />
        </clipPath>
        <clipPath id="kdqNeckClip">
          <path d={dqNeckPath} />
        </clipPath>
        <clipPath id="kdqTorsoClip">
          <path d={torsoPath} />
        </clipPath>
        <clipPath id="kdqCollarLClip">
          <path d={dqCollarLPath} />
        </clipPath>
        <clipPath id="kdqCollarRClip">
          <path d={dqCollarRPath} />
        </clipPath>
        <clipPath id="kdqSleeveNearClip">
          <path d={dqSleeveNearPath} />
        </clipPath>
        <clipPath id="kdqCuffNearClip">
          <path d={dqCuffNearPath} />
        </clipPath>
        <clipPath id="kdqSleeveFarClip">
          <path d={dqSleeveFarPath} />
        </clipPath>
        <clipPath id="kdqArmNearClip">
          <path d={armNearPath} />
        </clipPath>
        <clipPath id="kdqArmFarClip">
          <path d={armFarPath} />
        </clipPath>
        <clipPath id="kdqLegNearClip">
          <path d={legNearPath} />
        </clipPath>
        <clipPath id="kdqLegFarClip">
          <path d={legFarPath} />
        </clipPath>
        <clipPath id="kdqNearEyeClip">
          <path d="M205.2 140.4 C208.4 134.4 221.6 134.4 224.8 140.4 C224.0 147.2 219.4 149.4 215.0 149.4 C210.6 149.4 206.0 147.2 205.2 140.4 Z" />
        </clipPath>
        <clipPath id="kdqFarEyeClip">
          <path d="M235.0 140.4 C236.8 135.0 243.4 135.0 245.2 140.4 C244.6 146.6 242.6 148.8 240.0 148.8 C237.4 148.8 235.6 146.6 235.0 140.4 Z" />
        </clipPath>
      </defs>

      {showShadow && (
        <ellipse
          cx="224"
          cy="858"
          rx={flat ? 84 : 94}
          ry={flat ? 12 : 13}
          fill={flat ? "#1E293B" : `url(#${pfx}FloorAO)`}
          opacity={flat ? 0.16 : 1}
        />
      )}

      {/* FAR LEG */}
      <g id="dq-leg-far">
        {showShadow && !flat && <ellipse cx="250" cy="856" rx="34" ry="5.5" fill={`url(#${pfx}Contact)`} />}
        <rect x="218" y="806" width="20" height="32" rx="7" fill={C.skinShadow} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && (
          <>
            <rect x="218" y="806" width="20" height="18" fill={`url(#${pfx}SleeveSh)`} />
            <rect x="218" y="806" width="20" height="32" rx="7" fill={`url(#${pfx}SkinGrain)`} />
          </>
        )}
        <g clipPath="url(#kdqLegFarClip)">
          <rect x="200" y="462" width="60" height="362" fill={C.pantsShadow} />
          {!flat && (
            <>
              <rect x="200" y="462" width="60" height="362" fill={`url(#${pfx}LegRWrap)`} opacity="0.55" />
              <path d="M200 476 Q228 492 260 478 L260 518 Q228 528 200 514 Z" fill={`url(#${pfx}HemCast)`} />
              <rect x="200" y="462" width="60" height="362" fill={`url(#${pfx}TwillWeave)`} />
            </>
          )}
        </g>
        {!flat && <path d={legFarPath} fill="none" stroke={C.pantsInk} strokeWidth="1.3" />}
        <rect x="210" y="804" width="38" height="19" rx="5" fill="#131D2E" stroke={ink(C.pantsInk)} strokeWidth={sw(1.25)} />
        {!flat && <rect x="210" y="804" width="38" height="19" rx="5" fill={`url(#${pfx}TwillWeave)`} opacity="0.65" />}
        <path
          d="M214 823 C210 827 209 835 209 845 L209 848 C209 852 212 854 216 854 L286 854 C292 854 295 850 293 844 C290 835 280 830 264 828 L242 821 C234 825 222 825 214 823 Z"
          fill={C.shoeShade}
          stroke={ink(C.shoeInk)}
          strokeWidth={sw(1.2)}
        />
        {!flat && (
          <path
            d="M214 823 C210 827 209 835 209 845 L209 848 C209 852 212 854 216 854 L286 854 C292 854 295 850 293 844 C290 835 280 830 264 828 L242 821 C234 825 222 825 214 823 Z"
            fill={`url(#${pfx}ShoeUpperR)`}
            opacity="0.45"
          />
        )}
        <path d="M214 823 C210 827 209 835 209 844 L223 844 L224 824 Z" fill="#182438" />
        <path d="M254 829 L247 827 L240 845 L248 845 Z" fill="#182438" />
        <path d="M243 826 L236 824 L229 845 L237 845 Z" fill="#C99224" />
        <path
          d="M209 845 L293 845 L293 849 C293 853 290 855 286 855 L215 855 C211 855 208 852 209 847 Z"
          fill={C.shoeSoleShade}
          stroke={ink(C.pantsInk)}
          strokeWidth={sw(1.2)}
        />
        <line x1="211" y1="849.5" x2="291" y2="849.5" stroke="#64748B" strokeWidth="1.1" opacity="0.6" />
      </g>

      {/* NEAR LEG */}
      <g id="dq-leg-near">
        {showShadow && !flat && <ellipse cx="212" cy="856" rx="40" ry="6" fill={`url(#${pfx}Contact)`} />}
        <rect x="180" y="806" width="21" height="32" rx="7" fill={C.skinBase} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && (
          <>
            <rect x="180" y="806" width="21" height="32" rx="7" fill={`url(#${pfx}ArmL)`} />
            <rect x="180" y="806" width="21" height="18" fill={`url(#${pfx}SleeveSh)`} />
            <rect x="180" y="806" width="21" height="32" rx="7" fill={`url(#${pfx}SkinGrain)`} />
          </>
        )}
        <g clipPath="url(#kdqLegNearClip)">
          <rect x="156" y="462" width="76" height="362" fill={C.pantsBase} />
          {!flat && (
            <>
              <rect x="156" y="462" width="76" height="362" fill={`url(#${pfx}LegLWrap)`} />
              <ellipse cx="186" cy="575" rx="14" ry="52" fill={`url(#${pfx}KneeFade)`} />
              <ellipse cx="189" cy="656" rx="11" ry="20" fill={`url(#${pfx}KneeFade)`} opacity="0.8" />
              <path d="M158 476 Q192 492 228 478 L228 518 Q192 528 158 514 Z" fill={`url(#${pfx}HemCast)`} />
              <rect x="156" y="462" width="76" height="362" fill={`url(#${pfx}TwillWeave)`} />
            </>
          )}
          <path d="M182 655 Q196 662 208 654" fill="none" stroke={C.pantsInk} strokeWidth="2.1" strokeLinecap="round" opacity={flat ? 0.65 : 0.92} />
          <path d="M180 664 Q195 670 207 663" fill="none" stroke={C.pantsInk} strokeWidth="1.4" strokeLinecap="round" opacity={flat ? 0.48 : 0.64} />
          <path d="M166 510 Q181 520 192 528" fill="none" stroke={C.pantsShadow} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.52 : 0.85} />
          <path d="M166 486 L171 658 L174 803" fill="none" stroke="#4D6E9E" strokeWidth="1.15" strokeDasharray="4 3.5" opacity={flat ? 0.5 : 0.62} />
          <path d="M174 796 Q190 801 205 796" fill="none" stroke={C.pantsInk} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.52 : 0.85} />
        </g>
        {!flat && <path d={legNearPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <rect x="169" y="804" width="42" height="19" rx="5" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        {!flat && <rect x="169" y="804" width="42" height="19" rx="5" fill={`url(#${pfx}TwillWeave)`} opacity="0.7" />}
        <path d="M170 806 Q190 812 210 806" fill="none" stroke="#40608E" strokeWidth="2.4" opacity="0.86" />
        <path
          d="M172 823 C168 827 167 835 167 845 L167 848 C167 852 170 854 174 854 L250 854 C256 854 259 850 257 844 C254 835 244 830 226 828 L202 821 C193 825 180 825 172 823 Z"
          fill={C.shoeUpper}
        />
        {!flat && (
          <path
            d="M172 823 C168 827 167 835 167 845 L167 848 C167 852 170 854 174 854 L250 854 C256 854 259 850 257 844 C254 835 244 830 226 828 L202 821 C193 825 180 825 172 823 Z"
            fill={`url(#${pfx}ShoeUpperL)`}
          />
        )}
        <path d="M172 823 C168 827 167 835 167 844 L182 844 L183 824 Z" fill={C.shoeAccent} />
        <path d="M216 829 L208 827 L201 845 L210 845 Z" fill={C.shoeAccent} />
        <path d="M204 826 L197 824 L190 845 L198 845 Z" fill={C.shoeStripe} />
        {!flat && (
          <>
            <path d="M226 833.4 L219 835.4 M220 830.4 L214 832.4 M215 827.4 L208 829.4" stroke="#7A756B" strokeWidth="1.8" strokeLinecap="round" opacity="0.46" />
            <path
              d="M172 823 C168 827 167 835 167 845 L167 848 C167 852 170 854 174 854 L250 854 C256 854 259 850 257 844 C254 835 244 830 226 828 L202 821 C193 825 180 825 172 823 Z"
              fill="none"
              stroke={C.shoeInk}
              strokeWidth="1.2"
            />
          </>
        )}
        <path d="M226 832 L219 834 M220 829 L214 831 M215 826 L208 828" stroke={C.shoeAccent} strokeWidth="2" strokeLinecap="round" />
        <path d="M254 842 C245 834 232 831 220 831" fill="none" stroke="#9E998E" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M172 823 C168 817 173 815 176 821" fill="none" stroke={C.shoeStripe} strokeWidth="2.6" strokeLinecap="round" />
        <path
          d="M167 845 L257 845 L257 849 C257 853 254 855 250 855 L173 855 C169 855 166 852 167 847 Z"
          fill={C.shoeSole}
          stroke={ink(C.pantsInk)}
          strokeWidth={sw(1.2)}
        />
        {!flat && <path d="M226 845 L257 845 L257 849 C257 853 254 855 250 855 L226 855 Z" fill={C.shoeSoleShade} opacity="0.58" />}
        <line x1="169" y1="849.5" x2="255" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.7" />
      </g>

      {/* Pelvis bridge + soft hem fade + twill */}
      <path d={`M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L214 514 L210 498 L206 514 L${W.leftX} 514 Z`} fill={C.pantsBase} />
      {!flat && (
        <>
          <path d={`M216 ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L216 514 Z`} fill={C.pantsShadow} opacity="0.68" />
          <path d={`M${W.leftX - 1} ${W.topY + 1} Q214 ${W.topY + 17} ${W.rightX + 4} ${W.topY + 1} L${W.rightX + 4} 514 L${W.leftX - 1} 514 Z`} fill={`url(#${pfx}HemCast)`} />
          <path d={`M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L214 514 L210 498 L206 514 L${W.leftX} 514 Z`} fill={`url(#${pfx}TwillWeave)`} opacity="0.85" />
        </>
      )}

      {/* UPPER BODY */}
      <g transform={`translate(0, ${breathe})`}>
        {/* FAR ARM */}
        <g transform={`rotate(${leftArmDeg} 254 258)`}>
          <g clipPath="url(#kdqArmFarClip)">
            <path d={armFarPath} fill={C.skinShadow} />
            {!flat && (
              <>
                <path d={armFarPath} fill={`url(#${pfx}ArmFUni)`} />
                <path d="M248 320 L276 320 L276 356 Q262 364 248 354 Z" fill={`url(#${pfx}SleeveSh)`} opacity="0.72" />
                <path d={armFarPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          {!flat && (
            <path d="M262 278 C268 308 272 350 274 394 C275 424 273 464 271.6 504" fill="none" stroke={C.skinInk} strokeWidth="1.25" />
          )}
          <KarthikRelaxedSideHand
            tx={264.5}
            ty={504}
            mirrorX
            scaleX={0.72}
            scaleY={0.92}
            shaded
            gradUrl={flat ? undefined : `url(#${pfx}HandFGrad)`}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            clipId={`${pfx}HandFClip`}
            flat={flat}
          />
          <g clipPath="url(#kdqSleeveFarClip)">
            <path d={dqSleeveFarPath} fill={C.shirtShadow} />
            {!flat && (
              <>
                <path d={dqSleeveFarPath} fill={`url(#${pfx}SleeveWrapR)`} opacity="0.55" />
                <rect x="248" y="236" width="32" height="102" fill={`url(#${pfx}CottonWeave)`} />
              </>
            )}
          </g>
          {!flat && <path d={dqSleeveFarPath} fill="none" stroke={C.shirtInk} strokeWidth="1.3" />}
        </g>

        {/* TORSO (duplicate inner armhole line REMOVED!) */}
        <g clipPath="url(#kdqTorsoClip)">
          <rect x="140" y="214" width="132" height="284" fill={C.shirtBase} />
          {!flat && (
            <>
              <rect x="140" y="214" width="132" height="284" fill={`url(#${pfx}ShirtWrap)`} />
              <rect x="140" y="214" width="132" height="284" fill={`url(#${pfx}ShirtBottomSh)`} />
              <ellipse cx="184" cy="256" rx="34" ry="26" fill={`url(#${pfx}ShoulderLit)`} />
              <path d="M174 234 L196 268 L230 282 L240 264 L244 232 L244 218 L174 218 Z" fill={C.shirtShadowDeep} opacity="0.34" />
            </>
          )}
          <rect x="234" y="276" width="11" height="214" fill={C.shirtHighlight} opacity={flat ? 0.25 : 0.36} />
          <line x1="234" y1="276" x2="234" y2="490" stroke={C.shirtInk} strokeWidth="1.25" opacity="0.58" />
          <line x1="245" y1="276" x2="245" y2="490" stroke={C.shirtInk} strokeWidth="1.4" opacity={flat ? 0.52 : 0.8} />
          {[302, 344, 386, 428, 466].map((by) => (
            <g key={by}>
              {!flat && <circle cx="240.3" cy={by + 1} r="3.1" fill={C.shirtShadowDeep} opacity="0.38" />}
              <circle cx="239.5" cy={by} r="3.1" fill={C.shirtShadowDeep} stroke={ink(C.shirtInk)} strokeWidth={sw(0.8)} />
              <circle cx="238.8" cy={by - 0.8} r="0.85" fill="#FFF8DC" opacity="0.75" />
            </g>
          ))}
          <path d="M160 475 Q214 484 260 475" fill="none" stroke={C.shirtInk} strokeWidth="1.1" strokeDasharray="3.5 2.5" opacity="0.56" />
          <path d="M165 324 Q173 330 179 341 M178 442 Q183 458 182 474" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.6" strokeLinecap="round" opacity={flat ? 0.48 : 0.82} />
          {!flat && <rect x="140" y="214" width="132" height="284" fill={`url(#${pfx}CottonWeave)`} pointerEvents="none" />}
        </g>
        {!flat && <path d={torsoPath} fill="none" stroke={C.shirtInk} strokeWidth="1.4" />}

        {/* NECK & COLLAR */}
        <g>
          <path d="M184 218 Q210 208 234 218 L238 234 Q210 224 180 234 Z" fill={C.shirtShadowDeep} stroke={ink(C.shirtInk)} strokeWidth={sw(1.2)} />
          <g clipPath="url(#kdqNeckClip)">
            <path d={dqNeckPath} fill={C.skinBase} />
            <path d="M214 184 L238 184 L238 278 L232 278 L216 234 Z" fill={C.skinShadow} opacity={flat ? 0.35 : 0.48} />
            {!flat ? (
              <>
                <path d="M188 182 L236 182 L236 216 Q214 228 188 214 Z" fill={`url(#${pfx}NeckShadow)`} />
                <path d={dqNeckPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            ) : (
              <path d="M192 184 C202 198 214 204 229 200 L228 184 Z" fill={C.skinShadow} opacity="0.34" />
            )}
          </g>
          <path d="M190 226 L232 278 L238 228" fill="none" stroke={flat ? C.shirtCollarIn : C.shirtInk} strokeWidth="2.0" strokeLinejoin="round" opacity={flat ? 0.55 : 0.88} />
          <path d={dqCollarLPath} fill={flat ? C.shirtBase : C.shirtHighlight} stroke={ink(C.shirtInk)} strokeWidth={sw(1.35)} strokeLinejoin="round" />
          <path d={dqCollarRPath} fill={C.shirtBase} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} strokeLinejoin="round" />
          {!flat && (
            <>
              <rect x="170" y="214" width="64" height="66" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#kdqCollarLClip)" />
              <rect x="230" y="214" width="18" height="66" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#kdqCollarRClip)" />
            </>
          )}
        </g>

        {/* NEAR ARM (sturdy 18.4px wrist + unified gradient hand!) */}
        <g transform={`rotate(${rightArmDeg} 174 258)`}>
          <g clipPath="url(#kdqArmNearClip)">
            <path d={armNearPath} fill={C.skinBase} />
            {!flat && (
              <>
                <path d={armNearPath} fill={`url(#${pfx}ArmNUni)`} />
                <ellipse cx="166" cy="396" rx="10" ry="14" fill={`url(#${pfx}KnuckleWarm)`} />
                <path d="M154 322 L192 322 L191 360 Q173 367 154 358 Z" fill={`url(#${pfx}SleeveSh)`} />
                <path d={armNearPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          {!flat && (
            <>
              <path d="M161 278 C156 312 153 356 154 398 C155 426 158 464 160.8 504" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
              <path d="M192 278 C193 314 192 358 190 398 C187 424 182 464 179.2 504" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
            </>
          )}
          <path d="M160 398 Q170 403 180 397" fill="none" stroke={C.skinInk} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.55 : 0.68} />
          <KarthikRelaxedSideHand
            tx={170}
            ty={504}
            scaleX={0.94}
            scaleY={0.98}
            gradUrl={flat ? undefined : `url(#${pfx}HandNGrad)`}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            warmUrl={flat ? undefined : `url(#${pfx}KnuckleWarm)`}
            clipId={`${pfx}HandNClip`}
            flat={flat}
          />
          <g clipPath="url(#kdqSleeveNearClip)">
            <path d={dqSleeveNearPath} fill={C.shirtBase} />
            {!flat && (
              <>
                <path d={dqSleeveNearPath} fill={`url(#${pfx}SleeveWrapL)`} />
                <ellipse cx="168" cy="264" rx="22" ry="18" fill={`url(#${pfx}ShoulderLit)`} />
                <rect x="142" y="232" width="60" height="108" fill={`url(#${pfx}CottonWeave)`} />
              </>
            )}
          </g>
          {!flat && <path d={dqSleeveNearPath} fill="none" stroke={C.shirtInk} strokeWidth="1.35" />}
          <path d={dqCuffNearPath} fill={C.shirtShadow} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          {!flat && <rect x="142" y="317" width="52" height="26" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#kdqCuffNearClip)" />}
          <path d="M147 324 L188 330" stroke={C.shirtShadowDeep} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.7" />
        </g>

        {/* HEAD v24 (leveled crown y~50 -> screen ~63, forward hairline, seamless sideburn, two-tone lips) */}
        <g transform={`translate(0 13) rotate(${headTilt} 206 192)`}>
          <path d="M172 132 C170 100 184 72 214 70 C240 70 250 94 247 126 L238 156 L180 162 Z" fill={C.hairBack} />
          <g clipPath="url(#kdqFaceClip)">
            <rect x="170" y="76" width="84" height="128" fill={C.skinBase} />
            {!flat && (
              <>
                <ellipse cx="206" cy="157" rx="15" ry="8.5" fill={`url(#${pfx}CheekBlush)`} />
                <ellipse cx="236" cy="159" rx="7" ry="4" fill={`url(#${pfx}CheekBlush)`} opacity="0.68" />
                <path d="M222 84 C238 94 246 118 244 150 C241 175 229 192 214 200 L254 200 L254 82 Z" fill={`url(#${pfx}JawGrad)`} />
                <path d="M188 164 Q202 170 214 184 Q200 186 188 174 Z" fill={`url(#${pfx}CheekHollow)`} />
                <path d="M184 104 L198 116 L194 142 L180 134 Z" fill={C.skinShadow} opacity="0.28" />
                <ellipse cx="205" cy="122" rx="18" ry="11" fill={`url(#${pfx}KeyGlow)`} />
                <ellipse cx="206" cy="151" rx="13" ry="7.5" fill={`url(#${pfx}KeyGlow)`} />
                <ellipse cx="222" cy="190" rx="7.5" ry="4" fill={`url(#${pfx}KeyGlow)`} opacity="0.42" />
                <path d="M172 119 C188 109 204 118 218 110 C230 102 242 106 251 116 L251 78 L172 78 Z" fill={`url(#${pfx}BangsGrad)`} />
                <path d="M226 179.5 Q234 185 241 178.5 Q234 183.4 226 179.5 Z" fill={C.skinShadowDeep} opacity="0.54" />
                <rect x="170" y="76" width="84" height="128" fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          {!flat && <path d={facePath} fill="none" stroke={C.skinInk} strokeWidth="1.3" />}

          <KarthikDetailedEye
            cx={215}
            cy={141.0}
            rx={9.8}
            ry={eyeRyBase}
            lookX={3.6}
            lookY={0.7}
            irisR={irisRBase * 0.98}
            clipId="kdqNearEyeClip"
            tearSide="right"
            prefix={pfx}
            flat={flat}
            blink={blink}
          />
          <KarthikDetailedEye
            cx={240}
            cy={141.0}
            rx={5.0}
            ry={eyeRyBase * 0.94}
            lookX={2.0}
            lookY={0.6}
            irisR={irisRBase * 0.74}
            clipId="kdqFarEyeClip"
            tearSide="none"
            prefix={pfx}
            flat={flat}
            blink={blink}
          />
          {blink > 0.72 && (
            <>
              <path d="M206 142 Q215 146.5 224 142" fill="none" stroke={C.hairBase} strokeWidth="2.7" strokeLinecap="round" />
              <path d="M235 142 Q240 145.5 245 142" fill="none" stroke={C.hairBase} strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}

          <KarthikSculptedBrow
            d={
              expression === "surprised"
                ? "M226.4 122.4 C224.8 117.0 218.8 114.2 211.6 115.4 C206.8 116.2 203.6 118.8 202.6 121.4 C206.8 119.8 210.8 118.8 215.2 119.0 C219.8 119.2 223.4 121.0 226.4 122.4 Z"
                : expression === "focused"
                  ? "M226.4 131.2 Q214.8 126.8 202.8 128.2 C207.4 127.6 211.2 127.8 215.8 128.8 Z"
                  : "M226.4 129.4 C224.8 124.6 218.8 122.0 211.6 123.2 C206.8 124.0 203.6 126.4 202.6 129.2 C206.8 127.4 210.8 126.4 215.2 126.6 C219.8 126.8 223.4 128.4 226.4 129.4 Z"
            }
            sheen={["M224.4 127.0 L218.8 124.8", "M218.4 125.0 L212.2 124.6", "M211.8 125.2 L206.4 126.2"]}
            flat={flat}
          />
          <KarthikSculptedBrow
            d={
              expression === "surprised"
                ? "M234.0 122.0 C235.4 117.4 239.0 115.2 243.4 116.4 C245.4 117.0 246.8 118.6 247.4 120.8 C244.6 119.4 242.0 118.8 239.2 119.2 Z"
                : "M234.0 129.0 C235.4 124.6 239.0 122.6 243.4 123.8 C245.4 124.4 246.8 126.0 247.4 128.0 C244.6 126.8 242.0 126.2 239.2 126.6 Z"
            }
            sheen={["M236.2 126.6 L241.6 125.0"]}
            flat={flat}
          />

          {/* 60° nose protruding slightly past cheek */}
          <path d="M235.2 144.6 L245.2 159.4 Q242.5 165.0 233.6 162.8 L234.5 157.5 Z" fill={C.skinBase} />
          {!flat && (
            <path d="M234.8 144.6 L241.5 157.2" fill="none" stroke={C.skinHighlightPeak} strokeWidth="1.4" strokeLinecap="round" opacity="0.52" />
          )}
          <path d="M235.5 144.6 L245.4 159.4 Q242.5 165.0 233.6 162.6" fill="none" stroke={flat ? C.skinShadow : C.skinInk} strokeWidth={flat ? 2.2 : 1.95} strokeLinecap="round" strokeLinejoin="round" opacity={flat ? 1 : 0.78} />
          {!flat && (
            <>
              <ellipse cx="238.5" cy="161.8" rx="1.4" ry="0.75" fill={C.skinShadowDeep} opacity="0.68" />
              <path d="M233.8 159.0 C232.0 160.4 232.2 162.6 234.2 163.2" fill="none" stroke={C.skinShadowDeep} strokeWidth="1.0" strokeLinecap="round" opacity="0.55" />
            </>
          )}

          {mouth === "talk" || mouth === "wide" ? (
            <path d="M226 173 Q234 175 241 173 Q240 183 233 184 Q227 183 226 173 Z" fill="#5B2A22" />
          ) : (
            <g>
              {!flat && (
                <>
                  <path d="M223.8 173.8 Q231 170.8 235.5 172.4 Q238.6 171.2 241.6 172.4 Q234 177.2 223.8 173.8 Z" fill={C.lipTop} opacity="0.82" />
                  <path d="M225.2 175.2 Q233.6 180.6 240.8 174.4 Q234.0 183.8 225.2 175.2 Z" fill={C.lipBot} opacity="0.86" />
                  <path d="M230.2 179.0 Q234.2 179.8 237.8 177.8" fill="none" stroke={C.lipHi} strokeWidth="1.25" strokeLinecap="round" opacity="0.6" />
                </>
              )}
              <path d="M223.8 173.8 Q234.0 180.0 241.4 172.8" fill="none" stroke={flat ? C.skinInk : C.lipLine} strokeWidth="1.95" strokeLinecap="round" />
            </g>
          )}

          {/* Hair crown leveled to y~50 (screen ~63) */}
          <path d="M170.5 132 C168.0 108 171.5 85 180.0 72 C183.0 61 192.5 55 203.0 57 C211.5 50 225.5 50 236.5 60 C244.5 60 250.5 69 251.5 81 C253.5 88 251.0 96 244.5 103 L242.5 113 C239.0 102 232.5 95 224.0 96 L218.0 102 L212.5 96 C206.0 99 201.5 106 198.5 116 C196.2 124 195.0 129 192.0 132 L187.5 154 L182.0 163 C177.0 156 172.5 144 170.5 132 Z" fill={C.hairBase} stroke={ink(C.hairInk)} strokeWidth={sw(1.05)} strokeLinejoin="round" />
          <path d="M214 96 C209 104 202 112 196 115 C205 113 214 106 222 98 Z M228 96 C233 102 238 107 243 111 C240 103 235 97 228 96 Z" fill={C.hairBase} />
          <KarthikEar
            cx={182.5}
            cy={146.5}
            side="left"
            scaleX={0.8}
            scaleY={0.88}
            fill={C.skinBase}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            flat={flat}
          />
          <path d="M188.2 116 C191.5 112 197.5 111 199.4 113 C198.6 124 197.0 137 195.2 149 Q192.6 152 190.2 148 C189.2 138 188.6 127 188.2 116 Z" fill={C.hairBase} />
          {!flat && (
            <>
              <path d="M185 81 C200 66 221 62 239 71 C224 72 205 77 189 89 Z" fill={C.hairMid} />
              <path d="M198 70 C212 62 228 62 240 70 C225 68 210 70 199 77 Z" fill={C.hairHighlight} opacity="0.76" />
              <path d="M217 83 C230 76 242 80 248 91 C238 84 227 83 217 88 Z" fill={C.hairMid} opacity="0.92" />
              <KarthikHairStrands strands={DQ_HAIR_STRANDS} flat={flat} />
            </>
          )}
        </g>
      </g>
    </>
  );
};

/** Rear 3/4 View (~135° walking away facing back-right) — v24 depth, wavy rear hair clumps, leveled crown & sturdy wrists */
export const KarthikRearThreeQuarter: React.FC<ViewProps> = ({
  flat,
  headTilt,
  breathe,
  leftArmDeg,
  rightArmDeg,
  showShadow,
}) => {
  const pfx = "krq";
  const ink = (c: string) => inkOf(flat, c);
  const sw = (w = 1.3) => swOf(flat, w);

  const A = KARTHIK_ANCHORS.rearThreeQuarter;
  const W = getTuckedWaist(A);
  const shL = pinOffset(A.shoulderL, 0, 1);
  const shR = pinOffset(A.shoulderR, -2, -1);

  const torsoPath = `M${A.neckL.x} ${A.neckL.y} L${A.shoulderL.x} ${A.shoulderL.y} C${A.shoulderL.x - 5} ${A.shoulderL.y + 4} ${A.shoulderL.x - 6} ${A.shoulderL.y + 12} ${A.shoulderL.x - 5} ${A.shoulderL.y + 24} L151 328 C156 378 159 422 ${A.hemLeftX} ${A.hemCornerY} C${A.hemLeftX} ${A.hemCornerY + 6} ${A.hemLeftX + 3} ${A.hemEdgeY - 1} ${A.hemLeftX + 9} ${A.hemEdgeY} Q210 ${A.hemEdgeY + 7} ${A.hemRightX - 9} ${A.hemEdgeY} C${A.hemRightX - 3} ${A.hemEdgeY - 1} ${A.hemRightX} ${A.hemCornerY + 6} ${A.hemRightX} ${A.hemCornerY} C264 422 266 376 269 326 L272 254 C272 245 267 238 ${A.shoulderR.x} ${A.shoulderR.y} L${A.neckR.x} ${A.neckR.y} Z`;
  const rqNeckPath = "M186 174 L228 174 L233 224 L184 224 Z";
  const rqCollarPath = "M174 212 Q202 206 239 216 L241 234 Q202 242 173 233 Z";
  const rqSleeveFarPath = `M${shL.x} ${shL.y} C${shL.x - 11} ${shL.y + 5} ${shL.x - 18} ${shL.y + 15} 129 268 L123 318 C122 323 125 327 131 329 L155 335 Z`;
  const rqSleeveNearPath = `M${shR.x} ${shR.y} C${shR.x + 12} ${shR.y + 5} ${shR.x + 19} ${shR.y + 18} 279 270 L285 320 C286 325 282 329 276 331 L248 336 C243 337 240 333 239 328 L238 260 Z`;
  const rqCuffNearPath = "M285 318 L244 325 L246 337 C247 339 250 339 253 338 L286 330 C289 329 290 326 289 323 Z";
  const legFarPath = `M${W.leftX + 1} ${W.topY} L210 ${W.topY} L208 544 C205 588 201 628 198 660 C197 688 198 712 195 738 C193 764 192 788 191 809 L160 809 C158 784 156 756 155 724 C153 692 155 668 155 654 C153 598 154 536 ${W.leftX + 1} ${W.topY} Z`;
  const legNearPath = `M206 ${W.topY} L${W.rightX} ${W.topY} C268 536 268 598 261 656 C262 676 264 704 260 732 C257 760 254 786 252 809 L221 809 C219 784 218 758 215 730 C213 704 215 676 213 656 C207 598 204 538 206 ${W.topY} Z`;
  // Sturdy wrists: near 19.0 px (263.5..282.5 at y=504, scaleX=0.97), far 15.2 px (125.9..141.1 at y=504, scaleX=0.78)
  const armFarPath =
    "M135 278 C126 306 121 344 121 378 C121 392 120 400 121 410 C121 434 123 466 125.9 505.5 L141.1 505.5 C144 466 148 430 151 402 C154 364 156 320 157 278 Z";
  const armNearPath =
    "M250 278 C248 310 249 346 252 380 C253 392 253 402 255 412 C258 434 260.5 464 263.5 505.5 L282.5 505.5 C284.5 466 286 432 284 404 C283 390 282 380 280 368 C278 336 273 304 266 278 Z";

  const hgF = handGradX(120, 156, 133.5, 0.78, false);
  const hgN = handGradX(249, 286, 273, 0.97, true);

  return (
    <>
      <defs>
        <KarthikTextureDefs prefix={pfx} flat={flat} />
        {!flat && (
          <>
            <linearGradient id={`${pfx}ArmFUni`} x1="120" y1="0" x2="156" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinHighlight} stopOpacity="0.12" />
              <stop offset="50%" stopColor={C.skinShadow} stopOpacity="0" />
              <stop offset="100%" stopColor={C.skinShadowDeep} stopOpacity="0.34" />
            </linearGradient>
            <linearGradient id={`${pfx}HandFGrad`} x1={hgF.x1} y1="0" x2={hgF.x2} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinHighlight} stopOpacity="0.12" />
              <stop offset="50%" stopColor={C.skinShadow} stopOpacity="0" />
              <stop offset="100%" stopColor={C.skinShadowDeep} stopOpacity="0.34" />
            </linearGradient>
            <linearGradient id={`${pfx}ArmNUni`} x1="249" y1="0" x2="286" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.52" />
              <stop offset="32%" stopColor={C.skinShadow} stopOpacity="0.28" />
              <stop offset="70%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0.38" />
            </linearGradient>
            <linearGradient id={`${pfx}HandNGrad`} x1={hgN.x1} y1="0" x2={hgN.x2} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={C.skinShadowDeep} stopOpacity="0.52" />
              <stop offset="32%" stopColor={C.skinShadow} stopOpacity="0.28" />
              <stop offset="70%" stopColor={C.skinBase} stopOpacity="0" />
              <stop offset="100%" stopColor={C.skinHighlight} stopOpacity="0.38" />
            </linearGradient>
          </>
        )}
        <clipPath id="krqTorsoClip">
          <path d={torsoPath} />
        </clipPath>
        <clipPath id="krqNeckClip">
          <path d={rqNeckPath} />
        </clipPath>
        <clipPath id="krqCollarClip">
          <path d={rqCollarPath} />
        </clipPath>
        <clipPath id="krqSleeveFarClip">
          <path d={rqSleeveFarPath} />
        </clipPath>
        <clipPath id="krqSleeveNearClip">
          <path d={rqSleeveNearPath} />
        </clipPath>
        <clipPath id="krqCuffNearClip">
          <path d={rqCuffNearPath} />
        </clipPath>
        <clipPath id="krqArmFarClip">
          <path d={armFarPath} />
        </clipPath>
        <clipPath id="krqArmNearClip">
          <path d={armNearPath} />
        </clipPath>
        <clipPath id="krqLegFarClip">
          <path d={legFarPath} />
        </clipPath>
        <clipPath id="krqLegNearClip">
          <path d={legNearPath} />
        </clipPath>
      </defs>

      {showShadow && (
        <ellipse
          cx="212"
          cy="858"
          rx={flat ? 86 : 96}
          ry={flat ? 12 : 13}
          fill={flat ? "#1E293B" : `url(#${pfx}FloorAO)`}
          opacity={flat ? 0.16 : 1}
        />
      )}

      {/* FAR LEG */}
      <g id="rq-leg-far">
        {showShadow && !flat && <ellipse cx="183" cy="856" rx="30" ry="5.5" fill={`url(#${pfx}Contact)`} />}
        <rect x="166" y="806" width="20" height="32" rx="7" fill={C.skinShadow} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && (
          <>
            <rect x="166" y="806" width="20" height="18" fill={`url(#${pfx}SleeveSh)`} />
            <rect x="166" y="806" width="20" height="32" rx="7" fill={`url(#${pfx}SkinGrain)`} />
          </>
        )}
        <g clipPath="url(#krqLegFarClip)">
          <rect x="150" y="464" width="66" height="352" fill={C.pantsShadow} />
          {!flat && (
            <>
              <rect x="150" y="464" width="66" height="352" fill={`url(#${pfx}LegLWrap)`} opacity="0.55" />
              <path d="M150 478 Q182 492 212 480 L212 520 Q182 530 150 516 Z" fill={`url(#${pfx}HemCast)`} />
              <rect x="150" y="464" width="66" height="352" fill={`url(#${pfx}TwillWeave)`} />
            </>
          )}
          <path d="M161 650 Q176 657 192 650" fill="none" stroke={C.pantsInk} strokeWidth="1.9" strokeLinecap="round" opacity={flat ? 0.48 : 0.9} />
          <path d="M161 794 Q176 800 190 794" fill="none" stroke={C.pantsInk} strokeWidth="1.6" strokeLinecap="round" opacity={flat ? 0.44 : 0.85} />
        </g>
        {!flat && <path d={legFarPath} fill="none" stroke={C.pantsInk} strokeWidth="1.3" />}
        <rect x="157" y="804" width="38" height="19" rx="5" fill="#131D2E" stroke={ink(C.pantsInk)} strokeWidth={sw(1.25)} />
        {!flat && <rect x="157" y="804" width="38" height="19" rx="5" fill={`url(#${pfx}TwillWeave)`} opacity="0.65" />}
        <path d="M158 807 Q176 813 194 807" fill="none" stroke="#314970" strokeWidth="1.6" opacity="0.65" />
        <path
          d="M158 824 C158 821 162 820 178 820 L199 824 C208 827 213 835 211 846 L156 846 Z"
          fill={C.shoeShade}
          stroke={ink(C.shoeInk)}
          strokeWidth={sw(1.2)}
        />
        <path d="M158 823 L185 823 L183 839 C175 841 164 841 158 838 Z" fill="#182438" />
        <rect x="169" y="818" width="5" height="12" rx="2.2" fill="#D9A02E" stroke={ink(C.shirtInk)} strokeWidth={sw(0.9)} />
        <rect x="155" y="845" width="58" height="10" rx="4" fill={C.shoeSoleShade} stroke={ink(C.pantsInk)} strokeWidth={sw(1.2)} />
        <line x1="157" y1="849.5" x2="211" y2="849.5" stroke="#64748B" strokeWidth="1.1" opacity="0.65" />
      </g>

      {/* NEAR LEG */}
      <g id="rq-leg-near">
        {showShadow && !flat && <ellipse cx="246" cy="856" rx="34" ry="6" fill={`url(#${pfx}Contact)`} />}
        <rect x="228" y="806" width="21" height="32" rx="7" fill={flat ? C.skinBase : C.skinShadow} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && (
          <>
            <rect x="228" y="806" width="21" height="18" fill={`url(#${pfx}SleeveSh)`} />
            <rect x="228" y="806" width="21" height="32" rx="7" fill={`url(#${pfx}SkinGrain)`} />
          </>
        )}
        <g clipPath="url(#krqLegNearClip)">
          <rect x="200" y="464" width="76" height="352" fill={C.pantsBase} />
          {!flat && (
            <>
              <rect x="200" y="464" width="76" height="352" fill={`url(#${pfx}LegRWrap)`} opacity="0.88" />
              <ellipse cx="250" cy="590" rx="14" ry="54" fill={`url(#${pfx}KneeFade)`} opacity="0.6" />
              <path d="M202 478 Q236 494 270 480 L270 520 Q236 530 202 516 Z" fill={`url(#${pfx}HemCast)`} />
              <rect x="200" y="464" width="76" height="352" fill={`url(#${pfx}TwillWeave)`} />
            </>
          )}
          <path d="M262 486 L258 656 L250 802" fill="none" stroke="#4D6E9E" strokeWidth="1.15" strokeDasharray="4 3.5" opacity={flat ? 0.48 : 0.62} />
          <path d="M219 652 Q237 659 253 652" fill="none" stroke={C.pantsInk} strokeWidth="2.0" strokeLinecap="round" opacity={flat ? 0.55 : 0.92} />
          <path d="M222 664 Q237 670 251 663" fill="none" stroke={C.pantsInk} strokeWidth="1.4" strokeLinecap="round" opacity={flat ? 0.42 : 0.65} />
          <path d="M222 794 Q237 800 251 794" fill="none" stroke={C.pantsInk} strokeWidth="1.8" strokeLinecap="round" opacity={flat ? 0.54 : 0.88} />
        </g>
        {!flat && <path d={legNearPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <rect x="218" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        {!flat && <rect x="218" y="804" width="40" height="19" rx="5" fill={`url(#${pfx}TwillWeave)`} opacity="0.7" />}
        <path d="M219 807 Q238 813 257 807" fill="none" stroke="#40608E" strokeWidth="1.8" opacity="0.86" />
        <path d="M219 824 C219 821 223 820 240 820 L261 824 C271 827 277 835 275 846 L217 846 Z" fill={C.shoeUpper} />
        {!flat && <path d="M219 824 C219 821 223 820 240 820 L261 824 C271 827 277 835 275 846 L217 846 Z" fill={`url(#${pfx}ShoeUpperR)`} />}
        {!flat && (
          <path d="M219 824 C219 821 223 820 240 820 L261 824 C271 827 277 835 275 846 L217 846 Z" fill="none" stroke={C.shoeInk} strokeWidth="1.25" />
        )}
        <path d="M219 823 L247 823 L245 839 C237 841 225 841 219 838 Z" fill={C.shoeAccent} stroke={ink(C.pantsInk)} strokeWidth={sw(1.15)} />
        <rect x="231" y="818" width="5" height="12" rx="2.2" fill={C.shoeStripe} stroke={ink(C.shirtInk)} strokeWidth={sw(0.9)} />
        <path d="M271 842 C264 834 255 830 246 829" fill="none" stroke="#9E998E" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="216" y="845" width="60" height="10" rx="4" fill={C.shoeSole} stroke={ink(C.pantsInk)} strokeWidth={sw(1.2)} />
        {!flat && <path d="M250 845 L276 845 L276 855 L250 855 Z" fill={C.shoeSoleShade} opacity="0.62" />}
        <line x1="218" y1="849.5" x2="274" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.72" />
      </g>

      {/* Pelvis bridge + pockets + twill */}
      <path d={`M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 520 L202 520 L198 502 L194 520 L${W.leftX} 520 Z`} fill={C.pantsBase} />
      {!flat && (
        <>
          <path d={`M${W.leftX} ${W.topY} L194 ${W.topY} L194 520 L${W.leftX} 520 Z`} fill={C.pantsShadow} opacity="0.88" />
          <path d={`M${W.leftX - 1} ${W.topY + 1} Q210 ${W.topY + 17} ${W.rightX + 1} ${W.topY + 1} L${W.rightX + 1} 520 L${W.leftX - 1} 520 Z`} fill={`url(#${pfx}HemCast)`} />
          <path d={`M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 520 L202 520 L198 502 L194 520 L${W.leftX} 520 Z`} fill={`url(#${pfx}TwillWeave)`} opacity="0.85" />
        </>
      )}
      <line x1="194" y1="482" x2="194" y2="508" stroke={C.pantsInk} strokeWidth="2.1" opacity={flat ? 0.6 : 0.9} />
      <path d="M161 488 L184 488 L184 509 L172.5 516 L161 509 Z" fill="#131E30" stroke={ink(C.pantsInk)} strokeWidth={sw(1.15)} opacity={flat ? 0.46 : 1} />
      <path d="M163 492 L182 492" stroke="#476694" strokeWidth="1.1" opacity="0.6" />
      <circle cx="181" cy="491" r="1.2" fill="#94A3B8" opacity="0.7" />
      <path d="M206 488 L247 488 L247 510 L226.5 517 L206 510 Z" fill={C.pantsShadow} stroke={ink(C.pantsInk)} strokeWidth={sw(1.2)} opacity={flat ? 0.36 : 0.92} />
      <path d="M208 492 L245 492" stroke="#4A6B9C" strokeWidth="1.2" opacity="0.75" />
      <circle cx="209" cy="491" r="1.35" fill="#CBD5E1" opacity="0.82" />
      <circle cx="244" cy="491" r="1.35" fill="#CBD5E1" opacity="0.82" />

      {/* UPPER BODY */}
      <g transform={`translate(0, ${breathe})`}>
        {/* FAR ARM */}
        <g transform={`rotate(${leftArmDeg + 2} 152 258)`}>
          <g clipPath="url(#krqArmFarClip)">
            <path d={armFarPath} fill={C.skinShadow} />
            {!flat && (
              <>
                <path d={armFarPath} fill={`url(#${pfx}ArmFUni)`} />
                <path d="M120 320 L156 320 L156 356 Q138 364 120 354 Z" fill={`url(#${pfx}SleeveSh)`} opacity="0.72" />
                <path d={armFarPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          {!flat && (
            <path d="M135 278 C126 306 121 344 121 378 C121 392 120 400 121 410 C121 434 123 466 125.9 504" fill="none" stroke={C.skinInk} strokeWidth="1.25" />
          )}
          <KarthikRelaxedSideHand
            tx={133.5}
            ty={504}
            scaleX={0.78}
            scaleY={0.94}
            shaded
            gradUrl={flat ? undefined : `url(#${pfx}HandFGrad)`}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            clipId={`${pfx}HandFClip`}
            flat={flat}
          />
          <g clipPath="url(#krqSleeveFarClip)">
            <path d={rqSleeveFarPath} fill={C.shirtShadow} />
            {!flat && (
              <>
                <path d={rqSleeveFarPath} fill={`url(#${pfx}SleeveWrapL)`} opacity="0.5" />
                <rect x="120" y="236" width="38" height="102" fill={`url(#${pfx}CottonWeave)`} />
              </>
            )}
          </g>
          {!flat && <path d={rqSleeveFarPath} fill="none" stroke={C.shirtInk} strokeWidth="1.3" />}
          <path d="M124 318 L153 325" stroke={C.shirtInk} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.7" />
        </g>

        {/* REAR 3/4 TORSO (duplicate inner armhole line REMOVED!) */}
        <g clipPath="url(#krqTorsoClip)">
          <rect x="132" y="212" width="152" height="288" fill={C.shirtBase} />
          {!flat && (
            <>
              <rect x="132" y="212" width="152" height="288" fill={`url(#${pfx}ShirtWrap)`} opacity="0.88" />
              <rect x="132" y="212" width="152" height="288" fill={`url(#${pfx}ShirtBottomSh)`} />
              <path d="M136 222 L176 222 C173 310 173 392 179 492 L136 492 Z" fill={C.shirtShadow} opacity="0.62" />
              <ellipse cx="228" cy="252" rx="40" ry="26" fill={`url(#${pfx}ShoulderLit)`} />
            </>
          )}
          <line x1="140" y1="274" x2="274" y2="274" stroke={C.shirtInk} strokeWidth="1.8" opacity={flat ? 0.55 : 0.78} />
          <line x1="140" y1="270" x2="274" y2="270" stroke={C.shirtInk} strokeWidth="0.95" strokeDasharray="3 2.5" opacity="0.65" />
          <line x1="194" y1="274" x2="194" y2="334" stroke={C.shirtInk} strokeWidth="1.5" opacity={flat ? 0.4 : 0.55} />
          <path d="M188 275 L186 318 M200 275 L202 318" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.4" strokeLinecap="round" opacity={flat ? 0.44 : 0.75} />
          <path d="M214 294 Q228 310 232 332" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.35" strokeLinecap="round" opacity={flat ? 0.3 : 0.5} />
          <path d="M154 316 Q164 324 171 334 M164 434 Q170 452 167 472 M238 434 Q233 452 236 472" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.55" strokeLinecap="round" opacity={flat ? 0.45 : 0.72} />
          <path d="M156 464 Q210 478 264 464" fill="none" stroke={C.shirtInk} strokeWidth="1.05" strokeDasharray="3.5 2.5" opacity="0.6" />
          {!flat && <rect x="132" y="212" width="152" height="288" fill={`url(#${pfx}CottonWeave)`} pointerEvents="none" />}
        </g>
        {!flat && <path d={torsoPath} fill="none" stroke={C.shirtInk} strokeWidth="1.4" />}

        {/* NEAR ARM (sturdy 19.0px wrist + unified gradient hand!) */}
        <g transform={`rotate(${rightArmDeg - 2} 254 258)`}>
          <g clipPath="url(#krqArmNearClip)">
            <path d={armNearPath} fill={C.skinBase} />
            {!flat && (
              <>
                <path d={armNearPath} fill={`url(#${pfx}ArmNUni)`} />
                <ellipse cx="272" cy="396" rx="10" ry="14" fill={`url(#${pfx}KnuckleWarm)`} />
                <path d="M248 318 L282 318 L282 358 Q265 366 248 356 Z" fill={`url(#${pfx}SleeveSh)`} />
                <path d={armNearPath} fill={`url(#${pfx}SkinGrain)`} />
              </>
            )}
          </g>
          {!flat && (
            <>
              <path d="M250 278 C248 310 249 346 252 380 C253 392 253 402 255 412 C258 434 260.5 464 263.5 504" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
              <path d="M266 278 C273 304 278 336 280 368 C282 380 283 390 284 404 C286 432 284.5 466 282.5 504" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
            </>
          )}
          <path d="M258 398 Q268 402 276 397" fill="none" stroke={C.skinInk} strokeWidth="1.6" strokeLinecap="round" opacity={flat ? 0.42 : 0.6} />
          <KarthikRelaxedSideHand
            tx={273}
            ty={504}
            mirrorX
            scaleX={0.97}
            scaleY={0.98}
            gradUrl={flat ? undefined : `url(#${pfx}HandNGrad)`}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            warmUrl={flat ? undefined : `url(#${pfx}KnuckleWarm)`}
            clipId={`${pfx}HandNClip`}
            flat={flat}
          />
          <g clipPath="url(#krqSleeveNearClip)">
            <path d={rqSleeveNearPath} fill={C.shirtBase} />
            {!flat && (
              <>
                <path d={rqSleeveNearPath} fill={`url(#${pfx}SleeveWrapR)`} opacity="0.65" />
                <ellipse cx="264" cy="264" rx="22" ry="18" fill={`url(#${pfx}ShoulderLit)`} />
                <rect x="236" y="232" width="52" height="108" fill={`url(#${pfx}CottonWeave)`} />
              </>
            )}
          </g>
          {!flat && (
            <path d={`M${shR.x} ${shR.y} C${shR.x + 12} ${shR.y + 5} ${shR.x + 19} ${shR.y + 18} 279 270 L285 320`} fill="none" stroke={C.shirtInk} strokeWidth="1.35" />
          )}
          <path d={rqCuffNearPath} fill={C.shirtShadow} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          {!flat && <rect x="242" y="317" width="50" height="26" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#krqCuffNearClip)" />}
          <path d="M283 323 L247 330" stroke={C.shirtShadowDeep} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.72" />
        </g>

        {/* NECK + NAPE TENDON + COLLAR */}
        <g>
          <g clipPath="url(#krqNeckClip)">
            <path d={rqNeckPath} fill={C.skinBase} />
            {!flat && (
              <>
                <path d="M186 174 L203 174 L202 224 L184 224 Z" fill={C.skinShadow} opacity="0.46" />
                <path d="M184 174 L232 174 L232 206 Q206 216 184 204 Z" fill={`url(#${pfx}NeckShadow)`} />
                <path d={rqNeckPath} fill={`url(#${pfx}SkinGrain)`} />
                <path d="M214 198 L215 214" fill="none" stroke={C.skinInk} strokeWidth="1.15" strokeLinecap="round" opacity="0.45" />
              </>
            )}
          </g>
          <path d={rqNeckPath} fill="none" stroke={ink(C.skinInk)} strokeWidth={sw(1.25)} />
          <path d={rqCollarPath} fill={C.shirtBase} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          {!flat && <rect x="170" y="204" width="74" height="40" fill={`url(#${pfx}CottonWeave)`} clipPath="url(#krqCollarClip)" />}
          <path d="M173 228 Q202 238 241 230 L241 236 Q202 244 173 234 Z" fill={C.shirtShadow} opacity="0.82" />
          <path d="M175 217 Q202 212 238 220" fill="none" stroke={C.shirtInk} strokeWidth="0.95" strokeDasharray="2.5 2.5" opacity="0.65" />
        </g>

        {/* REAR 3/4 HEAD v24 (leveled crown & ear y~159.5, wavy organic hair clumps, crisp nape room!) */}
        <g transform={`translate(0 13) rotate(${headTilt} 206 192)`}>
          <KarthikEar
            cx={171.5}
            cy={146.5}
            side="left"
            scaleX={0.48}
            scaleY={0.82}
            fill={flat ? C.skinBase : "#9C5B36"}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            flat={flat}
            detailed={false}
          />
          <path d="M222 96 C236 104 244 120 244 138 C244 156 239 170 230 180 C224 186 216 187 206 182 L206 168 Z" fill={C.skinBase} />
          {!flat && (
            <>
              <path d="M222 96 C236 104 244 120 244 138 C244 156 239 170 230 180 C224 186 216 187 206 182 L206 168 Z" fill={`url(#${pfx}SkinGrain)`} />
              <path d="M210 180 C220 183 227 180 234 171 C238 166 240 160 242 154 L242 162 C239 171 235 177 229 181 C223 186 216 186 208 182 Z" fill={C.skinShadow} opacity="0.48" />
            </>
          )}
          <path d="M222 96 C236 104 244 120 244 138 C244 156 239 170 230 180 C225 185 218 186 211 184" fill="none" stroke={ink(C.skinInk)} strokeWidth={sw(1.25)} strokeLinecap="round" />
          <path
            d="M167.0 128
               C164.0 108 165.0 88 171.5 75
               C172.0 67 179.0 59 189.0 60
               C196.0 52 210.5 51 222.5 58
               C233.0 56 244.5 64 247.5 77
               C251.5 85 249.5 100 244.5 110
               C239.5 118 233.0 122 226.5 124
               C221.5 128 220.5 140 219.5 150
               C218.5 162 214.0 168 205.0 172
               L197.5 175 L191.5 171 L184.0 174
               C176.5 169 171.5 159 169.5 148
               C168.0 140 167.5 134 167.0 128 Z"
            fill={C.hairBase}
            stroke={ink(C.hairInk)}
            strokeWidth={sw(1.05)}
            strokeLinejoin="round"
          />
          {!flat && (
            <>
              <path d="M174 152 Q195 160 218 150 L214 168 Q194 178 174 168 Z" fill={C.hairBack} opacity="0.88" />
              <path d="M180 74 C194 60 214 60 228 72 C214 66 198 69 186 84 Z" fill={C.hairMid} />
              <path d="M196 63 C210 57 226 60 236 72 C224 66 210 64 198 70 Z" fill={C.hairHighlight} opacity="0.72" />
              <path d="M173 92 C182 80 196 82 202 100 C194 114 188 130 186 150 C180 134 176 114 173 92 Z" fill={C.hairMid} opacity="0.58" />
              <path d="M214 78 C226 74 238 82 244 98 C236 92 226 94 220 108 C216 96 212 86 214 78 Z" fill={C.hairMid} opacity="0.64" />
              <path d="M196 96 C206 110 212 130 210 152 C204 136 198 118 192 104 Z" fill={C.hairBack} opacity="0.72" />
              <KarthikHairStrands strands={RQ_HAIR_STRANDS} flat={flat} />
            </>
          )}
          <KarthikEar
            cx={223.5}
            cy={146.5}
            side="right"
            scaleX={0.8}
            scaleY={0.88}
            fill={C.skinBase}
            grainUrl={flat ? undefined : `url(#${pfx}SkinGrain)`}
            flat={flat}
          />
        </g>
      </g>
    </>
  );
};
