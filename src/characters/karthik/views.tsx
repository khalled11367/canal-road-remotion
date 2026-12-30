import React from "react";
import { KARTHIK_COLORS as C } from "./palette";
import { getTuckedWaist, KARTHIK_ANCHORS, pinOffset } from "./anchors";
import { KarthikEar, KarthikTextureDefs } from "./textures";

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

const getEyeDims = (expression: ViewProps["expression"], blink: number) => ({
  eyeRy: expression === "surprised" ? 10.6 : expression === "happy" ? 8.2 : 7.8,
  irisR: expression === "surprised" ? 5.2 : 6.2,
  eyeScaleY: Math.max(0.06, 1 - blink),
});

const inkOf = (flat: boolean, color: string) => (flat ? "none" : color);
const swOf = (flat: boolean, width = 1.3) => (flat ? 0 : width);

/** 3/4 View facing viewer's RIGHT (~35°) — exact same heights & baseline y = 855 */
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
  const { eyeRy, irisR, eyeScaleY } = getEyeDims(expression, blink);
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
  const sleeveFarPath = `M${shR.x} ${shR.y} C${shR.x + 10} ${shR.y + 4} ${shR.x + 17} ${shR.y + 15} 291 268 L300 318 C301 323 298 327 293 329 L268 336 C264 337 260 334 259 329 L256 264 Z`;
  const torsoPath = `M${A.neckL.x} ${A.neckL.y} L${A.shoulderL.x} ${A.shoulderL.y} C${A.shoulderL.x - 5} ${A.shoulderL.y + 3} ${A.shoulderL.x - 7} ${A.shoulderL.y + 10} ${A.shoulderL.x - 6} ${A.shoulderL.y + 21} L146 326 C152 374 154 422 ${A.hemLeftX} ${A.hemCornerY} C${A.hemLeftX} ${A.hemCornerY + 5} ${A.hemLeftX + 3} ${A.hemEdgeY - 1} ${A.hemLeftX + 9} ${A.hemEdgeY} Q214 ${A.hemEdgeY + 7} ${A.hemRightX - 11} ${A.hemEdgeY} C${A.hemRightX - 5} ${A.hemEdgeY - 1} ${A.hemRightX} ${A.hemCornerY + 5} ${A.hemRightX} ${A.hemCornerY} C270 422 272 374 273 324 L${A.shoulderR.x + 6} ${A.shoulderR.y + 20} C${A.shoulderR.x + 7} ${A.shoulderR.y + 10} ${A.shoulderR.x + 5} ${A.shoulderR.y + 3} ${A.shoulderR.x} ${A.shoulderR.y} L${A.neckR.x} ${A.neckR.y} Z`;
  const legNearPath = `M${W.leftX - 1} ${W.topY} L214 ${W.topY} L212 544 L203 664 L194 812 C193 817 189 820 183 820 L170 820 C164 820 160 816 160 811 L156 660 L150 532 Z`;
  const legFarPath = `M210 ${W.topY} L${W.rightX} ${W.topY} L268 534 L263 660 L256 811 C256 816 252 820 246 820 L234 820 C228 820 224 817 224 812 L219 664 L212 544 Z`;

  const nearBrow =
    expression === "focused"
      ? "M212.0 131.6 Q200.5 127.0 188.0 128.4 C192.4 127.6 196.4 127.8 201.4 129.0 C206.0 130.0 209.4 130.8 212.0 131.6 Z"
      : expression === "surprised"
        ? "M212.0 123.0 C210.4 117.4 204.2 114.4 196.8 115.6 C191.6 116.4 188.2 119.2 187.2 122.0 C191.6 120.2 195.8 119.0 200.4 119.2 C205.2 119.4 208.8 121.4 212.0 123.0 Z"
        : expression === "happy"
          ? "M212.0 127.6 C210.4 122.6 204.2 119.8 196.8 121.0 C191.6 121.8 188.2 124.4 187.2 127.0 C191.6 125.2 195.8 124.2 200.4 124.4 C205.2 124.6 208.8 126.4 212.0 127.6 Z"
          : "M212.0 130.0 C210.4 125.0 204.2 122.4 196.8 123.6 C191.6 124.4 188.2 127.0 187.2 129.6 C191.6 127.8 195.8 126.8 200.4 127.0 C205.2 127.2 208.8 128.8 212.0 130.0 Z";
  const farBrow =
    expression === "focused"
      ? "M223.8 131.6 Q232.6 127.2 241.8 128.4 C237.8 127.6 234.4 127.8 230.2 129.2 Z"
      : expression === "surprised"
        ? "M223.8 123.0 C225.2 117.8 230.2 115.2 236.2 116.2 C239.8 116.8 242.4 119.2 243.4 121.8 C239.8 120.2 236.4 119.2 232.8 119.4 C229.0 119.6 226.4 121.4 223.8 123.0 Z"
        : expression === "happy"
          ? "M223.8 127.6 C225.2 122.8 230.2 120.4 236.2 121.4 C239.8 122.0 242.4 124.2 243.4 126.6 C239.8 125.0 236.4 124.2 232.8 124.4 C229.0 124.6 226.4 126.4 223.8 127.6 Z"
          : "M223.8 130.0 C225.2 125.2 230.2 122.8 236.2 123.8 C239.8 124.4 242.4 126.6 243.4 129.0 C239.8 127.4 236.4 126.6 232.8 126.8 C229.0 127.0 226.4 128.8 223.8 130.0 Z";

  return (
    <>
      <defs>
        <KarthikTextureDefs prefix="ktq" flat={flat} />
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
        <clipPath id="ktqSleeveFarClip">
          <path d={sleeveFarPath} />
        </clipPath>
        <clipPath id="ktqNearEyeClip">
          <path d="M189.6 139.8 C193.0 134.0 207.0 134.0 210.4 139.8 C210.4 147.2 206.0 149.8 200.0 149.8 C194.0 149.8 189.6 147.2 189.6 139.8 Z" />
        </clipPath>
        <clipPath id="ktqFarEyeClip">
          <path d="M225.0 139.8 C227.6 134.4 238.4 134.4 241.0 139.8 C241.0 146.8 237.4 149.4 233.0 149.4 C228.6 149.4 225.0 146.8 225.0 139.8 Z" />
        </clipPath>
      </defs>

      {showShadow && <ellipse cx="212" cy="857" rx="88" ry="12" fill="#1E293B" opacity={flat ? 0.16 : 0.2} />}

      {/* FAR LEG */}
      <g id="tq-leg-far">
        <rect x="228" y="806" width="20" height="32" rx="7" fill={C.skinShadow} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        <path d={legFarPath} fill={C.pantsShadow} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        <path d="M225 655 Q239 662 253 655" fill="none" stroke={C.pantsInk} strokeWidth="2.1" strokeLinecap="round" opacity={flat ? 0.7 : 0.9} />
        <rect x="221" y="804" width="38" height="19" rx="5" fill="#131D2E" stroke={ink(C.pantsInk)} strokeWidth={sw(1.25)} />
        <path d="M222 806 Q240 812 258 806" fill="none" stroke="#2D4366" strokeWidth="2.4" opacity="0.6" />
        <path
          d="M225 823 C221 827 220 835 220 845 L220 848 C220 852 223 854 227 854 L288 854 C294 854 297 850 295 844 C292 835 282 830 266 828 L249 821 C242 825 232 825 225 823 Z"
          fill={C.shoeShade}
          stroke={ink(C.shoeInk)}
          strokeWidth={sw(1.2)}
        />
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
        <rect x="168" y="806" width="21" height="32" rx="7" fill={C.skinBase} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && <rect x="168" y="806" width="21" height="14" fill={C.skinShadow} opacity="0.6" />}
        <path d={legNearPath} fill={C.pantsBase} />
        {!flat && (
          <>
            <path d="M196 468 L214 468 L212 544 L203 664 L194 812 L185 812 L191 664 L197 544 Z" fill={C.pantsShadow} opacity="0.88" />
            <path d="M150 532 L156 660 L160 811 L168 811 L163 660 L158 532 Z" fill={C.pantsHighlight} opacity="0.3" />
          </>
        )}
        {!flat && <path d={legNearPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <path d="M165 656 Q179 663 193 655" fill="none" stroke={C.pantsInk} strokeWidth="2.2" strokeLinecap="round" opacity={flat ? 0.65 : 0.92} />
        <path d="M164 664 Q179 670 193 663" fill="none" stroke={C.pantsInk} strokeWidth="1.4" strokeLinecap="round" opacity={flat ? 0.48 : 0.62} />
        <path d="M156 510 Q171 520 182 530" fill="none" stroke={C.pantsShadow} strokeWidth="1.8" strokeLinecap="round" opacity={flat ? 0.55 : 0.95} />
        <path d="M155 526 Q168 534 176 542" fill="none" stroke={C.pantsShadow} strokeWidth="1.35" strokeLinecap="round" opacity={flat ? 0.44 : 0.8} />
        <path d="M154 484 L158 658 L161 803" fill="none" stroke="#476694" strokeWidth="1.15" strokeDasharray="4 3.5" opacity={flat ? 0.48 : 0.6} />
        <path d="M162 796 Q177 801 192 796" fill="none" stroke={C.pantsInk} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.52 : 0.85} />
        <rect x="157" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        <path d="M158 806 Q177 812 196 806" fill="none" stroke="#36517A" strokeWidth="2.4" opacity="0.82" />
        <path
          d="M162 823 C158 827 157 835 157 845 L157 848 C157 852 160 854 164 854 L236 854 C242 854 245 850 243 844 C240 835 230 830 212 828 L190 821 C182 825 170 825 162 823 Z"
          fill={C.shoeUpper}
          stroke={ink(C.shoeInk)}
          strokeWidth={sw(1.2)}
        />
        {!flat && <path d="M210 828 C230 830 240 835 243 844 L214 845 Z" fill={C.shoeShade} opacity="0.52" />}
        <path d="M162 823 C158 827 157 835 157 844 L171 844 L172 824 Z" fill={C.shoeAccent} />
        <path d="M204 829 L196 827 L189 845 L198 845 Z" fill={C.shoeAccent} />
        <path d="M192 826 L185 824 L178 845 L186 845 Z" fill={C.shoeStripe} />
        <path d="M214 832 L207 834 M208 829 L202 831 M203 826 L196 828" stroke={C.shoeAccent} strokeWidth="2" strokeLinecap="round" />
        <path d="M240 842 C231 834 218 831 206 831" fill="none" stroke="#9E998E" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M162 823 C158 817 163 815 166 821" fill="none" stroke={C.shoeStripe} strokeWidth="2.6" strokeLinecap="round" />
        <path
          d="M157 845 L243 845 L243 849 C243 853 240 855 236 855 L163 855 C159 855 156 852 157 847 Z"
          fill={C.shoeSole}
          stroke={ink(C.pantsInk)}
          strokeWidth={sw(1.2)}
        />
        <line x1="159" y1="849.5" x2="241" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.72" />
      </g>

      {/* Pelvis bridge + hem cast shadow (derived from shared waist pins!) */}
      <path d={`M${W.leftX + 1} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L216 514 L212 498 L206 514 L${W.leftX} 514 Z`} fill={C.pantsBase} />
      <path d={`M216 ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L216 514 Z`} fill={C.pantsShadow} opacity={flat ? 0.5 : 0.72} />
      <path d={`M${W.leftX} ${W.topY + 2} Q214 ${W.topY + 17} ${W.rightX + 2} ${W.topY + 2} L${W.rightX + 2} ${W.topY + 18} Q214 ${W.topY + 30} ${W.leftX} ${W.topY + 16} Z`} fill={C.pantsInk} opacity={flat ? 0.32 : 0.48} />

      {/* UPPER BODY */}
      <g transform={`translate(0, ${breathe})`}>
        {/* FAR ARM */}
        <g transform={`rotate(${leftArmDeg} 266 258)`}>
          <path d="M280 278 C290 308 296 352 299 398 C302 426 300 468 299 512 L284 512 C280 468 273 424 268 398 C264 358 261 312 260 278 Z" fill={C.skinShadow} />
          {!flat && (
            <path d="M280 278 C290 308 296 352 299 398 C302 426 300 468 299 510" fill="none" stroke={C.skinInk} strokeWidth="1.25" />
          )}
          <path d="M299 506 C301 516 301 527 299 536 C298 542 294 545 289 545 C285 545 282 541 281 535 C280 526 281 516 284 506 Z" fill={C.skinShadow} />
          {!flat && (
            <path d="M299 508 C301 518 301 527 299 536 C298 542 294 545 289 545 C285 545 282 541 281 535 C280 526 281 517 284 508" fill="none" stroke={C.skinInk} strokeWidth="1.25" />
          )}
          <path
            d={sleeveFarPath}
            fill={C.shirtShadow}
            stroke={ink(C.shirtInk)}
            strokeWidth={sw(1.3)}
          />
          {!flat && (
            <rect
              x="252"
              y="242"
              width="52"
              height="98"
              fill="url(#ktqCottonWeave)"
              clipPath="url(#ktqSleeveFarClip)"
            />
          )}
        </g>

        {/* TORSO */}
        <g clipPath="url(#ktqTorsoClip)">
          <rect x="124" y="212" width="170" height="288" fill={C.shirtBase} />
          {!flat && (
            <>
              <path d="M248 222 L292 222 L280 496 L242 496 L246 324 Z" fill={C.shirtShadow} opacity="0.88" />
              <path d="M136 238 L184 222 L192 238 L146 260 Z" fill={C.shirtHighlight} opacity="0.34" />
            </>
          )}
          <path d="M140 239 Q149 278 147 324" fill="none" stroke={C.shirtInk} strokeWidth="2.0" strokeLinecap="round" opacity={flat ? 0.62 : 0.72} />
          {!flat && <path d="M237 308 L260 308 L260 337 L248.5 343 L237 337 Z" fill={C.shirtShadowDeep} opacity="0.42" />}
          <rect x="247" y="288" width="4" height="19" rx="1.4" fill="#2A3548" stroke={ink("#0F172A")} strokeWidth={sw(0.8)} />
          <path d="M234 304 L257 304 L257 334 L245.5 340 L234 334 Z" fill={flat ? C.shirtShadow : C.shirtBase} opacity={flat ? 0.36 : 1} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          <path d="M236 308 L255 308" stroke={C.shirtInk} strokeWidth="0.9" strokeDasharray="2 2" opacity="0.65" />
          <path d="M161 320 Q171 326 177 338 M162 332 Q169 337 174 345" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.6" strokeLinecap="round" opacity={flat ? 0.52 : 0.85} />
          <path d="M170 440 Q176 456 174 474 M254 440 Q250 456 252 474" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.55" strokeLinecap="round" opacity={flat ? 0.48 : 0.8} />
          <path d="M151 478 L156 472 L160 482 Z" fill={C.pantsBase} opacity="0.92" />
          {!flat && <path d="M148 470 Q214 484 272 470 L272 488 Q214 496 148 488 Z" fill={C.shirtShadow} opacity="0.68" />}
          <path d="M148 475 Q214 484 272 475" fill="none" stroke={C.shirtInk} strokeWidth="1.1" strokeDasharray="3.5 2.5" opacity="0.58" />
          <rect x="212" y="276" width="14" height="214" fill={C.shirtHighlight} opacity={flat ? 0.28 : 0.4} />
          <line x1="212" y1="276" x2="212" y2="490" stroke={C.shirtInk} strokeWidth="1.2" opacity="0.55" />
          <line x1="226" y1="276" x2="226" y2="490" stroke={C.shirtInk} strokeWidth="1.4" opacity={flat ? 0.52 : 0.82} />
          {[302, 344, 386, 428, 466].map((by) => (
            <g key={by}>
              <circle cx="219" cy={by} r="3.4" fill={C.shirtShadowDeep} stroke={ink(C.shirtInk)} strokeWidth={sw(0.8)} />
              <circle cx="218.2" cy={by - 0.8} r="0.95" fill="#FFF8DC" opacity="0.78" />
            </g>
          ))}
          {!flat && <rect x="124" y="212" width="170" height="288" fill="url(#ktqCottonWeave)" pointerEvents="none" />}
        </g>
        {!flat && <path d={torsoPath} fill="none" stroke={C.shirtInk} strokeWidth="1.4" />}

        {/* NEAR ARM (open seamless wrist!) */}
        <g transform={`rotate(${rightArmDeg} 146 258)`}>
          <path d="M132 278 C120 308 112 352 108 398 C104 426 105 468 105 512 L121 512 C126 468 135 424 141 398 C147 358 152 312 155 278 Z" fill={C.skinBase} />
          {!flat && (
            <>
              <path d="M120 322 L152 322 L149 354 Q133 360 116 352 Z" fill={C.skinShadow} opacity="0.82" />
              <path d="M139 308 L127 398 L115 512 L121 512 C126 468 135 424 141 398 C147 358 152 312 155 278 Z" fill={C.skinShadow} opacity="0.52" />
              <path d="M132 278 C120 308 112 352 108 398 C104 426 105 468 105 510" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
              <path d="M155 278 C152 312 147 358 141 398 C135 424 126 468 121 510" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
            </>
          )}
          <path d="M118 398 Q128 403 136 397" fill="none" stroke={C.skinInk} strokeWidth="1.8" strokeLinecap="round" opacity={flat ? 0.55 : 0.7} />
          <g>
            <path d="M105 506 C103 516 103 527 105 536 C106 542 110 545 115 545 C119 545 122 541 123 535 C124 526 123 516 121 506 Z" fill={C.skinBase} />
            <path d="M115 506 L115 545 C119 545 122 541 123 535 C124 526 123 516 121 506 Z" fill={C.skinShadow} opacity="0.46" />
            <path d="M118 512 C123 514 126 520 126 527 C126 531 124 533 121 533 L119 518 Z" fill={C.skinBase} />
            {!flat && (
              <>
                <path d="M105 508 C103 518 103 527 105 536 C106 542 110 545 115 545 C119 545 122 541 123 535 C124 526 123 517 121 508" fill="none" stroke={C.skinInk} strokeWidth="1.25" />
                <path d="M118 512 C123 514 126 520 126 527 C126 531 124 533 121 533" fill="none" stroke={C.skinInk} strokeWidth="1.2" />
              </>
            )}
          </g>
          {/* Flush near shoulder-to-sleeve line pinned to shared shoulderL */}
          <path d={sleeveNearPath} fill={C.shirtBase} stroke={ink(C.shirtInk)} strokeWidth={sw(1.35)} />
          {!flat && (
            <>
              <path d="M122 270 C127 254 136 244 146 240 L145 253 C136 256 128 264 125 279 Z" fill={C.shirtHighlight} opacity="0.34" />
              <path d="M149 262 L142 332 L149 337 C153 338 157 335 158 330 L164 264 Z" fill={C.shirtShadow} opacity="0.68" />
              <rect x="108" y="236" width="60" height="106" fill="url(#ktqCottonWeave)" clipPath="url(#ktqSleeveNearClip)" />
            </>
          )}
          <path d="M111 316 L152 326 L149 338 C148 340 145 340 142 339 L110 330 C107 329 106 326 107 323 Z" fill={C.shirtShadow} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          <path d="M112 322 L149 331" stroke={C.shirtShadowDeep} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.7" />
        </g>

        {/* NECK & COLLAR (clipped soft chin shadow — ZERO neckband!) */}
        <g>
          <path d="M180 218 Q210 207 238 218 L242 234 Q210 223 176 234 Z" fill={C.shirtShadowDeep} stroke={ink(C.shirtInk)} strokeWidth={sw(1.2)} />
          <g clipPath="url(#ktqNeckClip)">
            <path d={neckPath} fill={C.skinBase} />
            <path d="M214 184 L236 184 L236 282 L218 282 L214 234 Z" fill={C.skinShadow} opacity={flat ? 0.35 : 0.48} />
            {!flat ? (
              <>
                <path d="M186 184 L234 184 L234 218 Q210 232 186 218 Z" fill="url(#ktqNeckShadow)" />
                <path d={neckPath} fill="url(#ktqSkinGrain)" />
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
              <rect x="166" y="214" width="54" height="66" fill="url(#ktqCottonWeave)" clipPath="url(#ktqCollarLClip)" />
              <rect x="216" y="214" width="36" height="66" fill="url(#ktqCottonWeave)" clipPath="url(#ktqCollarRClip)" />
            </>
          )}
          <path d="M184 222 L173 234 L187 256 L212 271 M235 222 L245 234 L235 256 L221 271" fill="none" stroke={C.shirtInk} strokeWidth="0.95" strokeDasharray="2.5 2.5" opacity="0.62" />
        </g>

        {/* HEAD */}
        <g transform={`rotate(${headTilt} 208 192)`}>
          <path d="M164 126 C160 94 179 67 212 66 C244 66 258 92 254 126 C252 140 247 151 244 154 L173 154 C169 149 166 140 164 126 Z" fill={C.hairBack} />
          <KarthikEar
            cx={171.5}
            cy={145}
            side="left"
            fill={C.skinBase}
            grainUrl={flat ? undefined : "url(#ktqSkinGrain)"}
            flat={flat}
          />

          <g clipPath="url(#ktqFaceClip)">
            <rect x="166" y="76" width="88" height="128" fill={C.skinBase} />
            {!flat && (
              <>
                <ellipse cx="192" cy="158" rx="14" ry="8" fill="url(#ktqCheekBlush)" />
                <path d="M218 84 C236 94 246 118 244 150 C241 176 228 193 206 200 L254 200 L254 82 Z" fill="url(#ktqJawGrad)" />
                <ellipse cx="192" cy="122" rx="17" ry="12" fill="url(#ktqKeyGlow)" />
                <ellipse cx="194" cy="154" rx="12" ry="7.5" fill="url(#ktqKeyGlow)" opacity="0.8" />
                <path d="M168 114 C188 104 208 108 224 102 C238 97 248 104 252 114 L252 78 L168 78 Z" fill="url(#ktqBangsGrad)" />
                <path d="M219 141 L226 158 Q222 164 212 162 L216 165 Q224 167 228 161 Z" fill={C.skinShadow} opacity="0.34" />
                <rect x="166" y="76" width="88" height="128" fill="url(#ktqSkinGrain)" />
              </>
            )}
          </g>
          {!flat && <path d={facePath} fill="none" stroke={C.skinInk} strokeWidth="1.3" />}

          <g transform={`translate(200 141) scale(1 ${eyeScaleY}) translate(-200 -141)`}>
            {!flat && (
              <path d="M191 133.5 Q200 129.0 209 133.5" fill="none" stroke={C.skinShadowDeep} strokeWidth="0.95" strokeLinecap="round" opacity="0.32" />
            )}
            <g clipPath="url(#ktqNearEyeClip)">
              <ellipse cx="200" cy="142.2" rx="10.4" ry={eyeRy} fill={C.sclera} />
              {!flat && <path d="M189 140.8 Q200 133.0 211 140.8 Q200 136.0 189 140.8 Z" fill="#C9C4B8" opacity="0.82" />}
              <circle cx="203" cy="141.6" r={irisR + 0.35} fill="#2A170E" />
              {!flat && <path d="M197.8 142.8 A5.5 5.5 0 0 0 208.2 142.8 A5.8 3.2 0 0 1 197.8 142.8 Z" fill="#63361F" />}
              <circle cx="203" cy="141.6" r={expression === "surprised" ? 2.5 : 3.05} fill="#120A07" />
              <circle cx="205.5" cy="138.8" r="2.0" fill={C.catchlight} />
              {!flat && <circle cx="200.6" cy="144.6" r="0.92" fill={C.catchlight} opacity="0.64" />}
            </g>
            <path d="M189.0 140.2 C192.4 133.0 207.6 133.0 211.0 140.2 C207.0 135.4 193.0 135.4 189.0 140.2 Z" fill={C.hairBase} />
            {!flat && <path d="M193 150.2 Q200 152.2 207 150.0" fill="none" stroke={C.skinInk} strokeWidth="1.05" strokeLinecap="round" opacity="0.44" />}
          </g>

          <g transform={`translate(233 141) scale(1 ${eyeScaleY}) translate(-233 -141)`}>
            {!flat && (
              <path d="M226 133.8 Q233 129.6 240 133.8" fill="none" stroke={C.skinShadowDeep} strokeWidth="0.9" strokeLinecap="round" opacity="0.32" />
            )}
            <g clipPath="url(#ktqFarEyeClip)">
              <ellipse cx="233" cy="142.2" rx="8.1" ry={eyeRy * 0.96} fill={C.sclera} />
              {!flat && <path d="M224 140.8 Q233 133.6 242 140.8 Q233 136.4 224 140.8 Z" fill="#C2BDB1" opacity="0.86" />}
              <circle cx="235" cy="142.0" r={irisR * 0.88} fill="#2A170E" />
              {!flat && <path d="M231 143.0 A4.4 4.4 0 0 0 239 143.0 A4.8 2.6 0 0 1 231 143.0 Z" fill="#63361F" />}
              <circle cx="235" cy="142.0" r={expression === "surprised" ? 2.1 : 2.5} fill="#120A07" />
              <circle cx="237" cy="139.4" r="1.65" fill={C.catchlight} />
            </g>
            <path d="M224.6 140.2 C227.4 133.4 238.6 133.4 241.4 140.2 C238.2 135.8 227.8 135.8 224.6 140.2 Z" fill={C.hairBase} />
            {!flat && <path d="M228 149.8 Q233 151.6 238 149.6" fill="none" stroke={C.skinInk} strokeWidth="1.0" strokeLinecap="round" opacity="0.42" />}
          </g>

          {blink > 0.72 && (
            <>
              <path d="M190 142 Q200 147 210 142" fill="none" stroke={C.hairBase} strokeWidth="2.7" strokeLinecap="round" />
              <path d="M225 142 Q233 146 241 142" fill="none" stroke={C.hairBase} strokeWidth="2.5" strokeLinecap="round" />
            </>
          )}

          <path d={nearBrow} fill={C.brow} />
          <path d={farBrow} fill={C.brow} />

          {!flat && (
            <>
              <path d="M217.5 145 L221 157.8" fill="none" stroke={C.skinHighlight} strokeWidth="1.35" strokeLinecap="round" opacity="0.34" />
              <ellipse cx="221.2" cy="159" rx="1.6" ry="1.0" fill={C.skinHighlight} opacity="0.34" />
            </>
          )}
          <path d="M219 144 L225 160 Q222 165 213 163" fill="none" stroke={flat ? C.skinShadow : C.skinInk} strokeWidth={flat ? 2.5 : 2.0} strokeLinecap="round" strokeLinejoin="round" opacity={flat ? 1 : 0.72} />
          {!flat && (
            <>
              <ellipse cx="216.2" cy="162.4" rx="1.2" ry="0.7" fill={C.skinShadowDeep} opacity="0.52" />
              <ellipse cx="222.2" cy="162.2" rx="1.3" ry="0.75" fill={C.skinShadowDeep} opacity="0.62" />
            </>
          )}

          {mouth === "talk" || mouth === "wide" ? (
            <g>
              <path d="M210 173 Q220 175 229 173 Q228 184 219 185 Q211 184 210 173 Z" fill="#5B2A22" />
              <path d="M212 174 Q220 176 227 174 L226 177 Q220 178 213 177 Z" fill="#FAF8F4" />
            </g>
          ) : (
            <g>
              {!flat && <path d="M211 177.2 Q219.5 181 227.5 175.8 Q220 183.4 211 177.2 Z" fill={C.lipTint} opacity="0.3" />}
              <path d="M208 174 Q219 181 229 173" fill="none" stroke={C.skinInk} strokeWidth="2.25" strokeLinecap="round" />
            </g>
          )}

          <path d="M168 126 C163 102 168 82 178 71 C188 60 206 56 222 58 C237 60 248 68 253 81 C258 93 255 110 249 124 C246 116 244 109 240 103 C232 92 222 89 210 94 C200 97 192 104 184 105 C178 106 174 116 172 126 Z" fill={C.hairBase} stroke={ink(C.hairInk)} strokeWidth={sw(1.1)} />
          <path d="M174 74 C170 64 180 60 191 64 C189 55 204 52 220 58 C229 53 242 60 247 70 C254 69 258 76 254 85 C242 74 228 69 212 72 C194 74 182 75 174 74 Z" fill={C.hairBase} />
          <path d="M173 118 L179 119 L177 136 Q175 138 173 132 Z" fill={C.hairBase} />
          {!flat && (
            <>
              <path d="M183 78 C197 66 216 62 232 69 C218 69 201 74 188 83 Z" fill={C.hairMid} />
              <path d="M196 70 C208 64 221 63 230 68 C220 68 208 70 198 74 Z" fill={C.hairHighlight} opacity="0.58" />
              <path d="M218 82 C227 78 237 80 243 87 C235 85 226 84 218 86 Z" fill={C.hairMid} opacity="0.88" />
              <g fill="none" strokeLinecap="round" opacity="0.68">
                <path d="M175 102 C187 79 212 67 240 77" stroke={C.hairHighlight} strokeWidth="0.9" />
                <path d="M182 93 C196 75 218 69 239 83" stroke={C.hairMid} strokeWidth="1.1" />
                <path d="M179 84 C196 66 222 61 244 75" stroke={C.hairHighlight} strokeWidth="0.8" />
                <path d="M194 96 C207 83 224 79 240 90" stroke={C.hairHighlight} strokeWidth="0.75" />
                <path d="M188 73 C202 61 220 59 236 67" stroke="#6B6287" strokeWidth="0.7" opacity="0.62" />
              </g>
            </>
          )}
        </g>
      </g>
    </>
  );
};

