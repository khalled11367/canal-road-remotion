import React from "react";
import { KARTHIK_COLORS as C } from "./palette";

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

/** 3/4 View facing viewer's RIGHT (~35°) — exact same heights & baseline y = 855 as front view */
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
        <path d="M196 468 L214 468 L212 544 L203 664 L194 812 L185 812 L191 664 L197 544 Z" fill={C.pantsShadow} opacity={flat ? 0 : 0.55} />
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
        {/* v15 sneaker + trouser details (35° 3/4) */}
        <path d="M240 842 C231 834 218 831 206 831" fill="none" stroke="#D5D1C7" strokeWidth="1.7" strokeLinecap="round" />
        <line x1="159" y1="849.5" x2="241" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.7" />
        <path d="M162 823 C158 817 163 815 166 821" fill="none" stroke={C.shoeStripe} strokeWidth="2.6" strokeLinecap="round" />
        <line x1="222" y1="849.5" x2="293" y2="849.5" stroke="#64748B" strokeWidth="1.1" opacity="0.65" />
        <path d="M156 510 Q171 520 182 530" fill="none" stroke="#0F1A2B" strokeWidth="1.7" strokeLinecap="round" opacity="0.55" />
        <path d="M155 526 Q168 534 176 542" fill="none" stroke="#0F1A2B" strokeWidth="1.3" strokeLinecap="round" opacity="0.44" />
        <path d="M154 484 L158 658 L161 803" fill="none" stroke="#3B557E" strokeWidth="1.1" strokeDasharray="4 3.5" opacity="0.48" />
        <path d="M164 664 Q179 670 193 663" fill="none" stroke="#0F1A2B" strokeWidth="1.5" strokeLinecap="round" opacity="0.48" />
        <path d="M162 796 Q177 801 192 796" fill="none" stroke="#0F1A2B" strokeWidth="1.5" strokeLinecap="round" opacity="0.52" />
        <path d="M158 806 Q177 812 196 806" fill="none" stroke="#2D4366" strokeWidth="3.0" opacity="0.8" />
        <path d="M222 806 Q240 812 258 806" fill="none" stroke="#2D4366" strokeWidth="2.6" opacity="0.55" />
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
          {!flat && (
            <>
              <path d="M248 222 L292 222 L280 496 L242 496 L246 324 Z" fill={C.shirtShadow} opacity="0.72" />
              <path d="M136 238 L184 222 L192 238 L146 260 Z" fill={C.shirtHighlight} opacity="0.58" />
            </>
          )}
          <path d="M140 239 Q149 278 147 324" fill="none" stroke={C.shirtDetail} strokeWidth="2.1" strokeLinecap="round" opacity="0.62" />
          {/* Foreshortened chest pocket + pen + v15 shirt creases */}
          <rect x="247" y="288" width="4" height="19" rx="1.4" fill="#334155" />
          <path d="M234 304 L257 304 L257 334 L245.5 340 L234 334 Z" fill={C.shirtShadow} opacity="0.36" />
          <path d="M234 304 L257 304 L257 334 L245.5 340 L234 334 Z" fill="none" stroke="#8C5E0C" strokeWidth="1.3" opacity="0.6" />
          <path d="M236 308 L255 308" stroke="#8C5E0C" strokeWidth="0.9" strokeDasharray="2 2" opacity="0.55" />
          <path d="M161 320 Q171 326 177 338" fill="none" stroke={C.shirtDetail} strokeWidth="1.7" strokeLinecap="round" opacity="0.56" />
          <path d="M162 332 Q169 337 174 345" fill="none" stroke={C.shirtDetail} strokeWidth="1.4" strokeLinecap="round" opacity="0.44" />
          <path d="M170 440 Q176 456 174 474" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinecap="round" opacity="0.48" />
          <path d="M254 440 Q250 456 252 474" fill="none" stroke={C.shirtDetail} strokeWidth="1.5" strokeLinecap="round" opacity="0.46" />
          <path d="M151 478 L156 472 L160 482 Z" fill={C.pantsBase} opacity="0.9" />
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
          <path d="M139 308 L127 398 L115 512 L121 512 C126 468 135 424 141 398 C147 358 152 312 155 278 Z" fill={C.skinShadow} opacity={flat ? 0 : 0.46} />
          <path d="M118 398 Q128 403 136 397" fill="none" stroke={C.skinShadow} strokeWidth="2.4" strokeLinecap="round" />
          <g>
            <path d="M105 506 C103 516 103 527 105 536 C106 542 110 545 115 545 C119 545 122 541 123 535 C124 526 123 516 121 506 Z" fill={C.skinBase} />
            <path d="M115 506 L115 545 C119 545 122 541 123 535 C124 526 123 516 121 506 Z" fill={C.skinShadow} opacity="0.42" />
            <path d="M118 512 C123 514 126 520 126 527 C126 531 124 533 121 533 L119 518 Z" fill={C.skinBase} />
          </g>
          <path d="M158 242 C145 237 132 245 123 268 L111 318 C110 323 113 327 119 329 L149 337 C153 338 157 335 158 330 L164 264 Z" fill={C.shirtBase} />
          <path d="M149 262 L142 332 L149 337 C153 338 157 335 158 330 L164 264 Z" fill={C.shirtShadow} opacity={flat ? 0 : 0.7} />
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
          <path d="M186 216 L169 234 L186 261 L217 278 L193 229 Z" fill={flat ? C.shirtBase : C.shirtHighlight} />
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
            {!flat && (
              <>
                <path d="M229 82 C246 90 251 118 247 153 C244 177 232 195 218 200 L254 200 L254 82 Z" fill={C.skinShadow} opacity="0.4" />
                <path d="M168 106 C188 98 208 102 224 97 C238 92 248 99 252 108 L252 78 L168 78 Z" fill={C.skinShadow} opacity="0.52" />
                <ellipse cx="192" cy="162" rx="9" ry="4.2" fill="#B86B46" opacity="0.2" />
              </>
            )}
          </g>

          {/* Near Eye (viewer's left — full) */}
          <g transform={`translate(200 141) scale(1 ${eyeScaleY}) translate(-200 -141)`}>
            <g clipPath="url(#ktqNearEyeClip)">
              <ellipse cx="200" cy="141" rx="10.4" ry={eyeRy} fill={C.sclera} />
              <circle cx="203" cy="141" r={irisR} fill={C.iris} />
              <circle cx="205.4" cy="138.4" r="1.9" fill={C.catchlight} />
            </g>
            <path d="M189 139.5 Q200 130 211 139" fill="none" stroke={C.hairBase} strokeWidth="4.4" strokeLinecap="round" />
          </g>

          {/* Far Eye (viewer's right — foreshortened inside cheek contour) */}
          <g transform={`translate(233 141) scale(1 ${eyeScaleY}) translate(-233 -141)`}>
            <g clipPath="url(#ktqFarEyeClip)">
              <ellipse cx="233" cy="141" rx="8.1" ry={eyeRy * 0.96} fill={C.sclera} />
              <circle cx="235" cy="141" r={irisR * 0.88} fill={C.iris} />
              <circle cx="237" cy="138.6" r="1.6" fill={C.catchlight} />
            </g>
            <path d="M225 139 Q233 130.5 241 139.5" fill="none" stroke={C.hairBase} strokeWidth="4.0" strokeLinecap="round" />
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
          {!flat && (
            <>
              <path d="M189 74 C201 66 216 64 228 69 C218 71 206 73 194 78 Z" fill={C.hairHighlight} opacity="0.88" />
              <path d="M218 80 C227 77 236 79 242 86 C234 84 226 84 218 85 Z" fill={C.hairHighlight} opacity="0.7" />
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
        <path d="M174 468 L192 468 C188 534 192 598 195 654 C193 676 196 720 199 812 L190 812 C188 776 179 730 177 694 C176 676 180 662 180 650 C172 590 168 528 174 468 Z" fill={C.pantsShadow} opacity={flat ? 0 : 0.5} />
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
        {/* v15 side sneaker + trouser details (drawn naturally beneath arm where covered) */}
        <path d="M274 842 C264 834 250 831 236 831" fill="none" stroke="#D5D1C7" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="185" y1="849.5" x2="275" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.72" />
        <path d="M191 823 C187 817 192 815 195 821" fill="none" stroke={C.shoeStripe} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M202 854 L204 851 M218 854 L220 851 M234 854 L236 851 M250 854 L252 851 M264 854 L266 851" stroke="#475569" strokeWidth="1.4" opacity="0.65" />
        <path d="M216 496 Q226 516 236 524" fill="none" stroke="#3B557E" strokeWidth="1.6" strokeLinecap="round" opacity="0.58" />
        <path d="M210 492 L212 652 L210 803" fill="none" stroke="#3B557E" strokeWidth="1.1" strokeDasharray="4 3.5" opacity="0.48" />
        <path d="M181 644 Q195 650 205 643" fill="none" stroke="#0F1A2B" strokeWidth="1.7" strokeLinecap="round" opacity="0.6" />
        <path d="M180 658 Q194 664 203 659" fill="none" stroke="#0F1A2B" strokeWidth="1.4" strokeLinecap="round" opacity="0.48" />
        <path d="M195 796 Q210 801 226 796" fill="none" stroke="#0F1A2B" strokeWidth="1.6" strokeLinecap="round" opacity="0.54" />
        <path d="M189 806 Q210 812 231 806" fill="none" stroke="#2D4366" strokeWidth="3.0" opacity="0.82" />
        <path d="M174 478 Q214 494 254 478 L254 491 Q214 502 174 491 Z" fill="#111827" opacity="0.3" />
      </g>

      {/* UPPER BODY */}
      <g transform={`translate(0, ${breathe})`}>
        {/* TORSO (side profile) */}
        <g clipPath="url(#ksideTorsoClip)">
          <rect x="158" y="214" width="104" height="282" fill={C.shirtBase} />
          {!flat && (
            <>
              <path d="M160 220 L192 220 L194 492 L160 492 Z" fill={C.shirtShadow} opacity="0.62" />
              <path d="M240 226 L262 260 L258 486 L244 486 Z" fill={C.shirtHighlight} opacity="0.45" />
            </>
          )}
          <path d="M174 475 Q214 483 254 475" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.45" />
          {/* v15 side shirt seam + drapes + side-split hem notch (under near arm!) */}
          <path d="M206 328 L206 468" fill="none" stroke="#8C5E0C" strokeWidth="1.1" strokeDasharray="4 3.5" opacity="0.44" />
          <path d="M218 334 Q232 340 241 352" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinecap="round" opacity="0.52" />
          <path d="M180 434 Q188 450 186 468" fill="none" stroke={C.shirtDetail} strokeWidth="1.5" strokeLinecap="round" opacity="0.46" />
          <path d="M236 438 Q232 454 235 469" fill="none" stroke={C.shirtDetail} strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
          <path d="M198 484 L206 469 L214 484 Z" fill={C.pantsBase} opacity="0.92" />
        </g>

        {/* SLANTED PROFILE NECK + COLLAR BAND */}
        <g>
          <path d="M192 182 L228 184 L232 224 L186 226 Z" fill={C.skinBase} />
          <path d="M192 184 C202 198 214 205 230 202 L228 184 Z" fill={C.skinShadow} opacity="0.88" />
          {/* Profile shirt collar wrapping smoothly around neck */}
          <path d="M182 218 L230 220 L238 238 L225 256 L186 232 Z" fill={flat ? C.shirtBase : C.shirtHighlight} />
          <path d="M186 232 L225 256 L221 264 L180 236 Z" fill={C.shirtShadow} opacity="0.62" />
          <path d="M182 218 L230 220 L225 256" fill="none" stroke={C.shirtDetail} strokeWidth="1.8" strokeLinejoin="round" opacity="0.6" />
        </g>

        {/* NEAR ARM (subtle natural relaxed curve at elbow) */}
        <g transform={`rotate(${rightArmDeg} 206 258)`}>
          <path d="M193 278 C189 318 188 360 192 398 C196 432 204 474 208 512 L224 512 C226 474 225 432 221 398 C220 358 221 314 218 278 Z" fill={C.skinBase} />
          <path d="M193 278 L202 278 C199 328 199 368 202 398 C205 434 211 474 214 512 L208 512 C204 474 196 432 192 398 C188 360 189 318 193 278 Z" fill={C.skinShadow} opacity={flat ? 0 : 0.45} />
          <path d="M197 398 Q208 403 218 397" fill="none" stroke={C.skinShadow} strokeWidth="2.2" strokeLinecap="round" />
          {/* Clean short side hand */}
          <path d="M208 506 C206 516 206 527 208 536 C210 542 214 545 219 545 C223 545 226 541 227 535 C228 526 226 516 224 506 Z" fill={C.skinBase} />
          <path d="M220 506 L219 545 C223 545 226 541 227 535 C228 526 226 516 224 506 Z" fill={C.skinShadow} opacity="0.42" />
          <path d="M222 512 C227 514 230 520 230 527 C230 531 227 533 224 533 L222 518 Z" fill={C.skinBase} />
          {/* Profile short sleeve */}
          <path d="M188 246 C183 264 183 292 185 326 L227 326 C228 292 226 264 220 246 Z" fill={C.shirtBase} />
          <path d="M185 264 L198 264 L199 326 L185 326 Z" fill={C.shirtShadow} opacity={flat ? 0 : 0.58} />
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
            <path d="M220 139 Q230 130 238 139" fill="none" stroke={C.hairBase} strokeWidth="4.4" strokeLinecap="round" />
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
          <path d="M186 124 L193 125 L191 140 Q188 142 185 137 Z" fill={C.hairBase} />
          {!flat && <path d="M186 73 C202 65 220 64 233 71 C221 72 205 75 191 81 Z" fill={C.hairHighlight} opacity="0.86" />}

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
  flat,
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
      <rect x="159" y="806" width="21" height="32" rx="7" fill={flat ? C.skinBase : C.skinShadow} />
      <path d="M148 468 L207 468 L204 544 L192 664 L184 812 C183 817 179 820 173 820 L161 820 C155 820 151 816 151 811 L147 660 L144 532 Z" fill={C.pantsBase} />
      <path d="M190 468 L207 468 L204 544 L192 664 L184 812 L175 812 L182 664 L190 544 Z" fill={C.pantsShadow} opacity={flat ? 0 : 0.58} />
      <rect x="148" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
      {/* Rear heel view of sneaker */}
      <path d="M149 825 C149 822 153 820 169 820 C185 820 189 822 189 825 L191 846 L147 846 Z" fill={C.shoeUpper} />
      <path d="M153 821 L185 821 L184 838 C176 841 162 841 154 838 Z" fill={C.shoeAccent} />
      <rect x="146" y="845" width="46" height="10" rx="4" fill={C.shoeSole} />
    </g>

    <g id="back-leg-right">
      <rect x="240" y="806" width="21" height="32" rx="7" fill={flat ? C.skinBase : C.skinShadow} />
      <path d="M213 468 L272 468 L276 532 L273 660 L269 811 C269 816 265 820 259 820 L247 820 C241 820 237 817 236 812 L228 664 L216 544 Z" fill={C.pantsBase} />
      <path d="M256 468 L272 468 L276 532 L273 660 L269 811 L259 811 L262 660 L261 532 Z" fill={C.pantsShadow} opacity={flat ? 0 : 0.68} />
      <rect x="232" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
      <path d="M231 825 C231 822 235 820 251 820 C267 820 271 822 271 825 L273 846 L229 846 Z" fill={C.shoeUpper} />
      <path d="M235 821 L267 821 L266 838 C258 841 244 841 236 838 Z" fill={C.shoeAccent} />
      <rect x="228" y="845" width="46" height="10" rx="4" fill={C.shoeSole} />
      {/* v15 back trouser + sneaker details */}
      <rect x="166.5" y="818" width="5" height="12" rx="2.2" fill={C.shoeStripe} />
      <rect x="248.5" y="818" width="5" height="12" rx="2.2" fill={C.shoeStripe} />
      <line x1="147" y1="849.5" x2="191" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.65" />
      <line x1="229" y1="849.5" x2="273" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.65" />
      <path d="M156 652 Q170 658 184 652" fill="none" stroke="#0F1A2B" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      <path d="M236 652 Q250 658 264 652" fill="none" stroke="#0F1A2B" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      <path d="M154 796 Q168 801 182 796" fill="none" stroke="#0F1A2B" strokeWidth="1.6" strokeLinecap="round" opacity="0.54" />
      <path d="M238 796 Q252 801 266 796" fill="none" stroke="#0F1A2B" strokeWidth="1.6" strokeLinecap="round" opacity="0.54" />
      <path d="M149 806 Q168 812 187 806" fill="none" stroke="#2D4366" strokeWidth="3.0" opacity="0.8" />
      <path d="M233 806 Q252 812 271 806" fill="none" stroke="#2D4366" strokeWidth="3.0" opacity="0.8" />
      <path d="M148 488 L149 660 L150 803" fill="none" stroke="#3B557E" strokeWidth="1.1" strokeDasharray="4 3.5" opacity="0.48" />
      <path d="M272 488 L271 660 L270 803" fill="none" stroke="#3B557E" strokeWidth="1.1" strokeDasharray="4 3.5" opacity="0.48" />
    </g>

    {/* Rear pelvis + clean back pockets */}
    <path d="M146 468 L274 468 L271 520 L214 520 L210 502 L206 520 L149 520 Z" fill={C.pantsBase} />
    <path d="M214 468 L274 468 L271 520 L214 520 Z" fill={C.pantsShadow} opacity={flat ? 0 : 0.35} />
    <line x1="210" y1="478" x2="210" y2="508" stroke="#111A29" strokeWidth="2.2" opacity="0.6" />
    <path d="M158 486 L196 486 L196 510 L177 517 L158 510 Z" fill={C.pantsShadow} opacity={flat ? 0.34 : 0.55} />
    <path d="M224 486 L262 486 L262 510 L243 517 L224 510 Z" fill={C.pantsShadow} opacity={flat ? 0.34 : 0.68} />
    <path d="M160 490 L194 490 M158 486 L158 510 L177 517 L196 510 L196 486" fill="none" stroke="#3B557E" strokeWidth="1.2" opacity="0.65" />
    <circle cx="161" cy="489" r="1.3" fill="#94A3B8" opacity="0.72" />
    <circle cx="193" cy="489" r="1.3" fill="#94A3B8" opacity="0.72" />
    <path d="M226 490 L260 490 M224 486 L224 510 L243 517 L262 510 L262 486" fill="none" stroke="#3B557E" strokeWidth="1.2" opacity="0.65" />
    <circle cx="227" cy="489" r="1.3" fill="#94A3B8" opacity="0.72" />
    <circle cx="259" cy="489" r="1.3" fill="#94A3B8" opacity="0.72" />
    <path d="M146 478 Q210 495 274 478 L274 491 Q210 504 146 491 Z" fill="#111827" opacity={flat ? 0 : 0.32} />

    {/* UPPER BODY */}
    <g transform={`translate(0, ${breathe})`}>
      {/* Left rear arm */}
      <g transform={`rotate(${rightArmDeg} 140 258)`}>
        <path d="M126 278 C113 308 104 352 100 398 C96 426 98 468 98 512 L114 512 C119 468 128 424 134 398 C140 358 145 312 148 278 Z" fill={C.skinBase} />
        <path d="M132 308 L120 398 L108 512 L114 512 C119 468 128 424 134 398 C140 358 145 312 148 278 Z" fill={C.skinShadow} opacity={flat ? 0 : 0.48} />
        <path d="M98 506 C96 516 96 527 98 536 C99 542 103 545 108 545 C112 545 115 541 116 535 C117 526 116 516 114 506 Z" fill={C.skinBase} />
        <path d="M150 241 C138 237 125 244 116 268 L104 318 C103 323 106 327 112 329 L142 337 C146 338 150 335 151 330 L156 264 Z" fill={C.shirtBase} />
        <path d="M142 262 L135 332 L142 337 C146 338 150 335 151 330 L156 264 Z" fill={C.shirtShadow} opacity={flat ? 0 : 0.72} />
        <path d="M104 316 L145 326 L142 338 C141 340 138 340 135 339 L103 330 C100 329 99 326 100 323 Z" fill={C.shirtShadow} />
      </g>

      {/* Right rear arm */}
      <g transform={`rotate(${leftArmDeg} 280 258)`}>
        <path d="M294 278 C307 308 316 352 320 398 C324 426 322 468 322 512 L306 512 C301 468 292 424 286 398 C280 358 275 312 272 278 Z" fill={C.skinBase} />
        <path d="M294 278 C307 308 316 352 320 398 C324 426 322 468 322 512 L314 512 C313 468 308 424 300 382 C294 344 289 312 285 278 Z" fill={C.skinShadow} opacity={flat ? 0 : 0.48} />
        <path d="M322 506 C324 516 324 527 322 536 C321 542 317 545 312 545 C308 545 305 541 304 535 C303 526 304 516 306 506 Z" fill={C.skinBase} />
        <path d="M270 241 C282 237 295 244 304 268 L316 318 C317 323 314 327 308 329 L278 337 C274 338 270 335 269 330 L264 264 Z" fill={C.shirtBase} />
        <path d="M284 252 C291 257 297 266 303 279 L316 318 C317 323 314 327 308 329 L292 333 L281 260 Z" fill={C.shirtShadow} opacity={flat ? 0 : 0.72} />
        <path d="M316 316 L275 326 L278 338 C279 340 282 340 285 339 L317 330 C320 329 321 326 320 323 Z" fill={C.shirtShadow} />
      </g>

      {/* REAR TORSO (tailored horizontal shoulder yoke, zero buttons, zero V-neck) */}
      <g clipPath="url(#kbackTorsoClip)">
        <rect x="120" y="212" width="180" height="288" fill={C.shirtBase} />
        {!flat && (
          <>
            <path d="M258 222 L298 222 L286 496 L252 496 L254 322 Z" fill={C.shirtShadow} opacity="0.7" />
            <path d="M126 244 L144 244 L154 322 L152 492 L134 492 Z" fill={C.shirtShadow} opacity="0.28" />
            <path d="M138 238 Q210 250 282 238 L284 274 L136 274 Z" fill={C.shirtHighlight} opacity="0.26" />
          </>
        )}
        {/* Center back box pleat + v15 double-stitched yoke & drapes */}
        <line x1="138" y1="274" x2="282" y2="274" stroke="#8C5E0C" strokeWidth="1.6" opacity="0.52" />
        <line x1="138" y1="270" x2="282" y2="270" stroke="#8C5E0C" strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.52" />
        <line x1="210" y1="274" x2="210" y2="334" stroke={C.shirtDetail} strokeWidth="1.5" opacity="0.38" />
        <path d="M204 275 L202 320 M216 275 L218 320" fill="none" stroke={C.shirtDetail} strokeWidth="1.35" strokeLinecap="round" opacity="0.44" />
        <path d="M148 318 Q160 326 168 338 M272 318 Q260 326 252 338" fill="none" stroke={C.shirtDetail} strokeWidth="1.5" strokeLinecap="round" opacity="0.48" />
        <path d="M164 436 Q170 452 168 472 M256 436 Q250 452 252 472" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinecap="round" opacity="0.48" />
        {/* Armhole seams */}
        <path d="M136 239 Q145 278 143 324" fill="none" stroke={C.shirtDetail} strokeWidth="2.1" strokeLinecap="round" opacity="0.62" />
        <path d="M284 239 Q275 278 277 324" fill="none" stroke={C.shirtDetail} strokeWidth="2.1" strokeLinecap="round" opacity="0.68" />
        <path d="M144 475 Q210 484 276 475" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.42" />
      </g>

      {/* REAR NECK & FULL BACK COLLAR */}
      <g>
        <path d="M189 178 L231 178 L235 224 L185 224 Z" fill={flat ? C.skinBase : C.skinShadow} />
        <path d="M178 214 Q210 208 242 214 L245 234 Q210 242 175 234 Z" fill={C.shirtBase} />
        <path d="M175 230 Q210 238 245 230 L245 236 Q210 244 175 236 Z" fill={C.shirtShadow} opacity="0.8" />
        <path d="M178 214 Q210 208 242 214" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.5" />
      </g>

      {/* REAR HEAD (full lush hair down to clean tapered nape + both ears) */}
      <g transform={`rotate(${headTilt} 210 192)`}>
        <ellipse cx="171" cy="145" rx="8.4" ry="13.2" fill={flat ? C.skinBase : C.skinShadow} />
        <ellipse cx="249" cy="145" rx="8.4" ry="13.2" fill={flat ? C.skinBase : C.skinShadow} />
        <path
          d="M168 128 C162 96 177 62 210 58 C243 62 258 96 252 128 C250 154 242 178 232 186 Q210 192 188 186 C178 178 170 154 168 128 Z"
          fill={C.hairBase}
        />
        <path d="M176 74 C172 65 180 61 190 65 C187 56 201 52 216 58 C224 52 238 58 243 67 C248 66 253 74 250 84 C240 74 228 69 212 72 C195 74 184 75 176 74 Z" fill={C.hairBase} />
        {!flat && (
          <>
            <path d="M188 168 Q210 176 232 168 L230 186 Q210 192 190 186 Z" fill={C.hairBack} />
            <path d="M186 78 C202 68 220 68 236 78 C222 76 202 76 186 82 Z" fill={C.hairHighlight} opacity="0.6" />
            <path d="M184 122 C200 116 218 116 234 122 C218 121 200 121 184 125 Z" fill={C.hairHighlight} opacity="0.22" />
          </>
        )}
      </g>
    </g>
  </>
);

/** Deep 3/4 / Half-Profile (~60° facing RIGHT) — nose juts past far cheek, far eye barely peeking, far shoulder tucked */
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
  return (
    <>
      <defs>
        <clipPath id="kdqFaceClip">
          <path d="M178 124 C178 97 194 82 216 82 C236 82 246 96 246 122 C246 135 247 146 249 154 C248 166 245 182 234 192 C226 198 214 199 202 191 C186 180 178 154 178 124 Z" />
        </clipPath>
        <clipPath id="kdqTorsoClip">
          <path d="M182 222 L152 238 C146 242 145 250 147 262 L158 326 L162 472 C162 478 166 482 173 483 Q214 491 250 483 C257 482 260 477 260 471 L260 326 L262 256 C262 246 257 236 248 232 L230 222 Z" />
        </clipPath>
        <clipPath id="kdqNearEyeClip">
          <ellipse cx="215" cy="141" rx="9.8" ry={eyeRy} />
        </clipPath>
        <clipPath id="kdqFarEyeClip">
          <ellipse cx="240" cy="141" rx="5.0" ry={eyeRy * 0.94} />
        </clipPath>
      </defs>

      {showShadow && <ellipse cx="212" cy="857" rx="84" ry="12" fill="#1E293B" opacity="0.16" />}

      {/* FAR LEG (viewer's right, tucked behind near leg slightly) */}
      <g id="dq-leg-far">
        <rect x="218" y="806" width="20" height="32" rx="7" fill={C.skinShadow} />
        <path d="M204 468 L254 468 L255 538 L249 662 L244 811 C243 816 240 820 234 820 L222 820 C216 820 213 817 213 812 L209 664 L204 544 Z" fill={C.pantsShadow} />
        <rect x="210" y="804" width="38" height="19" rx="5" fill="#172133" />
        <path d="M214 823 C210 827 209 835 209 845 L209 848 C209 852 212 854 216 854 L286 854 C292 854 295 850 293 844 C290 835 280 830 264 828 L242 821 C234 825 222 825 214 823 Z" fill={C.shoeShade} />
        <path d="M214 823 C210 827 209 835 209 844 L223 844 L224 824 Z" fill="#1B2638" />
        <path d="M254 829 L247 827 L240 845 L248 845 Z" fill="#1B2638" />
        <path d="M243 826 L236 824 L229 845 L237 845 Z" fill="#C99224" />
        <path d="M209 845 L293 845 L293 849 C293 853 290 855 286 855 L215 855 C211 855 208 852 209 847 Z" fill="#273345" />
      </g>

      {/* NEAR LEG (dominant front-side) */}
      <g id="dq-leg-near">
        <rect x="180" y="806" width="21" height="32" rx="7" fill={C.skinBase} />
        <path d="M162 468 L224 468 C227 526 223 590 216 660 L206 812 C205 817 201 820 195 820 L180 820 C174 820 171 816 171 811 L167 660 C162 594 159 528 162 468 Z" fill={C.pantsBase} />
        <path d="M206 468 L224 468 C227 526 223 590 216 660 L206 812 L197 812 L203 660 L208 544 Z" fill={C.pantsShadow} opacity="0.52" />
        <path d="M182 655 Q196 662 208 654" fill="none" stroke={C.pantsShadow} strokeWidth="2.8" strokeLinecap="round" />
        <rect x="169" y="804" width="42" height="19" rx="5" fill={C.pantsCuff} />
        <line x1="173" y1="810" x2="207" y2="810" stroke="#334766" strokeWidth="1.8" opacity="0.55" />
        <path d="M172 823 C168 827 167 835 167 845 L167 848 C167 852 170 854 174 854 L250 854 C256 854 259 850 257 844 C254 835 244 830 226 828 L202 821 C193 825 180 825 172 823 Z" fill={C.shoeUpper} />
        <path d="M172 823 C168 827 167 835 167 844 L182 844 L183 824 Z" fill={C.shoeAccent} />
        <path d="M216 829 L208 827 L201 845 L210 845 Z" fill={C.shoeAccent} />
        <path d="M204 826 L197 824 L190 845 L198 845 Z" fill={C.shoeStripe} />
        <path d="M226 832 L219 834 M220 829 L214 831 M215 826 L208 828" stroke={C.shoeAccent} strokeWidth="2" strokeLinecap="round" />
        <path d="M167 845 L257 845 L257 849 C257 853 254 855 250 855 L173 855 C169 855 166 852 167 847 Z" fill={C.shoeSole} />
        <line x1="169" y1="845" x2="256" y2="845" stroke={C.shoeShade} strokeWidth="1.8" />
        {/* v15 60° deep 3/4 trouser + sneaker details */}
        <path d="M254 842 C245 834 232 831 220 831" fill="none" stroke="#D5D1C7" strokeWidth="1.7" strokeLinecap="round" />
        <line x1="169" y1="849.5" x2="255" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.7" />
        <path d="M172 823 C168 817 173 815 176 821" fill="none" stroke={C.shoeStripe} strokeWidth="2.6" strokeLinecap="round" />
        <line x1="211" y1="849.5" x2="291" y2="849.5" stroke="#64748B" strokeWidth="1.1" opacity="0.6" />
        <path d="M166 510 Q181 520 192 528" fill="none" stroke="#0F1A2B" strokeWidth="1.6" strokeLinecap="round" opacity="0.52" />
        <path d="M166 486 L171 658 L174 803" fill="none" stroke="#3B557E" strokeWidth="1.1" strokeDasharray="4 3.5" opacity="0.5" />
        <path d="M180 664 Q195 670 207 663" fill="none" stroke="#0F1A2B" strokeWidth="1.5" strokeLinecap="round" opacity="0.48" />
        <path d="M174 796 Q190 801 205 796" fill="none" stroke="#0F1A2B" strokeWidth="1.5" strokeLinecap="round" opacity="0.52" />
        <path d="M170 806 Q190 812 210 806" fill="none" stroke="#2D4366" strokeWidth="3.0" opacity="0.8" />
      </g>

      {/* Pelvis bridge + hem shadow */}
      <path d="M162 468 L254 468 L254 514 L214 514 L210 498 L206 514 L162 514 Z" fill={C.pantsBase} />
      <path d="M216 468 L254 468 L254 514 L216 514 Z" fill={C.pantsShadow} opacity="0.5" />
      <path d="M161 478 Q214 495 260 478 L260 491 Q214 504 161 491 Z" fill="#111827" opacity="0.32" />

      {/* UPPER BODY */}
      <g transform={`translate(0, ${breathe})`}>
        {/* FAR ARM (barely peeking right behind far chest edge) */}
        <g transform={`rotate(${leftArmDeg} 254 258)`}>
          <path d="M262 278 C268 308 272 352 274 398 C275 426 272 468 271 512 L259 512 C258 468 256 424 254 398 C252 358 251 312 250 278 Z" fill={C.skinShadow} />
          <path d="M271 506 C272 516 272 527 270 536 C269 542 265 545 261 545 C258 545 256 541 255 535 L257 506 Z" fill={C.skinShadow} />
          <path d="M250 242 C258 240 266 247 270 270 L276 318 C276 323 273 327 268 329 L252 334 Z" fill={C.shirtShadow} />
        </g>

        {/* TORSO (~60° angled right) */}
        <g clipPath="url(#kdqTorsoClip)">
          <rect x="140" y="214" width="132" height="284" fill={C.shirtBase} />
          {!flat && (
            <>
              <path d="M236 222 L272 222 L264 494 L232 494 Z" fill={C.shirtShadow} opacity="0.72" />
              <path d="M148 238 L188 222 L196 238 L158 260 Z" fill={C.shirtHighlight} opacity="0.54" />
            </>
          )}
          <path d="M152 240 Q160 278 158 324" fill="none" stroke={C.shirtDetail} strokeWidth="2.1" opacity="0.55" />
          {/* Foreshortened placket near far right edge */}
          <rect x="234" y="276" width="11" height="214" fill={C.shirtHighlight} opacity="0.25" />
          <line x1="234" y1="276" x2="234" y2="490" stroke={C.shirtDetail} strokeWidth="1.4" opacity="0.48" />
          <line x1="245" y1="276" x2="245" y2="490" stroke={C.shirtDetail} strokeWidth="1.4" opacity="0.52" />
          {[302, 344, 386, 428, 466].map((by) => (
            <circle key={by} cx="239.5" cy={by} r="3.1" fill={C.shirtDetail} />
          ))}
          <path d="M160 475 Q214 484 260 475" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.42" />
          <path d="M165 324 Q173 330 179 341 M178 442 Q183 458 182 474" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinecap="round" opacity="0.48" />
        </g>

        {/* NECK & OPEN COLLAR (~60° right) */}
        <g>
          <path d="M184 218 Q210 208 234 218 L238 234 Q210 224 180 234 Z" fill={C.shirtDetail} />
          <path d="M191 182 L228 184 L234 222 L238 238 L232 278 L190 236 Z" fill={C.skinBase} />
          <path d="M214 186 L228 184 L234 222 L238 238 L232 278 L216 234 Z" fill={C.skinShadow} opacity="0.45" />
          <path d="M192 184 C202 198 214 204 229 200 L228 184 Z" fill={C.skinShadow} opacity="0.9" />
          <path d="M190 226 L232 278 L238 228" fill="none" stroke={C.shirtCollarIn} strokeWidth="2.2" strokeLinejoin="round" opacity="0.55" />
          <path d="M184 216 L172 234 L192 260 L231 278 L200 229 Z" fill={C.shirtHighlight} />
          <path d="M192 260 L231 278 L200 229" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinejoin="round" opacity="0.6" />
          <path d="M232 216 L244 234 L237 262 L232 278 L233 229 Z" fill={C.shirtBase} />
        </g>

        {/* NEAR ARM (dominant center-left over torso, smooth palm-in short hand) */}
        <g transform={`rotate(${rightArmDeg} 174 258)`}>
          <path d="M161 278 C156 312 153 356 154 398 C155 426 160 468 162 512 L178 512 C182 468 187 424 190 398 C192 358 193 314 192 278 Z" fill={C.skinBase} />
          <path d="M174 294 L169 398 L168 512 L178 512 C182 468 187 424 190 398 C192 358 193 314 192 278 Z" fill={C.skinShadow} opacity="0.46" />
          <path d="M160 398 Q170 403 180 397" fill="none" stroke={C.skinShadow} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M162 506 C160 516 160 527 162 536 C164 542 168 545 173 545 C177 545 180 541 181 535 C182 526 180 516 178 506 Z" fill={C.skinBase} />
          <path d="M174 506 L173 545 C177 545 180 541 181 535 C182 526 180 516 178 506 Z" fill={C.skinShadow} opacity="0.42" />
          <path d="M176 512 C181 514 184 520 184 527 C184 531 181 533 178 533 L176 518 Z" fill={C.skinBase} />
          {/* Near sleeve */}
          <path d="M186 244 C172 238 158 246 151 270 L146 320 C145 325 149 329 154 331 L188 336 C193 337 196 333 197 328 L198 264 Z" fill={C.shirtBase} />
          <path d="M182 262 L179 332 L188 336 C193 337 196 333 197 328 L198 264 Z" fill={C.shirtShadow} opacity="0.6" />
          <path d="M146 318 L191 325 L189 337 C188 339 185 339 182 338 L145 330 C142 329 141 326 142 323 Z" fill={C.shirtShadow} />
          <path d="M146 318 L191 325" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.55" />
        </g>

        {/* HEAD (~60° right — nose breaks silhouette slightly, far eye tucked narrowly inside cheek) */}
        <g transform={`rotate(${headTilt} 206 192)`}>
          <path d="M164 130 C160 95 178 65 212 64 C242 64 254 89 249 124 C246 142 242 152 238 156 L176 164 C170 154 166 142 164 130 Z" fill={C.hairBack} />
          {/* Nose tip protruding past far cheek! */}
          <path d="M241 146 C249 154 252 159 248 163 C245 166 239 166 235 163 Z" fill={C.skinBase} />
          <path d="M238 162 L248 162 C244 166 239 167 235 164 Z" fill={C.skinShadow} opacity="0.55" />

          <g clipPath="url(#kdqFaceClip)">
            <rect x="170" y="76" width="84" height="128" fill={C.skinBase} />
            {!flat && (
              <>
                <path d="M234 82 C248 92 251 120 247 154 C244 176 232 194 220 200 L254 200 L254 82 Z" fill={C.skinShadow} opacity="0.34" />
                <path d="M172 106 C192 98 212 102 228 97 C240 92 248 98 251 108 L251 78 L172 78 Z" fill={C.skinShadow} opacity="0.52" />
                <ellipse cx="204" cy="162" rx="9" ry="4.2" fill="#B86B46" opacity="0.19" />
              </>
            )}
          </g>

          {/* Near Eye (full) */}
          <g transform={`translate(215 141) scale(1 ${eyeScaleY}) translate(-215 -141)`}>
            <g clipPath="url(#kdqNearEyeClip)">
              <ellipse cx="215" cy="141" rx="9.8" ry={eyeRy} fill={C.sclera} />
              <circle cx="219" cy="141" r={irisR * 0.96} fill={C.iris} />
              <circle cx="221.2" cy="138.4" r="1.8" fill={C.catchlight} />
            </g>
            <path d="M205 139.5 Q215 130 225 139" fill="none" stroke={C.hairBase} strokeWidth="4.4" strokeLinecap="round" />
          </g>

          {/* Far Eye (narrowly peeking right inside far brow edge) */}
          <g transform={`translate(240 141) scale(1 ${eyeScaleY}) translate(-240 -141)`}>
            <g clipPath="url(#kdqFarEyeClip)">
              <ellipse cx="240" cy="141" rx="5.0" ry={eyeRy * 0.94} fill={C.sclera} />
              <circle cx="242" cy="141" r={irisR * 0.72} fill={C.iris} />
            </g>
            <path d="M235 139 Q240 131 245 140" fill="none" stroke={C.hairBase} strokeWidth="3.8" strokeLinecap="round" />
          </g>

          {blink > 0.72 && (
            <>
              <path d="M206 142 Q215 146.5 224 142" fill="none" stroke={C.hairBase} strokeWidth="2.7" strokeLinecap="round" />
              <path d="M235 142 Q240 145.5 245 142" fill="none" stroke={C.hairBase} strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}

          {/* Brows */}
          <path d={expression === "surprised" ? "M203 114 Q215 107 225 113" : expression === "focused" ? "M203 122 Q215 124 225 128" : "M203 122 Q214 117 225 122"} fill="none" stroke={C.brow} strokeWidth="3.9" strokeLinecap="round" />
          <path d={expression === "surprised" ? "M234 113 Q240 109 246 115" : "M234 122 Q240 119 246 124"} fill="none" stroke={C.brow} strokeWidth="3.3" strokeLinecap="round" />

          {/* Clean mouth shifted toward right */}
          {mouth === "talk" || mouth === "wide" ? (
            <path d="M226 173 Q234 175 241 173 Q240 183 233 184 Q227 183 226 173 Z" fill="#5B2A22" />
          ) : (
            <path d="M224 174 Q234 180 241 173" fill="none" stroke={C.skinLine} strokeWidth="2.4" strokeLinecap="round" />
          )}

          {/* Crown Hair sweeping right */}
          <path d="M166 128 C161 100 169 75 186 64 C206 54 232 58 245 78 C252 89 250 102 243 108 C236 96 223 93 209 100 C196 106 188 120 185 138 C184 150 182 158 178 164 C172 154 168 140 166 128 Z" fill={C.hairBase} />
          <path d="M174 74 C173 61 189 54 212 58 C225 52 240 60 246 72 C232 66 212 68 194 76 Z" fill={C.hairBase} />
          <path d="M182 121 L191 122 L189 138 Q186 140 182 135 Z" fill={C.hairBase} />
          {!flat && <path d="M188 73 C202 65 219 64 232 71 C220 72 204 75 192 81 Z" fill={C.hairHighlight} opacity="0.86" />}

          {/* ONE open-front ear */}
          <ellipse cx="182" cy="146" rx="8.8" ry="13.5" fill={C.skinBase} />
          <path d="M180 140 C177 144 178 151 182 153" fill="none" stroke={C.skinShadow} strokeWidth="2.1" strokeLinecap="round" />
        </g>
      </g>
    </>
  );
};

/** Rear 3/4 View (~135° walking away facing back-right, F = (+0.71, -0.71)) — right side near, spine shifted left */
export const KarthikRearThreeQuarter: React.FC<ViewProps> = ({
  flat,
  headTilt,
  breathe,
  leftArmDeg,
  rightArmDeg,
  showShadow,
}) => (
  <>
    <defs>
      <clipPath id="krqTorsoClip">
        <path d="M180 222 L151 236 C144 240 142 248 144 260 L152 326 L156 472 C156 478 160 482 167 483 Q210 490 255 483 C262 482 266 478 266 472 L268 324 L272 256 C272 246 266 238 256 234 L234 222 Z" />
      </clipPath>
    </defs>

    {showShadow && <ellipse cx="212" cy="857" rx="86" ry="12" fill="#1E293B" opacity="0.16" />}

    {/* FAR LEG (Character's LEFT leg — viewer's LEFT, tucked behind) */}
    <g id="rq-leg-far">
      <rect x="166" y="806" width="20" height="32" rx="7" fill={C.skinShadow} />
      <path d="M157 468 L210 468 L208 544 L199 662 L192 811 C192 816 188 820 182 820 L169 820 C163 820 160 816 159 811 L155 660 L154 534 Z" fill={C.pantsShadow} />
      <path d="M162 652 Q176 658 190 652" fill="none" stroke="#0F1A2B" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
      <path d="M161 796 Q176 801 190 796" fill="none" stroke="#0F1A2B" strokeWidth="1.5" strokeLinecap="round" opacity="0.42" />
      <rect x="157" y="804" width="38" height="19" rx="5" fill="#172133" />
      <path d="M158 806 Q176 812 194 806" fill="none" stroke="#2D4366" strokeWidth="2.6" opacity="0.55" />
      {/* Far sneaker heel pointing away-right */}
      <path d="M158 824 C158 821 162 820 178 820 L199 824 C208 827 213 835 211 846 L156 846 Z" fill={C.shoeShade} />
      <path d="M158 823 L185 823 L183 839 C175 841 164 841 158 838 Z" fill="#1B2638" />
      <rect x="169" y="818" width="5" height="12" rx="2.2" fill="#D9A02E" />
      <rect x="155" y="845" width="58" height="10" rx="4" fill="#273345" />
      <line x1="157" y1="849.5" x2="211" y2="849.5" stroke="#64748B" strokeWidth="1.1" opacity="0.6" />
    </g>

    {/* NEAR LEG (Character's RIGHT leg — viewer's RIGHT, closer to camera) */}
    <g id="rq-leg-near">
      <rect x="228" y="806" width="21" height="32" rx="7" fill={flat ? C.skinBase : C.skinShadow} />
      <path d="M206 468 L266 468 L267 534 L260 660 L253 811 C253 816 249 820 243 820 L230 820 C224 820 221 817 220 812 L214 662 L206 544 Z" fill={C.pantsBase} />
      <path d="M263 486 L259 660 L251 803" fill="none" stroke="#3B557E" strokeWidth="1.1" strokeDasharray="4 3.5" opacity="0.48" />
      <path d="M221 652 Q237 658 252 652" fill="none" stroke="#0F1A2B" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      <path d="M223 796 Q237 801 251 796" fill="none" stroke="#0F1A2B" strokeWidth="1.6" strokeLinecap="round" opacity="0.54" />
      <rect x="218" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
      <path d="M219 806 Q238 812 257 806" fill="none" stroke="#2D4366" strokeWidth="3.0" opacity="0.82" />
      {/* Near sneaker heel pointing away-right (clean gap from far sole) */}
      <path d="M219 824 C219 821 223 820 240 820 L261 824 C271 827 277 835 275 846 L217 846 Z" fill={C.shoeUpper} />
      <path d="M219 823 L247 823 L245 839 C237 841 225 841 219 838 Z" fill={C.shoeAccent} />
      <rect x="231" y="818" width="5" height="12" rx="2.2" fill={C.shoeStripe} />
      <path d="M271 842 C264 834 255 830 246 829" fill="none" stroke="#D5D1C7" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="216" y="845" width="60" height="10" rx="4" fill={C.shoeSole} />
      <line x1="218" y1="849.5" x2="274" y2="849.5" stroke="#94A3B8" strokeWidth="1.2" opacity="0.7" />
    </g>

    {/* Pelvis bridge + shifted LEFT back center seam (x = 194) + wider NEAR right pocket */}
    <path d="M155 468 L266 468 L264 520 L202 520 L198 502 L194 520 L157 520 Z" fill={C.pantsBase} />
    <path d="M155 468 L194 468 L194 520 L157 520 Z" fill={C.pantsShadow} opacity={flat ? 0.32 : 0.5} />
    <line x1="194" y1="478" x2="194" y2="508" stroke="#111A29" strokeWidth="2.2" opacity="0.6" />
    <path d="M158 486 L183 486 L183 509 L170.5 516 L158 509 Z" fill="#172133" opacity={flat ? 0.46 : 0.7} />
    <path d="M160 490 L181 490 M158 486 L158 509 L170.5 516 L183 509 L183 486" fill="none" stroke="#3B557E" strokeWidth="1.15" opacity="0.56" />
    <circle cx="180" cy="489" r="1.2" fill="#94A3B8" opacity="0.6" />
    <path d="M206 486 L247 486 L247 510 L226.5 517 L206 510 Z" fill={C.pantsShadow} opacity={flat ? 0.36 : 0.56} />
    <path d="M208 490 L245 490 M206 486 L206 510 L226.5 517 L247 510 L247 486" fill="none" stroke="#3B557E" strokeWidth="1.2" opacity="0.65" />
    <circle cx="209" cy="489" r="1.3" fill="#94A3B8" opacity="0.72" />
    <circle cx="244" cy="489" r="1.3" fill="#94A3B8" opacity="0.72" />
    <path d="M155 478 Q210 495 266 478 L266 491 Q210 504 155 491 Z" fill="#111827" opacity={flat ? 0 : 0.32} />

    {/* UPPER BODY */}
    <g transform={`translate(0, ${breathe})`}>
      {/* FAR ARM (Character's LEFT arm — viewer's LEFT, tucked cleanly behind torso) */}
      <g transform={`rotate(${leftArmDeg} 152 258)`}>
        <path d="M135 278 C126 308 121 352 119 398 C117 426 120 468 122 512 L135 512 C138 468 143 424 147 398 C150 358 153 312 154 278 Z" fill={C.skinShadow} />
        <path d="M122 506 C120 516 120 527 122 536 C123 542 127 545 131 545 C135 545 137 541 138 535 L135 506 Z" fill={C.skinShadow} />
        <path d="M156 239 C145 237 135 245 129 268 L123 318 C122 323 125 327 131 329 L155 335 Z" fill={C.shirtShadow} />
      </g>

      {/* REAR 3/4 TORSO (~135° away-right, halfway width 128px between 90° and 180°) */}
      <g clipPath="url(#krqTorsoClip)">
        <rect x="132" y="212" width="152" height="288" fill={C.shirtBase} />
        {!flat && (
          <>
            <path d="M142 222 L176 222 L178 496 L142 496 Z" fill={C.shirtShadow} opacity="0.62" />
            <path d="M144 238 Q210 250 268 238 L270 274 L142 274 Z" fill={C.shirtHighlight} opacity="0.22" />
          </>
        )}
        <line x1="142" y1="274" x2="272" y2="274" stroke={C.shirtDetail} strokeWidth="1.9" opacity="0.55" />
        <line x1="142" y1="270" x2="272" y2="270" stroke="#8C5E0C" strokeWidth="1.0" strokeDasharray="3 2.5" opacity="0.52" />
        <line x1="194" y1="274" x2="194" y2="334" stroke={C.shirtDetail} strokeWidth="1.5" opacity="0.4" />
        <path d="M188 275 L186 318 M200 275 L202 318" fill="none" stroke={C.shirtDetail} strokeWidth="1.35" strokeLinecap="round" opacity="0.44" />
        <path d="M164 438 Q168 454 166 472 M238 438 Q234 454 236 472" fill="none" stroke={C.shirtDetail} strokeWidth="1.45" strokeLinecap="round" opacity="0.46" />
        <path d="M154 316 Q164 324 171 334" fill="none" stroke={C.shirtDetail} strokeWidth="1.4" strokeLinecap="round" opacity="0.42" />
        <path d="M154 475 Q210 484 268 475" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.42" />
        <path d="M153 239 Q161 278 159 324" fill="none" stroke={C.shirtDetail} strokeWidth="1.9" opacity="0.55" />
      </g>

      {/* NEAR ARM (Character's RIGHT arm — viewer's RIGHT, overlapping torso smoothly) */}
      <g transform={`rotate(${rightArmDeg} 254 258)`}>
        <path d="M250 278 C250 314 252 358 255 398 C258 424 262 468 265 512 L281 512 C283 468 284 426 282 398 C279 352 273 308 266 278 Z" fill={C.skinBase} />
        <path d="M258 398 Q268 402 276 397" fill="none" stroke={C.skinShadow} strokeWidth="1.7" strokeLinecap="round" opacity="0.42" />
        <path d="M265 506 C263 516 263 527 265 536 C267 542 271 545 276 545 C280 545 283 541 284 535 C285 526 283 516 281 506 Z" fill={C.skinBase} />
        <path d="M244 238 C257 236 270 245 277 270 L285 320 C286 325 282 329 276 331 L248 336 C243 337 240 333 239 328 L238 260 Z" fill={C.shirtBase} />
        <path d="M285 318 L244 325 L246 337 C247 339 250 339 253 338 L286 330 C289 329 290 326 289 323 Z" fill={C.shirtShadow} />
        <path d="M285 318 L244 325" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.55" />
      </g>

      {/* REAR 3/4 NECK & COLLAR (aligned with back center x = 194, wrapping forward right) */}
      <g>
        <path d="M186 178 L228 178 L233 224 L184 224 Z" fill={flat ? C.skinBase : C.skinShadow} />
        <path d="M174 212 Q202 206 239 216 L241 234 Q202 242 173 233 Z" fill={C.shirtBase} />
        <path d="M173 228 Q202 238 241 230 L241 236 Q202 244 173 234 Z" fill={C.shirtShadow} opacity="0.82" />
        <path d="M174 212 Q202 206 239 216" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.55" />
      </g>

      {/* REAR 3/4 HEAD (135° away-right: back skull left-center, smooth cheek/jaw right, NEAR right ear) */}
      <g transform={`rotate(${headTilt} 206 192)`}>
        <ellipse cx="169" cy="147" rx="4.8" ry="10.4" fill={C.skinShadow} />
        <path d="M222 96 C236 104 244 120 244 138 C244 156 239 178 223 193 L206 176 Z" fill={C.skinBase} />
        <path d="M168 128 C162 94 178 62 210 58 C236 60 249 82 246 112 C243 122 237 127 230 130 C223 133 221 144 220 156 C219 169 214 179 205 185 Q188 190 176 180 C170 168 168 148 168 128 Z" fill={C.hairBase} />
        <path d="M176 74 C172 64 182 60 192 64 C190 55 205 52 220 58 C229 53 242 60 246 70 C252 69 255 76 251 84 C240 74 228 69 212 72 C195 74 184 75 176 74 Z" fill={C.hairBase} />
        <path d="M221 127 L229 127 L227 143 Q224 146 221 140 Z" fill={C.hairBase} />
        {!flat && (
          <>
            <path d="M178 168 Q196 176 216 168 L214 184 Q194 190 178 180 Z" fill={C.hairBack} />
            <path d="M182 78 C198 68 216 68 232 78 C218 76 198 76 182 82 Z" fill={C.hairHighlight} opacity="0.62" />
          </>
        )}
        <ellipse cx="222" cy="147" rx="8.5" ry="13.0" fill={C.skinBase} />
        <path d="M224 140 C227 144 227 152 222 154" fill="none" stroke={C.skinShadow} strokeWidth="2.1" strokeLinecap="round" />
      </g>
    </g>
  </>
);
