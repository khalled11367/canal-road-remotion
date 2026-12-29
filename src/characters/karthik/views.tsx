import React from "react";
import { KARTHIK_COLORS as C } from "./palette";

export interface ViewProps {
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

/** 3/4 View facing viewer's RIGHT (~35°) — exact same heights & baseline y = 855 as front view */
export const KarthikThreeQuarter: React.FC<ViewProps> = ({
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
  const nearBrow =
    expression === "focused"
      ? "M188 122 Q200 124 210 128"
      : expression === "surprised"
        ? "M187 114 Q199 107 210 112"
        : expression === "happy"
          ? "M188 119 Q199 113 210 117"
          : "M188 123 Q199 118 210 122";
  const farBrow =
    expression === "focused"
      ? "M225 127 Q233 123 241 122"
      : expression === "surprised"
        ? "M225 112 Q233 108 242 114"
        : expression === "happy"
          ? "M225 117 Q233 114 242 120"
          : "M225 122 Q233 119 242 124";

  return (
    <>
      <defs>
        <clipPath id="ktqFaceClip">
          <path d="M174 126 C173 99 190 82 214 82 C236 82 249 98 249 124 C249 144 248 164 238 182 C231 194 224 199 216 199 C202 199 189 191 180 176 C174 162 174 144 174 126 Z" />
        </clipPath>
        <clipPath id="ktqTorsoClip">
          <path d="M180 222 L138 238 C132 241 130 248 132 258 L146 326 L151 472 C151 478 155 482 162 483 Q214 491 260 483 C267 482 271 478 271 472 L273 324 L283 256 C284 247 281 240 275 237 L236 222 Z" />
        </clipPath>
        <clipPath id="ktqNearEyeClip">
          <ellipse cx="200" cy="141" rx="10.4" ry={eyeRy} />
        </clipPath>
        <clipPath id="ktqFarEyeClip">
          <ellipse cx="233" cy="141" rx="8.1" ry={eyeRy * 0.96} />
        </clipPath>
      </defs>

      {showShadow && <ellipse cx="212" cy="857" rx="88" ry="12" fill="#1E293B" opacity="0.16" />}

      {/* FAR LEG (viewer's right, slightly tucked & darker) */}
      <g id="tq-leg-far">
        <rect x="228" y="806" width="20" height="32" rx="7" fill={C.skinShadow} />
        <path
          d="M210 468 L266 468 L268 534 L263 660 L256 811 C256 816 252 820 246 820 L234 820 C228 820 224 817 224 812 L219 664 L212 544 Z"
          fill={C.pantsShadow}
        />
        <path d="M225 655 Q239 662 253 655" fill="none" stroke="#111A29" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="221" y="804" width="38" height="19" rx="5" fill="#172133" />
        {/* Far sneaker pointing 3/4 right (balanced stance) */}
        <path
          d="M225 823 C221 827 220 835 220 845 L220 848 C220 852 223 854 227 854 L288 854 C294 854 297 850 295 844 C292 835 282 830 266 828 L249 821 C242 825 232 825 225 823 Z"
          fill={C.shoeShade}
        />
        <path d="M225 823 C221 827 220 835 220 844 L234 844 L235 824 Z" fill="#1B2638" />
        <path d="M260 829 L253 827 L246 845 L254 845 Z" fill="#1B2638" />
        <path d="M249 826 L242 824 L235 845 L243 845 Z" fill="#C99224" />
        <path d="M220 845 L295 845 L295 849 C295 853 292 855 288 855 L226 855 C222 855 219 852 220 847 Z" fill="#273345" />
      </g>

      {/* NEAR LEG (viewer's left, slightly forward) */}
      <g id="tq-leg-near">
        <rect x="168" y="806" width="21" height="32" rx="7" fill={C.skinBase} />
        <path
          d="M153 468 L214 468 L212 544 L203 664 L194 812 C193 817 189 820 183 820 L170 820 C164 820 160 816 160 811 L156 660 L150 532 Z"
          fill={C.pantsBase}
        />
        <path d="M196 468 L214 468 L212 544 L203 664 L194 812 L185 812 L191 664 L197 544 Z" fill={C.pantsShadow} opacity="0.55" />
        <path d="M165 656 Q179 663 193 655" fill="none" stroke={C.pantsShadow} strokeWidth="2.8" strokeLinecap="round" />
        <rect x="157" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
        <line x1="161" y1="810" x2="193" y2="810" stroke="#334766" strokeWidth="1.8" opacity="0.55" />
        {/* Near sneaker pointing 3/4 right */}
        <path
          d="M162 823 C158 827 157 835 157 845 L157 848 C157 852 160 854 164 854 L236 854 C242 854 245 850 243 844 C240 835 230 830 212 828 L190 821 C182 825 170 825 162 823 Z"
          fill={C.shoeUpper}
        />
        <path d="M162 823 C158 827 157 835 157 844 L171 844 L172 824 Z" fill={C.shoeAccent} />
        <path d="M204 829 L196 827 L189 845 L198 845 Z" fill={C.shoeAccent} />
        <path d="M192 826 L185 824 L178 845 L186 845 Z" fill={C.shoeStripe} />
        <path d="M214 832 L207 834 M208 829 L202 831 M203 826 L196 828" stroke={C.shoeAccent} strokeWidth="2" strokeLinecap="round" />
        <path d="M157 845 L243 845 L243 849 C243 853 240 855 236 855 L163 855 C159 855 156 852 157 847 Z" fill={C.shoeSole} />
        <line x1="159" y1="845" x2="242" y2="845" stroke={C.shoeShade} strokeWidth="1.8" />
      </g>

      {/* Pelvis bridge + hem shadow */}
      <path d="M152 468 L266 468 L264 514 L216 514 L212 498 L206 514 L154 514 Z" fill={C.pantsBase} />
      <path d="M216 468 L266 468 L264 514 L216 514 Z" fill={C.pantsShadow} opacity="0.5" />
      <path d="M151 478 Q214 495 271 478 L271 491 Q214 504 151 491 Z" fill="#111827" opacity="0.32" />

      {/* UPPER BODY */}
      <g transform={`translate(0, ${breathe})`}>
        {/* FAR ARM (viewer's right, tucked behind torso) */}
        <g transform={`rotate(${leftArmDeg} 266 258)`}>
          <path d="M280 278 C290 308 296 352 299 398 C302 426 300 468 299 512 L284 512 C280 468 273 424 268 398 C264 358 261 312 260 278 Z" fill={C.skinShadow} />
          <path d="M299 506 C301 516 301 527 299 536 C298 542 294 545 289 545 C285 545 282 541 281 535 C280 526 281 516 284 506 Z" fill={C.skinShadow} />
          <path d="M262 241 C273 237 284 244 291 268 L300 318 C301 323 298 327 293 329 L268 336 C264 337 260 334 259 329 L256 264 Z" fill={C.shirtShadow} />
        </g>

        {/* TORSO (angled 3/4 right) */}
        <g clipPath="url(#ktqTorsoClip)">
          <rect x="124" y="212" width="170" height="288" fill={C.shirtBase} />
          <path d="M248 222 L292 222 L280 496 L242 496 L246 324 Z" fill={C.shirtShadow} opacity="0.72" />
          <path d="M136 238 L184 222 L192 238 L146 260 Z" fill={C.shirtHighlight} opacity="0.58" />
          <path d="M140 239 Q149 278 147 324" fill="none" stroke={C.shirtDetail} strokeWidth="2.1" strokeLinecap="round" opacity="0.62" />
          {/* Foreshortened chest pocket */}
          <path d="M234 304 L257 304 L257 334 L245.5 340 L234 334 Z" fill={C.shirtShadow} opacity="0.36" />
          <path d="M234 304 L257 304" stroke={C.shirtDetail} strokeWidth="2.1" opacity="0.72" />
          <path d="M148 475 Q214 484 272 475" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.42" />
          {/* Shifted button placket */}
          <rect x="212" y="276" width="14" height="214" fill={C.shirtHighlight} opacity="0.28" />
          <line x1="212" y1="276" x2="212" y2="490" stroke={C.shirtDetail} strokeWidth="1.4" opacity="0.42" />
          <line x1="226" y1="276" x2="226" y2="490" stroke={C.shirtDetail} strokeWidth="1.4" opacity="0.52" />
          {[302, 344, 386, 428, 466].map((by) => (
            <g key={by}>
              <circle cx="219" cy={by} r="3.4" fill={C.shirtDetail} />
              <circle cx="218.2" cy={by - 0.8} r="1.1" fill={C.shirtHighlight} opacity="0.75" />
            </g>
          ))}
        </g>

        {/* NEAR ARM (viewer's left — overlaps smoothly over torso edge) */}
        <g transform={`rotate(${rightArmDeg} 146 258)`}>
          <path d="M132 278 C120 308 112 352 108 398 C104 426 105 468 105 512 L121 512 C126 468 135 424 141 398 C147 358 152 312 155 278 Z" fill={C.skinBase} />
          <path d="M139 308 L127 398 L115 512 L121 512 C126 468 135 424 141 398 C147 358 152 312 155 278 Z" fill={C.skinShadow} opacity="0.46" />
          <path d="M118 398 Q128 403 136 397" fill="none" stroke={C.skinShadow} strokeWidth="2.4" strokeLinecap="round" />
          <g>
            <path d="M105 506 C103 516 103 527 105 536 C106 542 110 545 115 545 C119 545 122 541 123 535 C124 526 123 516 121 506 Z" fill={C.skinBase} />
            <path d="M115 506 L115 545 C119 545 122 541 123 535 C124 526 123 516 121 506 Z" fill={C.skinShadow} opacity="0.42" />
            <path d="M118 512 C123 514 126 520 126 527 C126 531 124 533 121 533 L119 518 Z" fill={C.skinBase} />
          </g>
          <path d="M158 242 C145 237 132 245 123 268 L111 318 C110 323 113 327 119 329 L149 337 C153 338 157 335 158 330 L164 264 Z" fill={C.shirtBase} />
          <path d="M149 262 L142 332 L149 337 C153 338 157 335 158 330 L164 264 Z" fill={C.shirtShadow} opacity="0.7" />
          <path d="M111 316 L152 326 L149 338 C148 340 145 340 142 339 L110 330 C107 329 106 326 107 323 Z" fill={C.shirtShadow} />
          <path d="M111 316 L152 326" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.55" />
        </g>

        {/* NECK & OPEN 3D COLLAR (shifted for 3/4 view) */}
        <g>
          <path d="M180 218 Q210 207 238 218 L242 234 Q210 223 176 234 Z" fill={C.shirtDetail} />
          <path d="M190 184 L227 184 L232 222 L236 236 L218 282 L187 236 L189 222 Z" fill={C.skinBase} />
          <path d="M214 188 L227 184 L232 222 L236 236 L218 282 L214 234 Z" fill={C.skinShadow} opacity="0.45" />
          <ellipse cx="209" cy="197" rx="19" ry="12" fill={C.skinShadow} opacity="0.9" />
          <path d="M187 226 L218 282 L236 226" fill="none" stroke={C.shirtCollarIn} strokeWidth="2.4" strokeLinejoin="round" opacity="0.58" />
          <path d="M184 218 L168 240 L187 268 L217 282 L195 238 Z" fill="#8C5D0E" opacity="0.55" />
          <path d="M236 218 L250 238 L236 266 L219 282 L230 238 Z" fill="#8C5D0E" opacity="0.6" />
          <path d="M186 216 L169 234 L186 261 L217 278 L193 229 Z" fill={C.shirtHighlight} />
          <path d="M186 261 L217 278 L193 229" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinejoin="round" opacity="0.6" />
          <path d="M234 216 L248 234 L236 261 L219 278 L232 229 Z" fill={C.shirtBase} />
          <path d="M236 261 L219 278 L232 229" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinejoin="round" opacity="0.65" />
        </g>

        {/* HEAD (3/4 view facing RIGHT — near eye full, far eye foreshortened, ONE ear visible) */}
        <g transform={`rotate(${headTilt} 208 192)`}>
          <path d="M164 126 C160 94 179 67 212 66 C244 66 258 92 254 126 C252 140 247 151 244 154 L173 154 C169 149 166 140 164 126 Z" fill={C.hairBack} />
          {/* Left ear (viewer's left — open-front style) */}
          <ellipse cx="172" cy="145" rx="8.6" ry="13.4" fill={C.skinBase} />
          <path d="M170 139 C167 143 168 149 172 151" fill="none" stroke={C.skinShadow} strokeWidth="2.1" strokeLinecap="round" />

          <g clipPath="url(#ktqFaceClip)">
            <rect x="166" y="76" width="88" height="128" fill={C.skinBase} />
            <path d="M229 82 C246 90 251 118 247 153 C244 177 232 195 218 200 L254 200 L254 82 Z" fill={C.skinShadow} opacity="0.4" />
            <path d="M168 106 C188 98 208 102 224 97 C238 92 248 99 252 108 L252 78 L168 78 Z" fill={C.skinShadow} opacity="0.52" />
            <ellipse cx="192" cy="162" rx="9" ry="4.2" fill="#B86B46" opacity="0.2" />
          </g>

          {/* Near Eye (viewer's left — full) */}
          <g transform={`translate(200 141) scale(1 ${eyeScaleY}) translate(-200 -141)`}>
            <g clipPath="url(#ktqNearEyeClip)">
              <ellipse cx="200" cy="141" rx="10.4" ry={eyeRy} fill={C.sclera} />
              <circle cx="203" cy="141" r={irisR} fill={C.iris} />
              <circle cx="205.4" cy="138.4" r="1.9" fill={C.catchlight} />
            </g>
            <path d="M189 139.5 Q200 130 211 139" fill="none" stroke={C.hairBase} strokeWidth="3" strokeLinecap="round" />
          </g>

          {/* Far Eye (viewer's right — foreshortened inside cheek contour) */}
          <g transform={`translate(233 141) scale(1 ${eyeScaleY}) translate(-233 -141)`}>
            <g clipPath="url(#ktqFarEyeClip)">
              <ellipse cx="233" cy="141" rx="8.1" ry={eyeRy * 0.96} fill={C.sclera} />
              <circle cx="235" cy="141" r={irisR * 0.88} fill={C.iris} />
              <circle cx="237" cy="138.6" r="1.6" fill={C.catchlight} />
            </g>
            <path d="M225 139 Q233 130.5 241 139.5" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
          </g>

          {blink > 0.72 && (
            <>
              <path d="M190 142 Q200 147 210 142" fill="none" stroke={C.hairBase} strokeWidth="2.7" strokeLinecap="round" />
              <path d="M225 142 Q233 146 241 142" fill="none" stroke={C.hairBase} strokeWidth="2.5" strokeLinecap="round" />
            </>
          )}

          <path d={nearBrow} fill="none" stroke={C.brow} strokeWidth="4" strokeLinecap="round" />
          <path d={farBrow} fill="none" stroke={C.brow} strokeWidth="3.6" strokeLinecap="round" />

          {/* 3/4 Nose shadow stopping below brow (never touches far eye) */}
          <path d="M219 144 L225 160 Q222 165 213 163" fill="none" stroke={C.skinShadow} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />

          {/* Mouth shifted slightly right */}
          {mouth === "talk" || mouth === "wide" ? (
            <g>
              <path d="M210 173 Q220 175 229 173 Q228 184 219 185 Q211 184 210 173 Z" fill="#5B2A22" />
              <path d="M212 174 Q220 176 227 174 L226 177 Q220 178 213 177 Z" fill="#FAF8F4" />
            </g>
          ) : (
            <path d="M208 174 Q219 181 229 173" fill="none" stroke={C.skinLine} strokeWidth="2.5" strokeLinecap="round" />
          )}

          {/* Hair sweeping right over crown */}
          <path d="M168 126 C163 102 168 82 178 71 C188 60 206 56 222 58 C237 60 248 68 253 81 C258 93 255 110 249 124 C246 116 244 109 240 103 C232 92 222 89 210 94 C200 97 192 104 184 105 C178 106 174 116 172 126 Z" fill={C.hairBase} />
          <path d="M174 74 C170 64 180 60 191 64 C189 55 204 52 220 58 C229 53 242 60 247 70 C254 69 258 76 254 85 C242 74 228 69 212 72 C194 74 182 75 174 74 Z" fill={C.hairBase} />
          <path d="M173 118 L179 119 L177 136 Q175 138 173 132 Z" fill={C.hairBase} />
          <path d="M189 74 C201 66 216 64 228 69 C218 71 206 73 194 78 Z" fill={C.hairHighlight} opacity="0.88" />
          <path d="M218 80 C227 77 236 79 242 86 C234 84 226 84 218 85 Z" fill={C.hairHighlight} opacity="0.7" />
        </g>
      </g>
    </>
  );
};

/** True Side Profile View facing viewer's RIGHT — strictly ONE eye, real profile nose/jaw, natural S-curve */
export const KarthikSide: React.FC<ViewProps> = ({
  expression,
  mouth,
  blink,
  headTilt,
  breathe,
  rightArmDeg,
  showShadow,
}) => {
  const { eyeRy, irisR, eyeScaleY } = getEyeDims(expression, blink);
  return (
    <>
      <defs>
        <clipPath id="ksideEyeClip">
          <ellipse cx="229" cy="140" rx="8.8" ry={eyeRy} />
        </clipPath>
        <clipPath id="ksideTorsoClip">
          {/* Natural human side S-curve: fuller rounded upper back & chest -> trim waist */}
          <path d="M186 222 C170 232 162 254 164 282 C166 318 172 356 172 396 C172 426 174 452 174 468 C174 477 179 483 187 484 L242 484 C250 483 254 477 254 468 C252 434 248 394 252 354 C258 308 258 256 240 226 Z" />
        </clipPath>
      </defs>

      {showShadow && <ellipse cx="212" cy="857" rx="82" ry="12" fill="#1E293B" opacity="0.16" />}

      {/* PROFILE LEG & SNEAKER (natural thigh volume + calf curve behind knee) */}
      <g id="side-leg">
        <rect x="200" y="806" width="22" height="32" rx="7" fill={C.skinBase} />
        <path
          d="M174 468 L250 468 C254 514 251 584 243 656 C239 714 233 768 230 812 C229 817 225 820 219 820 L199 820 C193 820 190 816 190 811 C188 776 179 730 177 694 C176 676 180 662 180 650 C172 590 168 528 174 468 Z"
          fill={C.pantsBase}
        />
        <path d="M174 468 L192 468 C188 534 192 598 195 654 C193 676 196 720 199 812 L190 812 C188 776 179 730 177 694 C176 676 180 662 180 650 C172 590 168 528 174 468 Z" fill={C.pantsShadow} opacity="0.5" />
        <path d="M214 654 Q227 660 237 654" fill="none" stroke={C.pantsShadow} strokeWidth="2.6" strokeLinecap="round" />
        <rect x="188" y="804" width="44" height="19" rx="5" fill={C.pantsCuff} />
        {/* Profile Sneaker pointing RIGHT */}
        <path
          d="M188 823 C184 827 183 835 183 845 L183 848 C183 852 186 854 190 854 L270 854 C276 854 279 850 277 844 C274 835 264 830 244 828 L220 821 C211 825 196 825 188 823 Z"
          fill={C.shoeUpper}
        />
        <path d="M188 823 C184 827 183 835 183 844 L199 844 L200 824 Z" fill={C.shoeAccent} />
        <path d="M233 829 L225 827 L218 845 L227 845 Z" fill={C.shoeAccent} />
        <path d="M221 826 L214 824 L207 845 L215 845 Z" fill={C.shoeStripe} />
        <path d="M243 832 L236 834 M237 829 L231 831 M232 826 L225 828" stroke={C.shoeAccent} strokeWidth="2" strokeLinecap="round" />
        <path d="M183 845 L277 845 L277 849 C277 853 274 855 270 855 L189 855 C185 855 182 852 183 847 Z" fill={C.shoeSole} />
        <line x1="185" y1="845" x2="276" y2="845" stroke={C.shoeShade} strokeWidth="1.8" />
        <path d="M174 478 Q214 494 254 478 L254 491 Q214 502 174 491 Z" fill="#111827" opacity="0.3" />
      </g>

      {/* UPPER BODY */}
      <g transform={`translate(0, ${breathe})`}>
        {/* TORSO (side profile) */}
        <g clipPath="url(#ksideTorsoClip)">
          <rect x="158" y="214" width="104" height="282" fill={C.shirtBase} />
          <path d="M160 220 L192 220 L194 492 L160 492 Z" fill={C.shirtShadow} opacity="0.62" />
          <path d="M240 226 L262 260 L258 486 L244 486 Z" fill={C.shirtHighlight} opacity="0.45" />
          <path d="M174 475 Q214 483 254 475" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.45" />
        </g>

        {/* SLANTED PROFILE NECK + COLLAR BAND */}
        <g>
          <path d="M192 182 L228 184 L232 224 L186 226 Z" fill={C.skinBase} />
          <path d="M192 184 C202 198 214 205 230 202 L228 184 Z" fill={C.skinShadow} opacity="0.88" />
          {/* Profile shirt collar wrapping smoothly around neck */}
          <path d="M182 218 L230 220 L238 238 L225 256 L186 232 Z" fill={C.shirtHighlight} />
          <path d="M186 232 L225 256 L221 264 L180 236 Z" fill={C.shirtShadow} opacity="0.62" />
          <path d="M182 218 L230 220 L225 256" fill="none" stroke={C.shirtDetail} strokeWidth="1.8" strokeLinejoin="round" opacity="0.6" />
        </g>

        {/* NEAR ARM (subtle natural relaxed curve at elbow) */}
        <g transform={`rotate(${rightArmDeg} 206 258)`}>
          <path d="M193 278 C189 318 188 360 192 398 C196 432 204 474 208 512 L224 512 C226 474 225 432 221 398 C220 358 221 314 218 278 Z" fill={C.skinBase} />
          <path d="M193 278 L202 278 C199 328 199 368 202 398 C205 434 211 474 214 512 L208 512 C204 474 196 432 192 398 C188 360 189 318 193 278 Z" fill={C.skinShadow} opacity="0.45" />
          <path d="M197 398 Q208 403 218 397" fill="none" stroke={C.skinShadow} strokeWidth="2.2" strokeLinecap="round" />
          {/* Clean short side hand */}
          <path d="M208 506 C206 516 206 527 208 536 C210 542 214 545 219 545 C223 545 226 541 227 535 C228 526 226 516 224 506 Z" fill={C.skinBase} />
          <path d="M220 506 L219 545 C223 545 226 541 227 535 C228 526 226 516 224 506 Z" fill={C.skinShadow} opacity="0.42" />
          <path d="M222 512 C227 514 230 520 230 527 C230 531 227 533 224 533 L222 518 Z" fill={C.skinBase} />
          {/* Profile short sleeve */}
          <path d="M188 246 C183 264 183 292 185 326 L227 326 C228 292 226 264 220 246 Z" fill={C.shirtBase} />
          <path d="M185 264 L198 264 L199 326 L185 326 Z" fill={C.shirtShadow} opacity="0.58" />
          <rect x="184" y="318" width="44" height="14" rx="4" fill={C.shirtShadow} />
          <line x1="185" y1="318" x2="227" y2="318" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.55" />
        </g>

        {/* PROFILE HEAD (rounded skull, crisp jaw curve to ear, strictly ONE eye, clean nose/lips) */}
        <g transform={`rotate(${headTilt} 206 192)`}>
          {/* Rounded back cranium hair mass tapering cleanly into nape */}
          <path d="M164 134 C159 96 174 64 208 62 C236 62 248 80 245 104 L192 178 C178 176 168 158 164 134 Z" fill={C.hairBack} />
          {/* Profile Face silhouette with clean angled jaw curving UP to the ear */}
          <path
            d="M186 88 C220 85 239 98 242 122 C243 132 242 138 245 144 C250 152 252 158 249 162 C247 165 242 165 241 168 C241 171 242 174 240 177 C240 180 239 183 237 185 C238 190 235 196 224 198 C208 199 194 188 186 168 C178 150 176 122 186 88 Z"
            fill={C.skinBase}
          />
          {/* Subtle jaw & nose underside shadows */}
          <path d="M238 163 L249 162 C244 166 239 167 236 165 Z" fill={C.skinShadow} opacity="0.6" />
          <path d="M188 166 C198 186 212 195 229 195 L224 198 C208 199 194 188 186 168 Z" fill={C.skinShadow} opacity="0.42" />

          {/* ONE single profile eye */}
          <g transform={`translate(229 140) scale(1 ${eyeScaleY}) translate(-229 -140)`}>
            <g clipPath="url(#ksideEyeClip)">
              <ellipse cx="229" cy="140" rx="8.8" ry={eyeRy} fill={C.sclera} />
              <circle cx="233.5" cy="140" r={irisR * 0.92} fill={C.iris} />
              <circle cx="235.5" cy="137.8" r="1.6" fill={C.catchlight} />
            </g>
            <path d="M220 139 Q230 130 238 139" fill="none" stroke={C.hairBase} strokeWidth="2.9" strokeLinecap="round" />
          </g>
          {blink > 0.72 && (
            <path d="M221 141 Q230 145 237 141" fill="none" stroke={C.hairBase} strokeWidth="2.6" strokeLinecap="round" />
          )}

          {/* Profile eyebrow */}
          <path
            d={expression === "surprised" ? "M221 114 Q232 108 242 115" : expression === "focused" ? "M221 124 Q231 124 241 128" : "M221 121 Q232 117 242 123"}
            fill="none"
            stroke={C.brow}
            strokeWidth="3.8"
            strokeLinecap="round"
          />

          {/* Profile mouth */}
          {mouth === "talk" || mouth === "wide" ? (
            <path d="M240 173 L232 174 Q233 183 239 183 Z" fill="#5B2A22" />
          ) : (
            <path d="M240 174 Q234 176 229 173" fill="none" stroke={C.skinLine} strokeWidth="2.3" strokeLinecap="round" />
          )}

          {/* Rounded natural profile crown hair sweeping smoothly into nape */}
          <path d="M164 134 C159 102 169 72 192 62 C212 53 236 59 246 78 C252 88 250 99 242 104 C234 94 221 92 206 100 C194 107 187 121 186 138 C185 154 185 168 182 176 C173 166 167 152 164 134 Z" fill={C.hairBase} />
          <path d="M174 74 C174 60 192 54 214 58 C226 52 242 60 246 74 C230 66 212 68 196 76 Z" fill={C.hairBase} />
          {/* Tapered sideburn blending organically into ear */}
          <path d="M185 124 L196 124 L195 142 Q190 144 185 138 Z" fill={C.hairBase} />
          <path d="M186 73 C202 65 220 64 233 71 C221 72 205 75 191 81 Z" fill={C.hairHighlight} opacity="0.86" />

          {/* ONE open-front profile ear blended cleanly into jaw */}
          <ellipse cx="189" cy="147" rx="9" ry="13.5" fill={C.skinBase} />
          <path d="M187 140 C183 144 184 152 189 154" fill="none" stroke={C.skinShadow} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>
    </>
  );
};

/** Exact Back View — full rear hair, back collar, shoulder yoke seam, rear pockets, sneaker heels */
export const KarthikBack: React.FC<ViewProps> = ({
  headTilt,
  breathe,
  leftArmDeg,
  rightArmDeg,
  showShadow,
}) => (
  <>
    <defs>
      <clipPath id="kbackTorsoClip">
        <path d="M180 222 L134 238 C128 241 126 248 128 258 L142 326 L146 472 C146 478 150 482 157 483 Q210 490 263 483 C270 482 274 478 274 472 L278 326 L292 258 C294 248 292 241 286 238 L240 222 Z" />
      </clipPath>
    </defs>

    {showShadow && <ellipse cx="210" cy="857" rx="94" ry="12" fill="#1E293B" opacity="0.16" />}

    {/* REAR LEGS & HEELS */}
    <g id="back-leg-left">
      <rect x="159" y="806" width="21" height="32" rx="7" fill={C.skinShadow} />
      <path d="M148 468 L207 468 L204 544 L192 664 L184 812 C183 817 179 820 173 820 L161 820 C155 820 151 816 151 811 L147 660 L144 532 Z" fill={C.pantsBase} />
      <path d="M190 468 L207 468 L204 544 L192 664 L184 812 L175 812 L182 664 L190 544 Z" fill={C.pantsShadow} opacity="0.58" />
      <rect x="148" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
      {/* Rear heel view of sneaker */}
      <path d="M149 825 C149 822 153 820 169 820 C185 820 189 822 189 825 L191 846 L147 846 Z" fill={C.shoeUpper} />
      <path d="M153 821 L185 821 L184 838 C176 841 162 841 154 838 Z" fill={C.shoeAccent} />
      <rect x="146" y="845" width="46" height="10" rx="4" fill={C.shoeSole} />
    </g>

    <g id="back-leg-right">
      <rect x="240" y="806" width="21" height="32" rx="7" fill={C.skinShadow} />
      <path d="M213 468 L272 468 L276 532 L273 660 L269 811 C269 816 265 820 259 820 L247 820 C241 820 237 817 236 812 L228 664 L216 544 Z" fill={C.pantsBase} />
      <path d="M256 468 L272 468 L276 532 L273 660 L269 811 L259 811 L262 660 L261 532 Z" fill={C.pantsShadow} opacity="0.68" />
      <rect x="232" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
      <path d="M231 825 C231 822 235 820 251 820 C267 820 271 822 271 825 L273 846 L229 846 Z" fill={C.shoeUpper} />
      <path d="M235 821 L267 821 L266 838 C258 841 244 841 236 838 Z" fill={C.shoeAccent} />
      <rect x="228" y="845" width="46" height="10" rx="4" fill={C.shoeSole} />
    </g>

    {/* Rear pelvis + clean back pockets */}
    <path d="M146 468 L274 468 L271 520 L214 520 L210 502 L206 520 L149 520 Z" fill={C.pantsBase} />
    <path d="M214 468 L274 468 L271 520 L214 520 Z" fill={C.pantsShadow} opacity="0.35" />
    <line x1="210" y1="478" x2="210" y2="508" stroke="#111A29" strokeWidth="2.2" opacity="0.6" />
    <path d="M158 486 L196 486 L196 510 L177 517 L158 510 Z" fill={C.pantsShadow} opacity="0.55" />
    <path d="M224 486 L262 486 L262 510 L243 517 L224 510 Z" fill={C.pantsShadow} opacity="0.68" />
    <path d="M146 478 Q210 495 274 478 L274 491 Q210 504 146 491 Z" fill="#111827" opacity="0.32" />

    {/* UPPER BODY */}
    <g transform={`translate(0, ${breathe})`}>
      {/* Left rear arm */}
      <g transform={`rotate(${rightArmDeg} 140 258)`}>
        <path d="M126 278 C113 308 104 352 100 398 C96 426 98 468 98 512 L114 512 C119 468 128 424 134 398 C140 358 145 312 148 278 Z" fill={C.skinBase} />
        <path d="M132 308 L120 398 L108 512 L114 512 C119 468 128 424 134 398 C140 358 145 312 148 278 Z" fill={C.skinShadow} opacity="0.48" />
        <path d="M98 506 C96 516 96 527 98 536 C99 542 103 545 108 545 C112 545 115 541 116 535 C117 526 116 516 114 506 Z" fill={C.skinBase} />
        <path d="M150 241 C138 237 125 244 116 268 L104 318 C103 323 106 327 112 329 L142 337 C146 338 150 335 151 330 L156 264 Z" fill={C.shirtBase} />
        <path d="M142 262 L135 332 L142 337 C146 338 150 335 151 330 L156 264 Z" fill={C.shirtShadow} opacity="0.72" />
        <path d="M104 316 L145 326 L142 338 C141 340 138 340 135 339 L103 330 C100 329 99 326 100 323 Z" fill={C.shirtShadow} />
      </g>

      {/* Right rear arm */}
      <g transform={`rotate(${leftArmDeg} 280 258)`}>
        <path d="M294 278 C307 308 316 352 320 398 C324 426 322 468 322 512 L306 512 C301 468 292 424 286 398 C280 358 275 312 272 278 Z" fill={C.skinBase} />
        <path d="M294 278 C307 308 316 352 320 398 C324 426 322 468 322 512 L314 512 C313 468 308 424 300 382 C294 344 289 312 285 278 Z" fill={C.skinShadow} opacity="0.48" />
        <path d="M322 506 C324 516 324 527 322 536 C321 542 317 545 312 545 C308 545 305 541 304 535 C303 526 304 516 306 506 Z" fill={C.skinBase} />
        <path d="M270 241 C282 237 295 244 304 268 L316 318 C317 323 314 327 308 329 L278 337 C274 338 270 335 269 330 L264 264 Z" fill={C.shirtBase} />
        <path d="M284 252 C291 257 297 266 303 279 L316 318 C317 323 314 327 308 329 L292 333 L281 260 Z" fill={C.shirtShadow} opacity="0.72" />
        <path d="M316 316 L275 326 L278 338 C279 340 282 340 285 339 L317 330 C320 329 321 326 320 323 Z" fill={C.shirtShadow} />
      </g>

      {/* REAR TORSO (tailored horizontal shoulder yoke, zero buttons, zero V-neck) */}
      <g clipPath="url(#kbackTorsoClip)">
        <rect x="120" y="212" width="180" height="288" fill={C.shirtBase} />
        <path d="M258 222 L298 222 L286 496 L252 496 L254 322 Z" fill={C.shirtShadow} opacity="0.7" />
        <path d="M126 244 L144 244 L154 322 L152 492 L134 492 Z" fill={C.shirtShadow} opacity="0.28" />
        {/* Clean rear shoulder yoke seam */}
        <line x1="136" y1="274" x2="284" y2="274" stroke={C.shirtDetail} strokeWidth="2" opacity="0.55" />
        <path d="M138 238 Q210 250 282 238 L284 274 L136 274 Z" fill={C.shirtHighlight} opacity="0.26" />
        {/* Center back box pleat */}
        <line x1="210" y1="274" x2="210" y2="334" stroke={C.shirtDetail} strokeWidth="1.5" opacity="0.38" />
        {/* Armhole seams */}
        <path d="M136 239 Q145 278 143 324" fill="none" stroke={C.shirtDetail} strokeWidth="2.1" strokeLinecap="round" opacity="0.62" />
        <path d="M284 239 Q275 278 277 324" fill="none" stroke={C.shirtDetail} strokeWidth="2.1" strokeLinecap="round" opacity="0.68" />
        <path d="M144 475 Q210 484 276 475" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.42" />
      </g>

      {/* REAR NECK & FULL BACK COLLAR */}
      <g>
        <path d="M189 178 L231 178 L235 224 L185 224 Z" fill={C.skinShadow} />
        <path d="M178 214 Q210 208 242 214 L245 234 Q210 242 175 234 Z" fill={C.shirtBase} />
        <path d="M175 230 Q210 238 245 230 L245 236 Q210 244 175 236 Z" fill={C.shirtShadow} opacity="0.8" />
        <path d="M178 214 Q210 208 242 214" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.5" />
      </g>

      {/* REAR HEAD (full lush hair down to clean tapered nape + both ears) */}
      <g transform={`rotate(${headTilt} 210 192)`}>
        <ellipse cx="171" cy="145" rx="8.4" ry="13.2" fill={C.skinShadow} />
        <ellipse cx="249" cy="145" rx="8.4" ry="13.2" fill={C.skinShadow} />
        <path
          d="M168 128 C162 96 177 62 210 58 C243 62 258 96 252 128 C250 154 242 178 232 186 Q210 192 188 186 C178 178 170 154 168 128 Z"
          fill={C.hairBase}
        />
        <path d="M176 74 C172 65 180 61 190 65 C187 56 201 52 216 58 C224 52 238 58 243 67 C248 66 253 74 250 84 C240 74 228 69 212 72 C195 74 184 75 176 74 Z" fill={C.hairBase} />
        {/* Clean darker nape contour */}
        <path d="M188 168 Q210 176 232 168 L230 186 Q210 192 190 186 Z" fill={C.hairBack} />
        {/* Subtle textured back-hair highlight arcs */}
        <path d="M186 78 C202 68 220 68 236 78 C222 76 202 76 186 82 Z" fill={C.hairHighlight} opacity="0.6" />
        <path d="M184 122 C200 116 218 116 234 122 C218 121 200 121 184 125 Z" fill={C.hairHighlight} opacity="0.22" />
      </g>
    </g>
  </>
);