/** True Side Profile View facing viewer's RIGHT — strictly ONE eye, real profile nose/jaw, natural S-curve */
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
  const { eyeRy, irisR, eyeScaleY } = getEyeDims(expression, blink);
  const ink = (c: string) => inkOf(flat, c);
  const sw = (w = 1.3) => swOf(flat, w);

  const A = KARTHIK_ANCHORS.side;
  const W = getTuckedWaist(A);

  const sideLegPath = `M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} C254 522 251 584 243 656 C239 714 233 768 230 812 C229 817 225 820 219 820 L199 820 C193 820 190 816 190 811 C188 776 179 730 177 694 C176 676 180 662 180 650 C172 590 171 532 ${W.leftX} ${W.topY} Z`;
  const sideTorsoPath = `M${A.neckL.x} ${A.neckL.y} C170 232 162 254 164 282 C166 318 172 356 172 396 C172 426 ${A.hemLeftX} 452 ${A.hemLeftX} ${A.hemCornerY} C${A.hemLeftX} 477 179 483 187 ${A.hemEdgeY} L242 ${A.hemEdgeY} C250 483 ${A.hemRightX} 477 ${A.hemRightX} ${A.hemCornerY} C252 434 248 394 252 354 C258 308 258 256 ${A.neckR.x} ${A.neckR.y} Z`;
  const sideNeckPath = "M191 174 L226 184 L232 224 L186 226 Z";
  const sideCollarPath = "M182 218 L230 220 L238 238 L225 256 L186 232 Z";
  const sideSleevePath = "M185 260 C186 239 197 229 211 232 C221 235 227 248 227 270 L227 326 L185 326 Z";
  const sideFacePath =
    "M186 88 C220 85 239 98 242 122 C243 132 242 138 245 144 C250 152 252 158 249 162 C247 165 242 165 241 168 C241 171 242 174 240 177 C240 180 239 183 237 185 C238 190 235 196 227 197 C217 196 207 190 198 182 C191 176 186 168 184 156 C181 140 178 116 186 88 Z";

  return (
    <>
      <defs>
        <KarthikTextureDefs prefix="kside" flat={flat} />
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
        <clipPath id="ksideEyeClip">
          <path d="M220.4 139.2 C223.2 133.4 235.2 133.4 237.8 139.2 C237.8 146.4 233.8 148.8 229.0 148.8 C224.2 148.8 220.4 146.4 220.4 139.2 Z" />
        </clipPath>
        <clipPath id="ksideTorsoClip">
          <path d={sideTorsoPath} />
        </clipPath>
      </defs>

      {showShadow && <ellipse cx="212" cy="857" rx="82" ry="12" fill="#1E293B" opacity={flat ? 0.16 : 0.2} />}

      {/* PROFILE LEG & SNEAKER */}
      <g id="side-leg">
        <rect x="200" y="806" width="22" height="32" rx="7" fill={C.skinBase} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && <rect x="200" y="806" width="22" height="14" fill={C.skinShadow} opacity="0.62" />}
        <path d={sideLegPath} fill={C.pantsBase} />
        {!flat && (
          <>
            <path d="M174 468 L192 468 C188 534 192 598 195 654 C193 676 196 720 199 812 L190 812 C188 776 179 730 177 694 C176 676 180 662 180 650 C172 590 168 528 174 468 Z" fill={C.pantsShadow} opacity="0.86" />
            <path d="M174 478 Q214 494 254 478 L254 494 Q214 506 174 494 Z" fill={C.pantsInk} opacity="0.48" />
          </>
        )}
        {!flat && <path d={sideLegPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <path d="M214 654 Q227 660 237 654" fill="none" stroke={C.pantsInk} strokeWidth="2.1" strokeLinecap="round" opacity={flat ? 0.65 : 0.9} />
        <path d="M181 644 Q195 650 205 643 M180 658 Q194 664 203 659" fill="none" stroke={C.pantsInk} strokeWidth="1.5" strokeLinecap="round" opacity={flat ? 0.55 : 0.78} />
        <path d="M216 496 Q226 516 236 524" fill="none" stroke="#476694" strokeWidth="1.6" strokeLinecap="round" opacity="0.62" />
        <path d="M210 492 L212 652 L210 803" fill="none" stroke="#476694" strokeWidth="1.1" strokeDasharray="4 3.5" opacity={flat ? 0.48 : 0.58} />
        <path d="M195 796 Q210 801 226 796" fill="none" stroke={C.pantsInk} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.54 : 0.88} />
        <rect x="188" y="804" width="44" height="19" rx="5" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        <path d="M189 806 Q210 812 231 806" fill="none" stroke="#36517A" strokeWidth="2.4" opacity="0.82" />
        <path
          d="M188 823 C184 827 183 835 183 845 L183 848 C183 852 186 854 190 854 L270 854 C276 854 279 850 277 844 C274 835 264 830 244 828 L220 821 C211 825 196 825 188 823 Z"
          fill={C.shoeUpper}
          stroke={ink(C.shoeInk)}
          strokeWidth={sw(1.2)}
        />
        {!flat && <path d="M242 828 C264 830 274 835 277 844 L245 845 Z" fill={C.shoeShade} opacity="0.52" />}
        <path d="M188 823 C184 827 183 835 183 844 L199 844 L200 824 Z" fill={C.shoeAccent} />
        <path d="M233 829 L225 827 L218 845 L227 845 Z" fill={C.shoeAccent} />
        <path d="M221 826 L214 824 L207 845 L215 845 Z" fill={C.shoeStripe} />
        <path d="M243 832 L236 834 M237 829 L231 831 M232 826 L225 828" stroke={C.shoeAccent} strokeWidth="2" strokeLinecap="round" />
        <path d="M274 842 C264 834 250 831 236 831" fill="none" stroke="#9E998E" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M191 823 C187 817 192 815 195 821" fill="none" stroke={C.shoeStripe} strokeWidth="2.6" strokeLinecap="round" />
        <path
          d="M183 845 L277 845 L277 849 C277 853 274 855 270 855 L189 855 C185 855 182 852 183 847 Z"
          fill={C.shoeSole}
          stroke={ink(C.pantsInk)}
          strokeWidth={sw(1.2)}
        />
        <line x1="185" y1="849.5" x2="275" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.72" />
        <path d="M202 854 L204 851 M218 854 L220 851 M234 854 L236 851 M250 854 L252 851 M264 854 L266 851" stroke="#475569" strokeWidth="1.4" opacity="0.65" />
      </g>

      {/* UPPER BODY */}
      <g transform={`translate(0, ${breathe})`}>
        <g clipPath="url(#ksideTorsoClip)">
          <rect x="158" y="214" width="104" height="282" fill={C.shirtBase} />
          {!flat && (
            <>
              <path d="M160 220 L192 220 L194 492 L160 492 Z" fill={C.shirtShadow} opacity="0.82" />
              <path d="M240 226 L262 260 L258 486 L244 486 Z" fill={C.shirtHighlight} opacity="0.32" />
              <path d="M172 470 Q214 482 256 470 L256 488 L172 488 Z" fill={C.shirtShadow} opacity="0.68" />
            </>
          )}
          <path d="M206 328 L206 468" fill="none" stroke={C.shirtInk} strokeWidth="1.1" strokeDasharray="4 3.5" opacity="0.52" />
          <path d="M218 334 Q232 340 241 352 M180 434 Q188 450 186 468 M236 438 Q232 454 235 469" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.55" strokeLinecap="round" opacity={flat ? 0.5 : 0.8} />
          <path d="M174 475 Q214 483 254 475" fill="none" stroke={C.shirtInk} strokeWidth="1.1" strokeDasharray="3.5 2.5" opacity="0.55" />
          <path d="M198 484 L206 469 L214 484 Z" fill={C.pantsBase} opacity="0.92" />
          {!flat && <rect x="158" y="214" width="104" height="282" fill="url(#ksideCottonWeave)" pointerEvents="none" />}
        </g>
        {!flat && <path d={sideTorsoPath} fill="none" stroke={C.shirtInk} strokeWidth="1.4" />}

        {/* SLANTED PROFILE NECK (clipped soft chin shadow!) + COLLAR */}
        <g>
          <g clipPath="url(#ksideNeckClip)">
            <path d={sideNeckPath} fill={C.skinBase} />
            {!flat ? (
              <>
                <path d="M188 182 L232 182 L232 216 Q210 226 188 214 Z" fill="url(#ksideNeckShadow)" />
                <path d={sideNeckPath} fill="url(#ksideSkinGrain)" />
              </>
            ) : (
              <path d="M192 184 C202 198 214 205 230 202 L228 184 Z" fill={C.skinShadow} opacity="0.34" />
            )}
          </g>
          <path d={sideNeckPath} fill="none" stroke={ink(C.skinInk)} strokeWidth={sw(1.25)} />
          <path d={sideCollarPath} fill={flat ? C.shirtBase : C.shirtHighlight} stroke={ink(C.shirtInk)} strokeWidth={sw(1.35)} strokeLinejoin="round" />
          {!flat && <rect x="180" y="216" width="60" height="42" fill="url(#ksideCottonWeave)" clipPath="url(#ksideCollarClip)" />}
          <path d="M186 232 L225 256 L221 264 L180 236 Z" fill={C.shirtShadow} opacity="0.78" />
        </g>

        {/* NEAR ARM (open seamless wrist!) */}
        <g transform={`rotate(${rightArmDeg} 206 258)`}>
          <path d="M193 278 C189 318 188 360 192 398 C196 432 204 474 208 512 L224 512 C226 474 225 432 221 398 C220 358 221 314 218 278 Z" fill={C.skinBase} />
          {!flat && (
            <>
              <path d="M188 320 L224 320 L222 350 Q206 356 189 348 Z" fill={C.skinShadow} opacity="0.82" />
              <path d="M193 278 L202 278 C199 328 199 368 202 398 C205 434 211 474 214 512 L208 512 C204 474 196 432 192 398 C188 360 189 318 193 278 Z" fill={C.skinShadow} opacity="0.56" />
              <path d="M193 278 C189 318 188 360 192 398 C196 432 204 474 208 510" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
              <path d="M218 278 C221 314 220 358 221 398 C225 432 226 474 224 510" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
            </>
          )}
          <path d="M197 398 Q208 403 218 397" fill="none" stroke={C.skinInk} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.55 : 0.68} />
          <path d="M208 506 C206 516 206 527 208 536 C210 542 214 545 219 545 C223 545 226 541 227 535 C228 526 226 516 224 506 Z" fill={C.skinBase} />
          <path d="M220 506 L219 545 C223 545 226 541 227 535 C228 526 226 516 224 506 Z" fill={C.skinShadow} opacity="0.46" />
          <path d="M222 512 C227 514 230 520 230 527 C230 531 227 533 224 533 L222 518 Z" fill={C.skinBase} />
          {!flat && (
            <>
              <path d="M208 508 C206 518 206 527 208 536 C210 542 214 545 219 545 C223 545 226 541 227 535 C228 526 226 517 224 508" fill="none" stroke={C.skinInk} strokeWidth="1.25" />
              <path d="M222 512 C227 514 230 520 230 527 C230 531 227 533 224 533" fill="none" stroke={C.skinInk} strokeWidth="1.2" />
            </>
          )}
          {/* Rounded natural side sleeve cap under collar (replaces flat top chop!) */}
          <path d={sideSleevePath} fill={C.shirtBase} stroke={ink(C.shirtInk)} strokeWidth={sw(1.35)} />
          {!flat && (
            <>
              <path d="M185 260 C186 244 192 235 200 232 L200 326 L185 326 Z" fill={C.shirtShadow} opacity="0.72" />
              <path d="M214 238 C221 243 225 254 226 270 L225 318 L215 318 Z" fill={C.shirtHighlight} opacity="0.28" />
              <rect x="184" y="228" width="46" height="100" fill="url(#ksideCottonWeave)" clipPath="url(#ksideSleeveClip)" />
            </>
          )}
          <rect x="184" y="318" width="44" height="14" rx="4" fill={C.shirtShadow} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          <line x1="186" y1="324" x2="226" y2="324" stroke={C.shirtShadowDeep} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.7" />
        </g>

        {/* PROFILE HEAD */}
        <g transform={`rotate(${headTilt} 206 192)`}>
          <path d="M164 134 C159 96 174 64 208 62 C236 62 248 80 245 104 L192 178 C178 176 168 158 164 134 Z" fill={C.hairBack} />
          <g clipPath="url(#ksideFaceClip)">
            <path d={sideFacePath} fill={C.skinBase} />
            {!flat && (
              <>
                <ellipse cx="222" cy="158" rx="14" ry="8" fill="url(#ksideCheekBlush)" />
                <path d="M180 154 C194 176 209 191 232 194 L227 197 C217 196 207 190 198 182 C191 176 186 168 184 156 Z" fill={C.skinShadow} opacity="0.42" />
                <path d="M180 112 C202 102 224 104 244 108 L244 82 L180 82 Z" fill="url(#ksideBangsGrad)" />
                <ellipse cx="212" cy="122" rx="16" ry="11" fill="url(#ksideKeyGlow)" opacity="0.7" />
                <path d={sideFacePath} fill="url(#ksideSkinGrain)" />
              </>
            )}
          </g>
          <path d={sideFacePath} fill="none" stroke={ink(C.skinInk)} strokeWidth={sw(1.3)} />
          <path d="M238 163 L249 162 C244 166 239 167 236 165 Z" fill={C.skinShadow} opacity="0.6" />

          <g transform={`translate(229 140) scale(1 ${eyeScaleY}) translate(-229 -140)`}>
            {!flat && (
              <path d="M222 133.2 Q230 129.0 237 133.5" fill="none" stroke={C.skinShadowDeep} strokeWidth="0.9" strokeLinecap="round" opacity="0.32" />
            )}
            <g clipPath="url(#ksideEyeClip)">
              <ellipse cx="229" cy="141.2" rx="8.8" ry={eyeRy} fill={C.sclera} />
              {!flat && <path d="M220 139.8 Q229 132.4 238 139.8 Q229 135.4 220 139.8 Z" fill="#C9C4B8" opacity="0.82" />}
              <circle cx="233.5" cy="141.0" r={irisR * 0.92} fill="#2A170E" />
              {!flat && <path d="M229.6 142.2 A4.6 4.6 0 0 0 237.4 142.2 A5.0 2.6 0 0 1 229.6 142.2 Z" fill="#63361F" />}
              <circle cx="233.5" cy="141.0" r={expression === "surprised" ? 2.1 : 2.5} fill="#120A07" />
              <circle cx="235.5" cy="138.4" r="1.65" fill={C.catchlight} />
            </g>
            <path d="M220.2 139.8 C223.2 132.6 235.0 132.6 238.0 139.8 C234.6 135.2 223.6 135.2 220.2 139.8 Z" fill={C.hairBase} />
            {!flat && <path d="M224 149.2 Q229 151.0 235 149.0" fill="none" stroke={C.skinInk} strokeWidth="1.0" strokeLinecap="round" opacity="0.42" />}
          </g>
          {blink > 0.72 && (
            <path d="M221 141 Q230 145 237 141" fill="none" stroke={C.hairBase} strokeWidth="2.6" strokeLinecap="round" />
          )}

          <path
            d={
              expression === "surprised"
                ? "M220.6 121.6 C222.8 116.4 229.8 114.4 237.0 116.2 C240.0 117.0 242.0 118.8 242.8 121.2 C239.2 119.8 235.8 119.0 232.0 119.4 C227.6 119.8 224.0 120.8 220.6 121.6 Z"
                : expression === "focused"
                  ? "M220.6 127.8 Q231.0 126.4 242.2 130.6 C238.2 128.8 234.4 128.2 229.6 128.8 Z"
                  : "M220.6 129.2 C222.8 124.2 229.8 122.4 237.0 124.0 C240.0 124.6 242.0 126.4 242.8 128.8 C239.2 127.4 235.8 126.6 232.0 127.0 C227.6 127.4 224.0 128.4 220.6 129.2 Z"
            }
            fill={C.brow}
          />

          {mouth === "talk" || mouth === "wide" ? (
            <path d="M240 173 L232 174 Q233 183 239 183 Z" fill="#5B2A22" />
          ) : (
            <g>
              {!flat && <path d="M239.5 174.8 Q235 178.4 230.5 175.6 Q235 180.6 239.5 174.8 Z" fill={C.lipTint} opacity="0.28" />}
              <path d="M240 174 Q234 176 229 173" fill="none" stroke={C.skinInk} strokeWidth="2.15" strokeLinecap="round" />
            </g>
          )}

          <path d="M164 134 C159 102 169 72 192 62 C212 53 236 59 246 78 C252 88 250 99 242 104 C234 94 221 92 206 100 C194 107 187 121 186 138 C185 154 185 168 182 176 C173 166 167 152 164 134 Z" fill={C.hairBase} stroke={ink(C.hairInk)} strokeWidth={sw(1.1)} />
          <path d="M174 74 C174 60 192 54 214 58 C226 52 242 60 246 74 C230 66 212 68 196 76 Z" fill={C.hairBase} />
          <path d="M186 124 L193 125 L191 140 Q188 142 185 137 Z" fill={C.hairBase} />
          {!flat && (
            <>
              <path d="M179 84 C194 69 216 64 234 72 C219 72 200 78 186 88 Z" fill={C.hairMid} />
              <path d="M192 73 C206 66 221 65 231 70 C220 70 206 73 195 78 Z" fill={C.hairHighlight} opacity="0.58" />
              <g fill="none" strokeLinecap="round" opacity="0.68">
                <path d="M172 110 C184 82 210 66 240 76" stroke={C.hairHighlight} strokeWidth="0.9" />
                <path d="M177 98 C192 76 216 68 238 82" stroke={C.hairMid} strokeWidth="1.1" />
                <path d="M184 82 C200 66 222 63 240 74" stroke={C.hairHighlight} strokeWidth="0.78" />
                <path d="M171 130 C172 112 180 96 192 88" stroke={C.hairMid} strokeWidth="0.9" />
              </g>
            </>
          )}

          <KarthikEar
            cx={189}
            cy={146.5}
            side="left"
            fill={C.skinBase}
            grainUrl={flat ? undefined : "url(#ksideSkinGrain)"}
            flat={flat}
          />
        </g>
      </g>
    </>
  );
};

/** Exact Back View — full rear hair, back collar, shoulder yoke seam, rear pockets, sneaker heels */
export const KarthikBack: React.FC<ViewProps> = ({
  flat,
  headTilt,
  breathe,
  leftArmDeg,
  rightArmDeg,
  showShadow,
}) => {
  const ink = (c: string) => inkOf(flat, c);
  const sw = (w = 1.3) => swOf(flat, w);

  const A = KARTHIK_ANCHORS.back;
  const W = getTuckedWaist(A);
  const shL = pinOffset(A.shoulderL, 2, 1);
  const shR = pinOffset(A.shoulderR, -2, 1);

  const torsoPath = `M${A.neckL.x} ${A.neckL.y} L${A.shoulderL.x} ${A.shoulderL.y} C${A.shoulderL.x - 5} ${A.shoulderL.y + 3} ${A.shoulderL.x - 6} ${A.shoulderL.y + 10} ${A.shoulderL.x - 4} ${A.shoulderL.y + 22} L146 326 C148 374 150 420 ${A.hemLeftX} ${A.hemCornerY} C${A.hemLeftX} ${A.hemCornerY + 6} ${A.hemLeftX + 3} ${A.hemEdgeY - 1} ${A.hemLeftX + 9} ${A.hemEdgeY} Q210 ${A.hemEdgeY + 7} ${A.hemRightX - 9} ${A.hemEdgeY} C${A.hemRightX - 3} ${A.hemEdgeY - 1} ${A.hemRightX} ${A.hemCornerY + 6} ${A.hemRightX} ${A.hemCornerY} C270 420 272 374 274 326 L${A.shoulderR.x + 4} ${A.shoulderR.y + 22} C${A.shoulderR.x + 6} ${A.shoulderR.y + 10} ${A.shoulderR.x + 5} ${A.shoulderR.y + 3} ${A.shoulderR.x} ${A.shoulderR.y} L${A.neckR.x} ${A.neckR.y} Z`;
  const backNeckPath = "M189 178 L231 178 L235 224 L185 224 Z";
  const backCollarPath = "M178 214 Q210 208 242 214 L245 234 Q210 242 175 234 Z";
  const backSleeveLPath = `M${shL.x} ${shL.y} C${shL.x - 14} ${shL.y + 4} ${shL.x - 25} ${shL.y + 16} ${shL.x - 31} ${shL.y + 35} L104 318 C103 323 106 327 112 329 L142 337 C146 338 150 335 151 330 L156 264 Z`;
  const backSleeveRPath = `M${shR.x} ${shR.y} C${shR.x + 14} ${shR.y + 4} ${shR.x + 25} ${shR.y + 16} ${shR.x + 31} ${shR.y + 35} L316 318 C317 323 314 327 308 329 L278 337 C274 338 270 335 269 330 L264 264 Z`;
  const legLPath = `M${W.leftX} ${W.topY} L207 ${W.topY} L204 544 L192 664 L184 812 C183 817 179 820 173 820 L161 820 C155 820 151 816 151 811 L147 660 L144 532 Z`;
  const legRPath = `M213 ${W.topY} L${W.rightX} ${W.topY} L276 532 L273 660 L269 811 C269 816 265 820 259 820 L247 820 C241 820 237 817 236 812 L228 664 L216 544 Z`;

  return (
    <>
      <defs>
        <KarthikTextureDefs prefix="kback" flat={flat} />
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
      </defs>

      {showShadow && <ellipse cx="210" cy="857" rx="94" ry="12" fill="#1E293B" opacity={flat ? 0.16 : 0.2} />}

      {/* REAR LEGS & HEELS */}
      <g id="back-leg-left">
        <rect x="159" y="806" width="21" height="32" rx="7" fill={flat ? C.skinBase : C.skinShadow} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        <path d={legLPath} fill={C.pantsBase} />
        {!flat && (
          <>
            <path d="M190 468 L207 468 L204 544 L192 664 L184 812 L175 812 L182 664 L190 544 Z" fill={C.pantsShadow} opacity="0.86" />
            <path d="M144 532 L152 532 L156 660 L159 810 L151 810 L147 660 Z" fill={C.pantsHighlight} opacity="0.3" />
          </>
        )}
        {!flat && <path d={legLPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <rect x="148" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        <path d="M149 825 C149 822 153 820 169 820 C185 820 189 822 189 825 L191 846 L147 846 Z" fill={C.shoeUpper} stroke={ink(C.shoeInk)} strokeWidth={sw(1.2)} />
        <path d="M153 821 L185 821 L184 838 C176 841 162 841 154 838 Z" fill={C.shoeAccent} />
        <rect x="146" y="845" width="46" height="10" rx="4" fill={C.shoeSole} stroke={ink(C.pantsInk)} strokeWidth={sw(1.2)} />
      </g>

      <g id="back-leg-right">
        <rect x="240" y="806" width="21" height="32" rx="7" fill={flat ? C.skinBase : C.skinShadow} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        <path d={legRPath} fill={C.pantsBase} />
        {!flat && (
          <path d="M256 468 L272 468 L276 532 L273 660 L269 811 L255 811 L260 660 L258 532 Z" fill={C.pantsShadow} opacity="0.92" />
        )}
        {!flat && <path d={legRPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <rect x="232" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        <path d="M231 825 C231 822 235 820 251 820 C267 820 271 822 271 825 L273 846 L229 846 Z" fill={C.shoeUpper} stroke={ink(C.shoeInk)} strokeWidth={sw(1.2)} />
        {!flat && <path d="M256 820 C267 820 271 822 271 825 L273 846 L256 846 Z" fill={C.shoeShade} opacity="0.72" />}
        <path d="M235 821 L267 821 L266 838 C258 841 244 841 236 838 Z" fill={C.shoeAccent} />
        <rect x="228" y="845" width="46" height="10" rx="4" fill={C.shoeSole} stroke={ink(C.pantsInk)} strokeWidth={sw(1.2)} />
        <rect x="166.5" y="818" width="5" height="12" rx="2.2" fill={C.shoeStripe} stroke={ink(C.shirtInk)} strokeWidth={sw(0.85)} />
        <rect x="248.5" y="818" width="5" height="12" rx="2.2" fill={C.shoeStripe} stroke={ink(C.shirtInk)} strokeWidth={sw(0.85)} />
        <line x1="147" y1="849.5" x2="191" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.65" />
        <line x1="229" y1="849.5" x2="273" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.65" />
        <path d="M156 652 Q170 658 184 652 M236 652 Q250 658 264 652" fill="none" stroke={C.pantsInk} strokeWidth="1.8" strokeLinecap="round" opacity={flat ? 0.55 : 0.9} />
        <path d="M154 796 Q168 801 182 796 M238 796 Q252 801 266 796" fill="none" stroke={C.pantsInk} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.54 : 0.85} />
        <path d="M149 806 Q168 812 187 806 M233 806 Q252 812 271 806" fill="none" stroke="#36517A" strokeWidth="2.4" opacity="0.82" />
        <path d="M148 488 L149 660 L150 803 M272 488 L271 660 L270 803" fill="none" stroke="#476694" strokeWidth="1.15" strokeDasharray="4 3.5" opacity={flat ? 0.48 : 0.58} />
      </g>

      {/* Rear pelvis + clean back pockets (derived from shared waist pins!) */}
      <path d={`M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 520 L214 520 L210 502 L206 520 L${W.leftX} 520 Z`} fill={C.pantsBase} />
      <path d={`M214 ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 520 L214 520 Z`} fill={C.pantsShadow} opacity={flat ? 0 : 0.56} />
      <line x1="210" y1="482" x2="210" y2="508" stroke={C.pantsInk} strokeWidth="2.2" opacity="0.72" />
      <path d="M158 488 L196 488 L196 510 L177 517 L158 510 Z" fill={C.pantsShadow} stroke={ink(C.pantsInk)} strokeWidth={sw(1.2)} opacity={flat ? 0.34 : 0.85} />
      <path d="M224 488 L262 488 L262 510 L243 517 L224 510 Z" fill={C.pantsShadow} stroke={ink(C.pantsInk)} strokeWidth={sw(1.2)} opacity={flat ? 0.34 : 0.92} />
      <path d="M160 492 L194 492 M226 492 L260 492" fill="none" stroke="#4A6B9C" strokeWidth="1.2" opacity="0.7" />
      <circle cx="161" cy="491" r="1.3" fill="#CBD5E1" opacity="0.78" />
      <circle cx="193" cy="491" r="1.3" fill="#CBD5E1" opacity="0.78" />
      <circle cx="227" cy="491" r="1.3" fill="#CBD5E1" opacity="0.78" />
      <circle cx="259" cy="491" r="1.3" fill="#CBD5E1" opacity="0.78" />
      <path d={`M${W.leftX - 1} ${W.topY + 2} Q210 ${W.topY + 17} ${W.rightX + 1} ${W.topY + 2} L${W.rightX + 1} ${W.topY + 18} Q210 ${W.topY + 30} ${W.leftX - 1} ${W.topY + 16} Z`} fill={C.pantsInk} opacity={flat ? 0 : 0.48} />

      {/* UPPER BODY */}
      <g transform={`translate(0, ${breathe})`}>
        {/* Left rear arm (open seamless wrist!) */}
        <g transform={`rotate(${rightArmDeg} 140 258)`}>
          <path d="M126 278 C113 308 104 352 100 398 C96 426 98 468 98 512 L114 512 C119 468 128 424 134 398 C140 358 145 312 148 278 Z" fill={C.skinBase} />
          {!flat && (
            <>
              <path d="M114 322 L145 322 L142 354 Q126 360 110 352 Z" fill={C.skinShadow} opacity="0.82" />
              <path d="M132 308 L120 398 L108 512 L114 512 C119 468 128 424 134 398 C140 358 145 312 148 278 Z" fill={C.skinShadow} opacity="0.52" />
              <path d="M126 278 C113 308 104 352 100 398 C96 426 98 468 98 510" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
              <path d="M148 278 C145 312 140 358 134 398 C128 424 119 468 114 510" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
            </>
          )}
          <path d="M98 506 C96 516 96 527 98 536 C99 542 103 545 108 545 C112 545 115 541 116 535 C117 526 116 516 114 506 Z" fill={C.skinBase} />
          {!flat && (
            <path d="M98 508 C96 518 96 527 98 536 C99 542 103 545 108 545 C112 545 115 541 116 535 C117 526 116 517 114 508" fill="none" stroke={C.skinInk} strokeWidth="1.25" />
          )}
          {/* Flush single back-left shoulder-to-sleeve line pinned to shared shoulderL */}
          <path d={backSleeveLPath} fill={C.shirtBase} stroke={ink(C.shirtInk)} strokeWidth={sw(1.35)} />
          {!flat && (
            <>
              <path d="M117 271 C123 254 134 244 144 241 L141 255 C132 257 124 264 119 278 Z" fill={C.shirtHighlight} opacity="0.34" />
              <path d="M142 262 L135 332 L142 337 C146 338 150 335 151 330 L156 264 Z" fill={C.shirtShadow} opacity="0.62" />
              <rect x="100" y="236" width="60" height="106" fill="url(#kbackCottonWeave)" clipPath="url(#kbackSleeveLClip)" />
            </>
          )}
          <path d="M104 316 L145 326 L142 338 C141 340 138 340 135 339 L103 330 C100 329 99 326 100 323 Z" fill={C.shirtShadow} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          <path d="M106 322 L142 331" stroke={C.shirtShadowDeep} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.7" />
        </g>

        {/* Right rear arm (open seamless wrist!) */}
        <g transform={`rotate(${leftArmDeg} 280 258)`}>
          <path d="M294 278 C307 308 316 352 320 398 C324 426 322 468 322 512 L306 512 C301 468 292 424 286 398 C280 358 275 312 272 278 Z" fill={C.skinBase} />
          {!flat && (
            <>
              <path d="M275 322 L306 322 L310 354 Q294 360 278 352 Z" fill={C.skinShadow} opacity="0.86" />
              <path d="M294 278 C307 308 316 352 320 398 C324 426 322 468 322 512 L314 512 C313 468 308 424 300 382 C294 344 289 312 285 278 Z" fill={C.skinShadow} opacity="0.6" />
              <path d="M294 278 C307 308 316 352 320 398 C324 426 322 468 322 510" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
              <path d="M272 278 C275 312 280 358 286 398 C292 424 301 468 306 510" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
            </>
          )}
          <path d="M322 506 C324 516 324 527 322 536 C321 542 317 545 312 545 C308 545 305 541 304 535 C303 526 304 516 306 506 Z" fill={C.skinBase} />
          {!flat && (
            <path d="M322 508 C324 518 324 527 322 536 C321 542 317 545 312 545 C308 545 305 541 304 535 C303 526 304 517 306 508" fill="none" stroke={C.skinInk} strokeWidth="1.25" />
          )}
          {/* Flush single back-right shoulder-to-sleeve line pinned to shared shoulderR */}
          <path d={backSleeveRPath} fill={C.shirtBase} stroke={ink(C.shirtInk)} strokeWidth={sw(1.35)} />
          {!flat && (
            <>
              <path d="M274 240 C286 244 297 254 303 274 L316 318 C317 323 314 327 308 329 L292 333 L276 260 Z" fill={C.shirtShadow} opacity="0.62" />
              <rect x="260" y="236" width="60" height="106" fill="url(#kbackCottonWeave)" clipPath="url(#kbackSleeveRClip)" />
            </>
          )}
          <path d="M316 316 L275 326 L278 338 C279 340 282 340 285 339 L317 330 C320 329 321 326 320 323 Z" fill={flat ? C.shirtShadow : C.shirtShadowDeep} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} opacity={flat ? 1 : 0.92} />
          <path d="M314 322 L278 331" stroke={C.shirtInk} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.72" />
        </g>

        {/* REAR TORSO */}
        <g clipPath="url(#kbackTorsoClip)">
          <rect x="120" y="212" width="180" height="288" fill={C.shirtBase} />
          {!flat && (
            <>
              <path d="M250 222 L298 222 L286 496 L246 496 L248 322 Z" fill={C.shirtShadow} />
              <path d="M126 244 L144 244 L154 322 L152 492 L134 492 Z" fill={C.shirtShadow} opacity="0.28" />
              <path d="M138 238 Q210 250 282 238 L284 274 L136 274 Z" fill={C.shirtHighlight} opacity="0.34" />
            </>
          )}
          <line x1="138" y1="274" x2="282" y2="274" stroke={C.shirtInk} strokeWidth="1.8" opacity={flat ? 0.52 : 0.78} />
          <line x1="138" y1="270" x2="282" y2="270" stroke={C.shirtInk} strokeWidth="0.95" strokeDasharray="3 2.5" opacity="0.62" />
          <line x1="210" y1="274" x2="210" y2="334" stroke={C.shirtInk} strokeWidth="1.5" opacity={flat ? 0.38 : 0.55} />
          <path d="M204 275 L202 320 M216 275 L218 320" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.4" strokeLinecap="round" opacity={flat ? 0.44 : 0.74} />
          <path d="M148 318 Q160 326 168 338 M272 318 Q260 326 252 338" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.55" strokeLinecap="round" opacity={flat ? 0.48 : 0.75} />
          <path d="M164 436 Q170 452 168 472 M256 436 Q250 452 252 472" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.6" strokeLinecap="round" opacity={flat ? 0.48 : 0.78} />
          <path d="M136 239 Q145 278 143 324 M284 239 Q275 278 277 324" fill="none" stroke={C.shirtInk} strokeWidth="2.0" strokeLinecap="round" opacity={flat ? 0.62 : 0.72} />
          {!flat && <path d="M144 468 Q210 484 276 468 L276 488 L144 488 Z" fill={C.shirtShadow} opacity="0.68" />}
          <path d="M144 475 Q210 484 276 475" fill="none" stroke={C.shirtInk} strokeWidth="1.1" strokeDasharray="3.5 2.5" opacity="0.58" />
          {!flat && <rect x="120" y="212" width="180" height="288" fill="url(#kbackCottonWeave)" pointerEvents="none" />}
        </g>
        {!flat && <path d={torsoPath} fill="none" stroke={C.shirtInk} strokeWidth="1.4" />}

        {/* REAR NECK & FULL BACK COLLAR */}
        <g>
          <g clipPath="url(#kbackNeckClip)">
            <path d={backNeckPath} fill={flat ? C.skinBase : C.skinShadow} />
            {!flat && (
              <>
                <path d="M185 178 L235 178 L235 206 Q210 216 185 206 Z" fill="url(#kbackNeckShadow)" />
                <path d={backNeckPath} fill="url(#kbackSkinGrain)" />
              </>
            )}
          </g>
          <path d={backNeckPath} fill="none" stroke={ink(C.skinInk)} strokeWidth={sw(1.25)} />
          <path d={backCollarPath} fill={C.shirtBase} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          {!flat && <rect x="172" y="206" width="76" height="38" fill="url(#kbackCottonWeave)" clipPath="url(#kbackCollarClip)" />}
          <path d="M175 230 Q210 238 245 230 L245 236 Q210 244 175 236 Z" fill={C.shirtShadow} opacity="0.82" />
          <path d="M178 218 Q210 213 242 218" fill="none" stroke={C.shirtInk} strokeWidth="0.95" strokeDasharray="2.5 2.5" opacity="0.65" />
        </g>

        {/* REAR HEAD */}
        <g transform={`rotate(${headTilt} 210 192)`}>
          <KarthikEar
            cx={170.5}
            cy={145}
            side="left"
            fill={flat ? C.skinBase : C.skinShadow}
            grainUrl={flat ? undefined : "url(#kbackSkinGrain)"}
            flat={flat}
            detailed={false}
          />
          <KarthikEar
            cx={249.5}
            cy={145}
            side="right"
            fill={flat ? C.skinBase : C.skinShadow}
            grainUrl={flat ? undefined : "url(#kbackSkinGrain)"}
            flat={flat}
            detailed={false}
          />
          <path
            d="M168 128 C162 96 177 62 210 58 C243 62 258 96 252 128 C250 154 242 178 232 186 Q210 192 188 186 C178 178 170 154 168 128 Z"
            fill={C.hairBase}
            stroke={ink(C.hairInk)}
            strokeWidth={sw(1.2)}
          />
          <path d="M176 74 C172 65 180 61 190 65 C187 56 201 52 216 58 C224 52 238 58 243 67 C248 66 253 74 250 84 C240 74 228 69 212 72 C195 74 184 75 176 74 Z" fill={C.hairBase} />
          {!flat && (
            <>
              <path d="M184 168 Q210 176 236 168 L232 186 Q210 192 188 186 Z" fill={C.hairBack} />
              <path d="M182 86 C198 69 222 69 238 86 C222 79 198 79 182 91 Z" fill={C.hairMid} />
              <path d="M192 75 C204 68 218 68 230 75 C218 73 204 73 192 79 Z" fill={C.hairHighlight} opacity="0.56" />
              <path d="M180 120 C198 111 222 111 240 120 C222 117 198 117 180 125 Z" fill={C.hairMid} opacity="0.72" />
              <g fill="none" strokeLinecap="round" opacity="0.62">
                <path d="M176 102 C194 82 226 82 244 102" stroke={C.hairHighlight} strokeWidth="0.85" />
                <path d="M176 116 C196 104 224 104 244 116" stroke={C.hairMid} strokeWidth="1.0" />
                <path d="M180 138 C198 130 222 130 240 138" stroke={C.hairMid} strokeWidth="0.9" />
                <path d="M188 158 C202 153 218 153 232 158" stroke={C.hairMid} strokeWidth="0.8" />
                <path d="M192 70 C206 63 220 63 232 70" stroke={C.hairHighlight} strokeWidth="0.7" opacity="0.55" />
              </g>
            </>
          )}
        </g>
      </g>
    </>
  );
};

/** Deep 3/4 / Half-Profile (~60° facing RIGHT) */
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
  const { eyeRy, irisR, eyeScaleY } = getEyeDims(expression, blink);
  const ink = (c: string) => inkOf(flat, c);
  const sw = (w = 1.3) => swOf(flat, w);

  const A = KARTHIK_ANCHORS.deepThreeQuarter;
  const W = getTuckedWaist(A);
  const shL = pinOffset(A.shoulderL, 12, -6);
  const shR = pinOffset(A.shoulderR, 6, 4);

  const facePath =
    "M178 124 C178 97 194 82 216 82 C236 82 246 96 246 122 C246 135 247 146 249 154 C248 166 244 180 236 190 C231 196 226 199 220 198 C212 196 203 188 194 180 C187 174 184 167 182 158 C179 146 178 136 178 124 Z";
  const dqNeckPath = "M193 176 L228 184 L234 222 L238 238 L232 278 L190 236 Z";
  const dqCollarLPath = "M184 216 L172 234 L192 260 L231 278 L200 229 Z";
  const dqCollarRPath = "M232 216 L244 234 L237 262 L232 278 L233 229 Z";
  const dqSleeveNearPath = `M${shL.x} ${shL.y} C${shL.x - 17} ${shL.y + 2} ${shL.x - 28} ${shL.y + 14} 148 270 L146 320 C145 325 149 329 154 331 L188 336 C193 337 196 333 197 328 L198 264 Z`;
  const dqSleeveFarPath = `M${shR.x} ${shR.y} C${shR.x + 7} ${shR.y + 5} ${shR.x + 13} ${shR.y + 16} 270 270 L276 318 C276 323 273 327 268 329 L252 334 Z`;
  const torsoPath = `M${A.neckL.x} ${A.neckL.y} L${A.shoulderL.x} ${A.shoulderL.y} L161 266 L158 326 L${A.hemLeftX} ${A.hemCornerY} C${A.hemLeftX} ${A.hemCornerY + 6} ${A.hemLeftX + 4} ${A.hemEdgeY - 1} ${A.hemLeftX + 11} ${A.hemEdgeY} Q214 ${A.hemEdgeY + 8} ${A.hemRightX - 10} ${A.hemEdgeY} C${A.hemRightX - 3} ${A.hemEdgeY - 1} ${A.hemRightX} ${A.hemCornerY + 5} ${A.hemRightX} ${A.hemCornerY - 1} L260 326 L260 254 C260 245 256 237 ${A.shoulderR.x} ${A.shoulderR.y} L${A.neckR.x} ${A.neckR.y} Z`;
  const legNearPath = `M${W.leftX} ${W.topY} L224 ${W.topY} C227 532 223 590 216 660 L206 812 C205 817 201 820 195 820 L180 820 C174 820 171 816 171 811 L167 660 C162 594 159 532 ${W.leftX} ${W.topY} Z`;

  return (
    <>
      <defs>
        <KarthikTextureDefs prefix="kdq" flat={flat} />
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
        <clipPath id="kdqSleeveFarClip">
          <path d={dqSleeveFarPath} />
        </clipPath>
        <clipPath id="kdqNearEyeClip">
          <path d="M205.2 139.8 C208.4 134.0 221.6 134.0 224.8 139.8 C224.8 147.2 220.6 149.8 215.0 149.8 C209.4 149.8 205.2 147.2 205.2 139.8 Z" />
        </clipPath>
        <clipPath id="kdqFarEyeClip">
          <path d="M235.0 140.0 C236.8 134.6 243.4 134.6 245.2 140.0 C245.2 146.6 242.8 149.0 240.0 149.0 C237.2 149.0 235.0 146.6 235.0 140.0 Z" />
        </clipPath>
      </defs>

      {showShadow && <ellipse cx="212" cy="857" rx="84" ry="12" fill="#1E293B" opacity={flat ? 0.16 : 0.2} />}

      {/* FAR LEG */}
      <g id="dq-leg-far">
        <rect x="218" y="806" width="20" height="32" rx="7" fill={C.skinShadow} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        <path d={`M204 ${W.topY} L${W.rightX} ${W.topY} L255 538 L249 662 L244 811 C243 816 240 820 234 820 L222 820 C216 820 213 817 213 812 L209 664 L204 544 Z`} fill={C.pantsShadow} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        <rect x="210" y="804" width="38" height="19" rx="5" fill="#131D2E" stroke={ink(C.pantsInk)} strokeWidth={sw(1.25)} />
        <path
          d="M214 823 C210 827 209 835 209 845 L209 848 C209 852 212 854 216 854 L286 854 C292 854 295 850 293 844 C290 835 280 830 264 828 L242 821 C234 825 222 825 214 823 Z"
          fill={C.shoeShade}
          stroke={ink(C.shoeInk)}
          strokeWidth={sw(1.2)}
        />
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
        <rect x="180" y="806" width="21" height="32" rx="7" fill={C.skinBase} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        {!flat && <rect x="180" y="806" width="21" height="14" fill={C.skinShadow} opacity="0.6" />}
        <path d={legNearPath} fill={C.pantsBase} />
        {!flat && (
          <>
            <path d="M206 468 L224 468 C227 526 223 590 216 660 L206 812 L197 812 L203 660 L208 544 Z" fill={C.pantsShadow} opacity="0.84" />
            <path d="M162 468 L173 468 L176 660 L180 811 L171 811 L167 660 Z" fill={C.pantsHighlight} opacity="0.3" />
          </>
        )}
        {!flat && <path d={legNearPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <path d="M182 655 Q196 662 208 654" fill="none" stroke={C.pantsInk} strokeWidth="2.1" strokeLinecap="round" opacity={flat ? 0.65 : 0.92} />
        <path d="M180 664 Q195 670 207 663" fill="none" stroke={C.pantsInk} strokeWidth="1.4" strokeLinecap="round" opacity={flat ? 0.48 : 0.64} />
        <path d="M166 510 Q181 520 192 528" fill="none" stroke={C.pantsShadow} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.52 : 0.92} />
        <path d="M166 486 L171 658 L174 803" fill="none" stroke="#476694" strokeWidth="1.15" strokeDasharray="4 3.5" opacity={flat ? 0.5 : 0.6} />
        <path d="M174 796 Q190 801 205 796" fill="none" stroke={C.pantsInk} strokeWidth="1.7" strokeLinecap="round" opacity={flat ? 0.52 : 0.85} />
        <rect x="169" y="804" width="42" height="19" rx="5" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        <path d="M170 806 Q190 812 210 806" fill="none" stroke="#36517A" strokeWidth="2.4" opacity="0.82" />
        <path
          d="M172 823 C168 827 167 835 167 845 L167 848 C167 852 170 854 174 854 L250 854 C256 854 259 850 257 844 C254 835 244 830 226 828 L202 821 C193 825 180 825 172 823 Z"
          fill={C.shoeUpper}
          stroke={ink(C.shoeInk)}
          strokeWidth={sw(1.2)}
        />
        {!flat && <path d="M224 828 C244 830 254 835 257 844 L228 845 Z" fill={C.shoeShade} opacity="0.52" />}
        <path d="M172 823 C168 827 167 835 167 844 L182 844 L183 824 Z" fill={C.shoeAccent} />
        <path d="M216 829 L208 827 L201 845 L210 845 Z" fill={C.shoeAccent} />
        <path d="M204 826 L197 824 L190 845 L198 845 Z" fill={C.shoeStripe} />
        <path d="M226 832 L219 834 M220 829 L214 831 M215 826 L208 828" stroke={C.shoeAccent} strokeWidth="2" strokeLinecap="round" />
        <path d="M254 842 C245 834 232 831 220 831" fill="none" stroke="#9E998E" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M172 823 C168 817 173 815 176 821" fill="none" stroke={C.shoeStripe} strokeWidth="2.6" strokeLinecap="round" />
        <path
          d="M167 845 L257 845 L257 849 C257 853 254 855 250 855 L173 855 C169 855 166 852 167 847 Z"
          fill={C.shoeSole}
          stroke={ink(C.pantsInk)}
          strokeWidth={sw(1.2)}
        />
        <line x1="169" y1="849.5" x2="255" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.7" />
      </g>

      {/* Pelvis bridge + hem cast shadow (derived from shared waist pins!) */}
      <path d={`M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L214 514 L210 498 L206 514 L${W.leftX} 514 Z`} fill={C.pantsBase} />
      <path d={`M216 ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 514 L216 514 Z`} fill={C.pantsShadow} opacity={flat ? 0.5 : 0.72} />
      <path d={`M${W.leftX - 1} ${W.topY + 2} Q214 ${W.topY + 17} ${W.rightX + 4} ${W.topY + 2} L${W.rightX + 4} ${W.topY + 18} Q214 ${W.topY + 30} ${W.leftX - 1} ${W.topY + 16} Z`} fill={C.pantsInk} opacity={flat ? 0.32 : 0.48} />

      {/* UPPER BODY */}
      <g transform={`translate(0, ${breathe})`}>
        {/* FAR ARM */}
        <g transform={`rotate(${leftArmDeg} 254 258)`}>
          <path d="M262 278 C268 308 272 352 274 398 C275 426 272 468 271 512 L259 512 C258 468 256 424 254 398 C252 358 251 312 250 278 Z" fill={C.skinShadow} />
          {!flat && <path d="M262 278 C268 308 272 352 274 398 C275 426 272 468 271 510" fill="none" stroke={C.skinInk} strokeWidth="1.25" />}
          <path d="M271 506 C272 516 272 527 270 536 C269 542 265 545 261 545 C258 545 256 541 255 535 L257 506 Z" fill={C.skinShadow} />
          {!flat && <path d="M271 508 C272 518 272 527 270 536 C269 542 265 545 261 545 C258 545 256 541 255 535" fill="none" stroke={C.skinInk} strokeWidth="1.25" />}
          {/* Flush single far-right shoulder-to-sleeve line pinned to shared shoulderR */}
          <path d={dqSleeveFarPath} fill={C.shirtShadow} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          {!flat && <rect x="248" y="236" width="32" height="102" fill="url(#kdqCottonWeave)" clipPath="url(#kdqSleeveFarClip)" />}
        </g>

        {/* TORSO */}
        <g clipPath="url(#kdqTorsoClip)">
          <rect x="140" y="214" width="132" height="284" fill={C.shirtBase} />
          {!flat && (
            <>
              <path d="M236 222 L272 222 L264 494 L232 494 Z" fill={C.shirtShadow} opacity="0.88" />
              <path d="M148 238 L188 222 L196 238 L158 260 Z" fill={C.shirtHighlight} opacity="0.34" />
              <path d="M160 470 Q214 484 260 470 L260 488 L160 488 Z" fill={C.shirtShadow} opacity="0.68" />
            </>
          )}
          <path d="M152 240 Q160 278 158 324" fill="none" stroke={C.shirtInk} strokeWidth="2.0" opacity={flat ? 0.55 : 0.72} />
          <rect x="234" y="276" width="11" height="214" fill={C.shirtHighlight} opacity={flat ? 0.25 : 0.36} />
          <line x1="234" y1="276" x2="234" y2="490" stroke={C.shirtInk} strokeWidth="1.25" opacity="0.58" />
          <line x1="245" y1="276" x2="245" y2="490" stroke={C.shirtInk} strokeWidth="1.4" opacity={flat ? 0.52 : 0.8} />
          {[302, 344, 386, 428, 466].map((by) => (
            <circle key={by} cx="239.5" cy={by} r="3.1" fill={C.shirtShadowDeep} stroke={ink(C.shirtInk)} strokeWidth={sw(0.8)} />
          ))}
          <path d="M160 475 Q214 484 260 475" fill="none" stroke={C.shirtInk} strokeWidth="1.1" strokeDasharray="3.5 2.5" opacity="0.56" />
          <path d="M165 324 Q173 330 179 341 M178 442 Q183 458 182 474" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.6" strokeLinecap="round" opacity={flat ? 0.48 : 0.82} />
          {!flat && <rect x="140" y="214" width="132" height="284" fill="url(#kdqCottonWeave)" pointerEvents="none" />}
        </g>
        {!flat && <path d={torsoPath} fill="none" stroke={C.shirtInk} strokeWidth="1.4" />}

        {/* NECK & COLLAR (clipped soft chin shadow!) */}
        <g>
          <path d="M184 218 Q210 208 234 218 L238 234 Q210 224 180 234 Z" fill={C.shirtShadowDeep} stroke={ink(C.shirtInk)} strokeWidth={sw(1.2)} />
          <g clipPath="url(#kdqNeckClip)">
            <path d={dqNeckPath} fill={C.skinBase} />
            <path d="M214 184 L238 184 L238 278 L232 278 L216 234 Z" fill={C.skinShadow} opacity={flat ? 0.35 : 0.48} />
            {!flat ? (
              <>
                <path d="M188 182 L236 182 L236 216 Q214 228 188 214 Z" fill="url(#kdqNeckShadow)" />
                <path d={dqNeckPath} fill="url(#kdqSkinGrain)" />
              </>
            ) : (
              <path d="M192 184 C202 198 214 204 229 200 L228 184 Z" fill={C.skinShadow} opacity="0.34" />
            )}
          </g>
          <path d="M190 226 L232 278 L238 228" fill="none" stroke={flat ? C.shirtCollarIn : C.shirtInk} strokeWidth="2.0" strokeLinejoin="round" opacity={flat ? 0.55 : 0.88} />
          <path d={dqCollarLPath} fill={C.shirtHighlight} stroke={ink(C.shirtInk)} strokeWidth={sw(1.35)} strokeLinejoin="round" />
          <path d={dqCollarRPath} fill={C.shirtBase} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} strokeLinejoin="round" />
          {!flat && (
            <>
              <rect x="170" y="214" width="64" height="66" fill="url(#kdqCottonWeave)" clipPath="url(#kdqCollarLClip)" />
              <rect x="230" y="214" width="18" height="66" fill="url(#kdqCottonWeave)" clipPath="url(#kdqCollarRClip)" />
            </>
          )}
        </g>

        {/* NEAR ARM (open seamless wrist!) */}
        <g transform={`rotate(${rightArmDeg} 174 258)`}>
          <path d="M161 278 C156 312 153 356 154 398 C155 426 160 468 162 512 L178 512 C182 468 187 424 190 398 C192 358 193 314 192 278 Z" fill={C.skinBase} />
          {!flat && (
            <>
              <path d="M156 322 L192 322 L191 352 Q173 359 155 352 Z" fill={C.skinShadow} opacity="0.82" />
              <path d="M174 294 L169 398 L168 512 L178 512 C182 468 187 424 190 398 C192 358 193 314 192 278 Z" fill={C.skinShadow} opacity="0.52" />
              <path d="M161 278 C156 312 153 356 154 398 C155 426 160 468 162 510" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
              <path d="M192 278 C193 314 192 358 190 398 C187 424 182 468 178 510" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
            </>
          )}
          <path d="M160 398 Q170 403 180 397" fill="none" stroke={C.skinInk} strokeWidth="1.8" strokeLinecap="round" opacity={flat ? 0.55 : 0.7} />
          <path d="M162 506 C160 516 160 527 162 536 C164 542 168 545 173 545 C177 545 180 541 181 535 C182 526 180 516 178 506 Z" fill={C.skinBase} />
          <path d="M174 506 L173 545 C177 545 180 541 181 535 C182 526 180 516 178 506 Z" fill={C.skinShadow} opacity="0.46" />
          <path d="M176 512 C181 514 184 520 184 527 C184 531 181 533 178 533 L176 518 Z" fill={C.skinBase} />
          {!flat && (
            <>
              <path d="M162 508 C160 518 160 527 162 536 C164 542 168 545 173 545 C177 545 180 541 181 535 C182 526 180 517 178 508" fill="none" stroke={C.skinInk} strokeWidth="1.25" />
              <path d="M176 512 C181 514 184 520 184 527 C184 531 181 533 178 533" fill="none" stroke={C.skinInk} strokeWidth="1.2" />
            </>
          )}
          {/* Clean continuous near shoulder-to-sleeve line pinned to shared shoulderL */}
          <path d={dqSleeveNearPath} fill={C.shirtBase} stroke={ink(C.shirtInk)} strokeWidth={sw(1.35)} />
          {!flat && (
            <>
              <path d="M150 270 C155 249 166 239 179 238 L176 254 C165 256 157 264 154 280 Z" fill={C.shirtHighlight} opacity="0.34" />
              <path d="M182 262 L179 332 L188 336 C193 337 196 333 197 328 L198 264 Z" fill={C.shirtShadow} opacity="0.52" />
              <rect x="142" y="232" width="60" height="108" fill="url(#kdqCottonWeave)" clipPath="url(#kdqSleeveNearClip)" />
            </>
          )}
          <path d="M146 318 L191 325 L189 337 C188 339 185 339 182 338 L145 330 C142 329 141 326 142 323 Z" fill={C.shirtShadow} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          <path d="M147 324 L188 330" stroke={C.shirtShadowDeep} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.7" />
        </g>

        {/* HEAD */}
        <g transform={`rotate(${headTilt} 206 192)`}>
          <path d="M164 130 C160 95 178 65 212 64 C242 64 254 89 249 124 C246 142 242 152 238 156 L176 164 C170 154 166 142 164 130 Z" fill={C.hairBack} />
          <path d="M241 146 C249 154 252 159 248 163 C245 166 239 166 235 163 Z" fill={C.skinBase} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
          <path d="M238 162 L248 162 C244 166 239 167 235 164 Z" fill={C.skinShadow} opacity="0.55" />

          <g clipPath="url(#kdqFaceClip)">
            <rect x="170" y="76" width="84" height="128" fill={C.skinBase} />
            {!flat && (
              <>
                <ellipse cx="204" cy="158" rx="14" ry="8" fill="url(#kdqCheekBlush)" />
                <path d="M226 84 C240 94 247 118 245 150 C242 175 230 192 214 200 L254 200 L254 82 Z" fill="url(#kdqJawGrad)" />
                <ellipse cx="202" cy="122" rx="16" ry="11" fill="url(#kdqKeyGlow)" />
                <ellipse cx="204" cy="154" rx="12" ry="7.5" fill="url(#kdqKeyGlow)" opacity="0.72" />
                <path d="M172 114 C192 104 212 108 228 102 C240 97 248 103 251 112 L251 78 L172 78 Z" fill="url(#kdqBangsGrad)" />
                <rect x="170" y="76" width="84" height="128" fill="url(#kdqSkinGrain)" />
              </>
            )}
          </g>
          {!flat && <path d={facePath} fill="none" stroke={C.skinInk} strokeWidth="1.3" />}

          <g transform={`translate(215 141) scale(1 ${eyeScaleY}) translate(-215 -141)`}>
            {!flat && (
              <path d="M207 133.5 Q215 129.0 223 133.5" fill="none" stroke={C.skinShadowDeep} strokeWidth="0.95" strokeLinecap="round" opacity="0.32" />
            )}
            <g clipPath="url(#kdqNearEyeClip)">
              <ellipse cx="215" cy="142.2" rx="9.8" ry={eyeRy} fill={C.sclera} />
              {!flat && <path d="M205 140.8 Q215 133.0 225 140.8 Q215 136.0 205 140.8 Z" fill="#C9C4B8" opacity="0.82" />}
              <circle cx="218.5" cy="141.6" r={irisR * 1.0} fill="#2A170E" />
              {!flat && <path d="M213.6 142.8 A5.2 5.2 0 0 0 223.4 142.8 A5.6 3.0 0 0 1 213.6 142.8 Z" fill="#63361F" />}
              <circle cx="218.5" cy="141.6" r={expression === "surprised" ? 2.4 : 2.95} fill="#120A07" />
              <circle cx="220.8" cy="138.8" r="1.9" fill={C.catchlight} />
            </g>
            <path d="M204.8 140.2 C208.0 133.0 222.0 133.0 225.2 140.2 C221.6 135.4 208.4 135.4 204.8 140.2 Z" fill={C.hairBase} />
            {!flat && <path d="M209 150.2 Q215 152.2 221 150.0" fill="none" stroke={C.skinInk} strokeWidth="1.0" strokeLinecap="round" opacity="0.44" />}
          </g>

          <g transform={`translate(240 141) scale(1 ${eyeScaleY}) translate(-240 -141)`}>
            <g clipPath="url(#kdqFarEyeClip)">
              <ellipse cx="240" cy="142.2" rx="5.0" ry={eyeRy * 0.94} fill={C.sclera} />
              {!flat && <path d="M235 141.0 Q240 134.0 245 141.0 Q240 136.6 235 141.0 Z" fill="#C2BDB1" opacity="0.86" />}
              <circle cx="242" cy="142.0" r={irisR * 0.72} fill="#2A170E" />
              <circle cx="243.4" cy="140.0" r="1.2" fill={C.catchlight} />
            </g>
            <path d="M234.6 140.4 C236.4 134.0 243.6 134.0 245.4 140.4 C243.2 136.2 236.8 136.2 234.6 140.4 Z" fill={C.hairBase} />
          </g>

          {blink > 0.72 && (
            <>
              <path d="M206 142 Q215 146.5 224 142" fill="none" stroke={C.hairBase} strokeWidth="2.7" strokeLinecap="round" />
              <path d="M235 142 Q240 145.5 245 142" fill="none" stroke={C.hairBase} strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}

          <path
            d={
              expression === "surprised"
                ? "M226.4 122.4 C224.8 117.0 218.8 114.2 211.6 115.4 C206.8 116.2 203.6 118.8 202.8 121.4 C207.0 119.8 210.8 118.8 215.2 119.0 C219.8 119.2 223.4 121.0 226.4 122.4 Z"
                : expression === "focused"
                  ? "M226.4 131.2 Q214.8 126.8 202.8 128.2 C207.4 127.6 211.2 127.8 215.8 128.8 Z"
                  : "M226.4 129.6 C224.8 124.8 218.8 122.2 211.6 123.4 C206.8 124.2 203.6 126.6 202.8 129.2 C207.0 127.6 210.8 126.6 215.2 126.8 C219.8 127.0 223.4 128.6 226.4 129.6 Z"
            }
            fill={C.brow}
          />
          <path
            d={
              expression === "surprised"
                ? "M234.0 122.0 C235.4 117.4 239.0 115.2 243.4 116.4 C245.4 117.0 246.8 118.6 247.4 120.8 C244.6 119.4 242.0 118.8 239.2 119.2 Z"
                : "M234.0 129.0 C235.4 124.6 239.0 122.6 243.4 123.8 C245.4 124.4 246.8 126.0 247.4 128.0 C244.6 126.8 242.0 126.2 239.2 126.6 Z"
            }
            fill={C.brow}
          />

          {/* Subtle angled 60° nose bridge highlight + tip contour + nostril */}
          {!flat && (
            <path d="M234.5 145 L240.5 156.5" fill="none" stroke={C.skinHighlight} strokeWidth="1.25" strokeLinecap="round" opacity="0.34" />
          )}
          <path d="M235.5 145 L244.5 159.5 Q242 164.5 234 162.5" fill="none" stroke={flat ? C.skinShadow : C.skinInk} strokeWidth={flat ? 2.2 : 1.85} strokeLinecap="round" strokeLinejoin="round" opacity={flat ? 1 : 0.68} />
          {!flat && (
            <ellipse cx="238.5" cy="161.8" rx="1.3" ry="0.7" fill={C.skinShadowDeep} opacity="0.58" />
          )}

          {mouth === "talk" || mouth === "wide" ? (
            <path d="M226 173 Q234 175 241 173 Q240 183 233 184 Q227 183 226 173 Z" fill="#5B2A22" />
          ) : (
            <g>
              {!flat && <path d="M226 176.2 Q233.5 180.0 240.0 175.4 Q233.5 182.2 226 176.2 Z" fill={C.lipTint} opacity="0.28" />}
              <path d="M224 174 Q234 180 241 173" fill="none" stroke={C.skinInk} strokeWidth="2.2" strokeLinecap="round" />
            </g>
          )}

          <path d="M166 128 C161 100 169 75 186 64 C206 54 232 58 245 78 C252 89 250 102 243 108 C236 96 223 93 209 100 C196 106 188 120 185 138 C184 150 182 158 178 164 C172 154 168 140 166 128 Z" fill={C.hairBase} stroke={ink(C.hairInk)} strokeWidth={sw(1.1)} />
          <path d="M174 74 C173 61 189 54 212 58 C225 52 240 60 246 72 C232 66 212 68 194 76 Z" fill={C.hairBase} />
          <path d="M182 121 L191 122 L189 138 Q186 140 182 135 Z" fill={C.hairBase} />
          {!flat && (
            <>
              <path d="M182 80 C197 66 218 63 234 71 C219 71 200 76 188 85 Z" fill={C.hairMid} />
              <path d="M194 71 C207 65 220 65 230 70 C220 70 207 72 197 76 Z" fill={C.hairHighlight} opacity="0.58" />
              <g fill="none" strokeLinecap="round" opacity="0.68">
                <path d="M174 106 C186 80 212 67 240 76" stroke={C.hairHighlight} strokeWidth="0.9" />
                <path d="M179 95 C194 75 218 68 238 82" stroke={C.hairMid} strokeWidth="1.1" />
                <path d="M186 82 C202 66 222 63 240 74" stroke={C.hairHighlight} strokeWidth="0.78" />
              </g>
            </>
          )}

          <KarthikEar
            cx={181.5}
            cy={146}
            side="left"
            fill={C.skinBase}
            grainUrl={flat ? undefined : "url(#kdqSkinGrain)"}
            flat={flat}
          />
        </g>
      </g>
    </>
  );
};

/** Rear 3/4 View (~135° walking away facing back-right, F = (+0.71, -0.71)) — v17 polished All-4 detail */
export const KarthikRearThreeQuarter: React.FC<ViewProps> = ({
  flat,
  headTilt,
  breathe,
  leftArmDeg,
  rightArmDeg,
  showShadow,
}) => {
  const ink = (c: string) => inkOf(flat, c);
  const sw = (w = 1.3) => swOf(flat, w);

  const A = KARTHIK_ANCHORS.rearThreeQuarter;
  const W = getTuckedWaist(A);
  const shL = pinOffset(A.shoulderL, 0, 1);
  const shR = pinOffset(A.shoulderR, -2, -1);

  const torsoPath = `M${A.neckL.x} ${A.neckL.y} L${A.shoulderL.x} ${A.shoulderL.y} C${A.shoulderL.x - 5} ${A.shoulderL.y + 4} ${A.shoulderL.x - 6} ${A.shoulderL.y + 12} ${A.shoulderL.x - 5} ${A.shoulderL.y + 24} L151 328 C156 378 159 422 ${A.hemLeftX} ${A.hemCornerY} C${A.hemLeftX} ${A.hemCornerY + 6} ${A.hemLeftX + 3} ${A.hemEdgeY - 1} ${A.hemLeftX + 9} ${A.hemEdgeY} Q210 ${A.hemEdgeY + 7} ${A.hemRightX - 9} ${A.hemEdgeY} C${A.hemRightX - 3} ${A.hemEdgeY - 1} ${A.hemRightX} ${A.hemCornerY + 6} ${A.hemRightX} ${A.hemCornerY} C264 422 266 376 269 326 L272 254 C272 245 267 238 ${A.shoulderR.x} ${A.shoulderR.y} L${A.neckR.x} ${A.neckR.y} Z`;
  const rqNeckPath = "M186 178 L228 178 L233 224 L184 224 Z";
  const rqCollarPath = "M174 212 Q202 206 239 216 L241 234 Q202 242 173 233 Z";
  const rqSleeveFarPath = `M${shL.x} ${shL.y} C${shL.x - 11} ${shL.y + 5} ${shL.x - 18} ${shL.y + 15} 129 268 L123 318 C122 323 125 327 131 329 L155 335 Z`;
  const rqSleeveNearPath = `M${shR.x} ${shR.y} C${shR.x + 12} ${shR.y + 5} ${shR.x + 19} ${shR.y + 18} 279 270 L285 320 C286 325 282 329 276 331 L248 336 C243 337 240 333 239 328 L238 260 Z`;
  const legFarPath = `M${W.leftX + 1} ${W.topY} L210 ${W.topY} L208 544 C205 588 201 628 198 660 C197 688 198 712 195 738 C193 764 192 788 191 809 L160 809 C158 784 156 756 155 724 C153 692 155 668 155 654 C153 598 154 536 ${W.leftX + 1} ${W.topY} Z`;
  const legNearPath = `M206 ${W.topY} L${W.rightX} ${W.topY} C268 536 268 598 261 656 C262 676 264 704 260 732 C257 760 254 786 252 809 L221 809 C219 784 218 758 215 730 C213 704 215 676 213 656 C207 598 204 538 206 ${W.topY} Z`;

  return (
    <>
      <defs>
        <KarthikTextureDefs prefix="krq" flat={flat} />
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
        <clipPath id="krqLegFarClip">
          <path d={legFarPath} />
        </clipPath>
        <clipPath id="krqLegNearClip">
          <path d={legNearPath} />
        </clipPath>
      </defs>

      {showShadow && <ellipse cx="212" cy="857" rx="86" ry="12" fill="#1E293B" opacity={flat ? 0.16 : 0.2} />}

      {/* FAR LEG (Character's LEFT leg — viewer's LEFT) */}
      <g id="rq-leg-far">
        <rect x="166" y="806" width="20" height="32" rx="7" fill={C.skinShadow} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        <g clipPath="url(#krqLegFarClip)">
          <rect x="150" y="464" width="66" height="352" fill={C.pantsShadow} />
          {!flat && <path d="M150 478 Q182 492 212 480 L212 504 Q182 514 150 500 Z" fill={C.pantsInk} opacity="0.58" />}
          <path d="M161 650 Q176 657 192 650" fill="none" stroke={C.pantsInk} strokeWidth="1.9" strokeLinecap="round" opacity={flat ? 0.48 : 0.9} />
          <path d="M161 794 Q176 800 190 794" fill="none" stroke={C.pantsInk} strokeWidth="1.6" strokeLinecap="round" opacity={flat ? 0.44 : 0.85} />
        </g>
        {!flat && <path d={legFarPath} fill="none" stroke={C.pantsInk} strokeWidth="1.3" />}
        <rect x="157" y="804" width="38" height="19" rx="5" fill="#131D2E" stroke={ink(C.pantsInk)} strokeWidth={sw(1.25)} />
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

      {/* NEAR LEG (Character's RIGHT leg — viewer's RIGHT, sculpted calf curve!) */}
      <g id="rq-leg-near">
        <rect x="228" y="806" width="21" height="32" rx="7" fill={flat ? C.skinBase : C.skinShadow} stroke={ink(C.skinInk)} strokeWidth={sw(1.2)} />
        <g clipPath="url(#krqLegNearClip)">
          <rect x="200" y="464" width="76" height="352" fill={C.pantsBase} />
          {!flat && (
            <>
              <path d="M204 468 L229 468 L227 662 L231 810 L216 810 L212 660 Z" fill={C.pantsShadow} />
              <path d="M248 486 Q258 560 256 648 Q259 710 247 808 L266 808 L272 486 Z" fill={C.pantsHighlight} opacity="0.3" />
              <path d="M202 478 Q236 494 270 480 L270 504 Q236 516 202 500 Z" fill={C.pantsShadow} opacity="0.75" />
            </>
          )}
          <path d="M262 486 L258 656 L250 802" fill="none" stroke="#4A6B9C" strokeWidth="1.15" strokeDasharray="4 3.5" opacity={flat ? 0.48 : 0.62} />
          <path d="M219 652 Q237 659 253 652" fill="none" stroke={C.pantsInk} strokeWidth="2.0" strokeLinecap="round" opacity={flat ? 0.55 : 0.92} />
          <path d="M222 664 Q237 670 251 663" fill="none" stroke={C.pantsInk} strokeWidth="1.4" strokeLinecap="round" opacity={flat ? 0.42 : 0.65} />
          <path d="M222 794 Q237 800 251 794" fill="none" stroke={C.pantsInk} strokeWidth="1.8" strokeLinecap="round" opacity={flat ? 0.54 : 0.88} />
        </g>
        {!flat && <path d={legNearPath} fill="none" stroke={C.pantsInk} strokeWidth="1.35" />}
        <rect x="218" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} stroke={ink(C.pantsInk)} strokeWidth={sw(1.3)} />
        <path d="M219 807 Q238 813 257 807" fill="none" stroke="#36517A" strokeWidth="1.8" opacity="0.86" />
        <path d="M219 824 C219 821 223 820 240 820 L261 824 C271 827 277 835 275 846 L217 846 Z" fill={C.shoeUpper} />
        {!flat && <path d="M245 824 L261 824 C271 827 277 835 275 846 L243 846 Z" fill={C.shoeShade} opacity="0.65" />}
        {!flat && (
          <path d="M219 824 C219 821 223 820 240 820 L261 824 C271 827 277 835 275 846 L217 846 Z" fill="none" stroke={C.shoeInk} strokeWidth="1.25" />
        )}
        <path d="M219 823 L247 823 L245 839 C237 841 225 841 219 838 Z" fill={C.shoeAccent} stroke={ink(C.pantsInk)} strokeWidth={sw(1.15)} />
        <rect x="231" y="818" width="5" height="12" rx="2.2" fill={C.shoeStripe} stroke={ink(C.shirtInk)} strokeWidth={sw(0.9)} />
        <path d="M271 842 C264 834 255 830 246 829" fill="none" stroke="#9E998E" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="216" y="845" width="60" height="10" rx="4" fill={C.shoeSole} stroke={ink(C.pantsInk)} strokeWidth={sw(1.2)} />
        {!flat && <path d="M250 845 L276 845 L276 855 L250 855 Z" fill={C.shoeSoleShade} />}
        <line x1="218" y1="849.5" x2="274" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.72" />
      </g>

      {/* Pelvis bridge + pockets + shifted LEFT back center seam (derived from shared waist pins!) */}
      <path d={`M${W.leftX} ${W.topY} L${W.rightX} ${W.topY} L${W.rightX} 520 L202 520 L198 502 L194 520 L${W.leftX} 520 Z`} fill={C.pantsBase} />
      <path d={`M${W.leftX} ${W.topY} L194 ${W.topY} L194 520 L${W.leftX} 520 Z`} fill={C.pantsShadow} opacity={flat ? 0.32 : 0.92} />
      <path d={`M${W.leftX - 1} ${W.topY + 2} Q210 ${W.topY + 17} ${W.rightX + 1} ${W.topY + 2} L${W.rightX + 1} ${W.topY + 18} Q210 ${W.topY + 30} ${W.leftX - 1} ${W.topY + 16} Z`} fill={C.pantsInk} opacity={flat ? 0 : 0.48} />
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
        {/* FAR ARM (Character's LEFT arm — open seamless wrist!) */}
        <g transform={`rotate(${leftArmDeg} 152 258)`}>
          <path d="M135 278 C126 306 121 344 121 378 C121 392 120 400 121 410 C121 434 123 466 126 512 L139 512 C143 468 148 430 151 402 C154 364 156 320 157 278 Z" fill={C.skinShadow} />
          {!flat && <path d="M135 278 C126 306 121 344 121 378 C121 392 120 400 121 410 C121 434 123 466 126 510" fill="none" stroke={C.skinInk} strokeWidth="1.25" />}
          <path d="M126 506 C124 516 124 527 126 536 C127 542 131 545 135 545 C139 545 141 541 142 535 L139 506 Z" fill={C.skinShadow} />
          {!flat && <path d="M126 508 C124 518 124 527 126 536 C127 542 131 545 135 545 C139 545 141 541 142 535" fill="none" stroke={C.skinInk} strokeWidth="1.25" />}
          {/* Flush single far-left shoulder-to-sleeve line pinned to shared shoulderL */}
          <path d={rqSleeveFarPath} fill={C.shirtShadow} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          {!flat && <rect x="120" y="236" width="38" height="102" fill="url(#krqCottonWeave)" clipPath="url(#krqSleeveFarClip)" />}
          <path d="M124 318 L153 325" stroke={C.shirtInk} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.7" />
        </g>

        {/* REAR 3/4 TORSO (V-taper + matte cotton cel planes + scapula drape!) */}
        <g clipPath="url(#krqTorsoClip)">
          <rect x="132" y="212" width="152" height="288" fill={C.shirtBase} />
          {!flat && (
            <>
              <path d="M136 222 L179 222 C176 310 176 392 182 492 L136 492 Z" fill={C.shirtShadow} />
              <path d="M196 232 L268 232 L270 274 L196 274 Z" fill={C.shirtHighlight} opacity="0.32" />
              <path d="M240 274 L268 274 C264 318 260 356 254 388 L244 388 Z" fill={C.shirtHighlight} opacity="0.18" />
            </>
          )}
          <line x1="140" y1="274" x2="274" y2="274" stroke={C.shirtInk} strokeWidth="1.8" opacity={flat ? 0.55 : 0.78} />
          <line x1="140" y1="270" x2="274" y2="270" stroke={C.shirtInk} strokeWidth="0.95" strokeDasharray="3 2.5" opacity="0.65" />
          <line x1="194" y1="274" x2="194" y2="334" stroke={C.shirtInk} strokeWidth="1.5" opacity={flat ? 0.4 : 0.55} />
          <path d="M188 275 L186 318 M200 275 L202 318" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.4" strokeLinecap="round" opacity={flat ? 0.44 : 0.75} />
          <path d="M214 294 Q228 310 232 332" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.35" strokeLinecap="round" opacity={flat ? 0.3 : 0.5} />
          <path d="M154 316 Q164 324 171 334 M164 434 Q170 452 167 472 M238 434 Q233 452 236 472" fill="none" stroke={C.shirtShadowDeep} strokeWidth="1.55" strokeLinecap="round" opacity={flat ? 0.45 : 0.72} />
          <path d="M154 264 Q157 294 156 324" fill="none" stroke={C.shirtInk} strokeWidth="1.5" opacity={flat ? 0.42 : 0.56} />
          {!flat && <path d="M156 468 Q210 482 264 468 L264 488 Q210 494 156 488 Z" fill={C.shirtShadow} opacity="0.7" />}
          <path d="M156 464 Q210 478 264 464" fill="none" stroke={C.shirtInk} strokeWidth="1.05" strokeDasharray="3.5 2.5" opacity="0.6" />
          {!flat && <rect x="132" y="212" width="152" height="288" fill="url(#krqCottonWeave)" pointerEvents="none" />}
        </g>
        {!flat && <path d={torsoPath} fill="none" stroke={C.shirtInk} strokeWidth="1.4" />}

        {/* NEAR ARM (Character's RIGHT arm — open seamless wrist, matte sleeve highlight!) */}
        <g transform={`rotate(${rightArmDeg} 254 258)`}>
          <path d="M250 278 C248 310 249 346 252 380 C253 392 253 402 255 412 C258 434 261 464 265 512 L281 512 C284 466 286 432 284 404 C283 390 282 380 280 368 C278 336 273 304 266 278 Z" fill={C.skinBase} />
          {!flat && (
            <>
              <path d="M248 318 L279 318 L280 348 Q264 356 248 348 Z" fill={C.skinShadow} opacity="0.82" />
              <path d="M249 278 L260 278 C258 326 261 368 265 408 L271 512 L265 512 C261 464 258 434 255 412 C253 402 253 392 252 380 C249 346 248 310 249 278 Z" fill={C.skinShadow} opacity="0.54" />
              <path d="M250 278 C248 310 249 346 252 380 C253 392 253 402 255 412 C258 434 261 464 265 510" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
              <path d="M266 278 C273 304 278 336 280 368 C282 380 283 390 284 404 C286 432 284 466 281 510" fill="none" stroke={C.skinInk} strokeWidth="1.3" />
            </>
          )}
          <path d="M258 398 Q268 402 276 397" fill="none" stroke={C.skinInk} strokeWidth="1.6" strokeLinecap="round" opacity={flat ? 0.42 : 0.6} />
          <path d="M265 506 C263 516 263 527 265 536 C267 542 271 545 276 545 C280 545 283 541 284 535 C285 526 283 516 281 506 Z" fill={C.skinBase} />
          {!flat && (
            <path d="M265 506 L273 506 L273 544 C269 543 266 540 265 536 C263 527 263 516 265 506 Z" fill={C.skinShadow} opacity="0.5" />
          )}
          {!flat && (
            <path d="M265 508 C263 518 263 527 265 536 C267 542 271 545 276 545 C280 545 283 541 284 535 C285 526 283 517 281 508" fill="none" stroke={C.skinInk} strokeWidth="1.25" />
          )}
          <path d="M277 523 C278 529 278 535 276 539" fill="none" stroke={C.skinInk} strokeWidth="1.1" strokeLinecap="round" opacity={flat ? 0.3 : 0.58} />
          {/* Flush single near-right shoulder-to-sleeve line pinned to shared shoulderR */}
          <path d={rqSleeveNearPath} fill={C.shirtBase} />
          {!flat && (
            <>
              <path d={`M${shR.x - 3} ${shR.y + 3} C${shR.x + 8} ${shR.y + 7} ${shR.x + 16} ${shR.y + 18} 277 270 L269 274 C264 256 256 247 246 247 Z`} fill={C.shirtHighlight} opacity="0.34" />
              <rect x="236" y="232" width="52" height="108" fill="url(#krqCottonWeave)" clipPath="url(#krqSleeveNearClip)" />
              <path d={`M${shR.x} ${shR.y} C${shR.x + 12} ${shR.y + 5} ${shR.x + 19} ${shR.y + 18} 279 270 L285 320`} fill="none" stroke={C.shirtInk} strokeWidth="1.35" />
            </>
          )}
          <path d="M285 318 L244 325 L246 337 C247 339 250 339 253 338 L286 330 C289 329 290 326 289 323 Z" fill={C.shirtShadow} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          <path d="M283 323 L247 330" stroke={C.shirtShadowDeep} strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.72" />
        </g>

        {/* NECK + NAPE TENDON + COLLAR (clipped soft shadow!) */}
        <g>
          <g clipPath="url(#krqNeckClip)">
            <path d={rqNeckPath} fill={C.skinBase} />
            {!flat && (
              <>
                <path d="M186 178 L203 178 L202 224 L184 224 Z" fill={C.skinShadow} opacity="0.46" />
                <path d="M184 178 L232 178 L232 206 Q206 216 184 204 Z" fill="url(#krqNeckShadow)" />
                <path d={rqNeckPath} fill="url(#krqSkinGrain)" />
                <path d="M214 198 L215 214" fill="none" stroke={C.skinInk} strokeWidth="1.15" strokeLinecap="round" opacity="0.45" />
              </>
            )}
          </g>
          <path d={rqNeckPath} fill="none" stroke={ink(C.skinInk)} strokeWidth={sw(1.25)} />
          <path d={rqCollarPath} fill={C.shirtBase} stroke={ink(C.shirtInk)} strokeWidth={sw(1.3)} />
          {!flat && <rect x="170" y="204" width="74" height="40" fill="url(#krqCottonWeave)" clipPath="url(#krqCollarClip)" />}
          <path d="M173 228 Q202 238 241 230 L241 236 Q202 244 173 234 Z" fill={C.shirtShadow} opacity="0.82" />
          <path d="M175 217 Q202 212 238 220" fill="none" stroke={C.shirtInk} strokeWidth="0.95" strokeDasharray="2.5 2.5" opacity="0.65" />
        </g>

        {/* REAR 3/4 HEAD (smooth cheek, brushed hair strands, anatomical sculpted ears!) */}
        <g transform={`rotate(${headTilt} 206 192)`}>
          <KarthikEar
            cx={169.5}
            cy={146.5}
            side="left"
            scaleX={0.62}
            scaleY={0.86}
            fill={C.skinShadow}
            grainUrl={flat ? undefined : "url(#krqSkinGrain)"}
            flat={flat}
            detailed={false}
          />
          <path d="M222 96 C236 104 244 120 244 138 C244 156 239 170 230 180 C224 186 216 187 206 182 L206 168 Z" fill={C.skinBase} />
          {!flat && (
            <>
              <path d="M222 96 C236 104 244 120 244 138 C244 156 239 170 230 180 C224 186 216 187 206 182 L206 168 Z" fill="url(#krqSkinGrain)" />
              <path d="M210 180 C220 183 227 180 234 171 C238 166 240 160 242 154 L242 162 C239 171 235 177 229 181 C223 186 216 186 208 182 Z" fill={C.skinShadow} opacity="0.45" />
            </>
          )}
          {!flat && (
            <path d="M222 96 C236 104 244 120 244 138 C244 156 239 170 230 180 C225 185 218 186 211 184" fill="none" stroke={C.skinInk} strokeWidth="1.25" strokeLinecap="round" />
          )}
          <path
            d="M168 128 C162 94 178 62 210 58 C236 60 249 82 246 112 C243 122 237 127 230 130 C223 133 221 144 220 156 C219 169 214 179 205 185 Q188 190 176 180 C170 168 168 148 168 128 Z"
            fill={C.hairBase}
            stroke={ink(C.hairInk)}
            strokeWidth={sw(1.2)}
          />
          <path d="M176 74 C172 64 182 60 192 64 C190 55 205 52 220 58 C229 53 242 60 246 70 C252 69 255 76 251 84 C240 74 228 69 212 72 C195 74 184 75 176 74 Z" fill={C.hairBase} />
          {!flat && (
            <>
              <path d="M174 166 Q194 175 216 165 L212 182 Q192 190 176 180 Z" fill={C.hairBack} />
              <path d="M180 86 C198 69 220 67 238 78 C222 76 201 79 183 92 Z" fill={C.hairMid} />
              <path d="M192 75 C206 67 222 67 233 73 C221 72 206 74 195 79 Z" fill={C.hairHighlight} opacity="0.56" />
              <path d="M176 118 C192 108 212 106 228 114 C212 114 194 116 178 124 Z" fill={C.hairMid} opacity="0.68" />
              <g fill="none" strokeLinecap="round" opacity="0.64">
                <path d="M174 102 C190 80 218 72 242 88" stroke={C.hairHighlight} strokeWidth="0.85" />
                <path d="M176 116 C194 100 218 98 236 110" stroke={C.hairMid} strokeWidth="1.0" />
                <path d="M178 140 C192 132 208 132 218 142" stroke={C.hairMid} strokeWidth="0.9" />
                <path d="M182 162 C194 156 206 156 214 162" stroke={C.hairMid} strokeWidth="0.8" />
              </g>
            </>
          )}
          <path d="M220 125 L227 125 L225 137 Q223 139 220 135 Z" fill={C.hairBase} />
          <KarthikEar
            cx={224}
            cy={146.5}
            side="right"
            fill={C.skinBase}
            grainUrl={flat ? undefined : "url(#krqSkinGrain)"}
            flat={flat}
          />
        </g>
      </g>
    </>
  );
};
