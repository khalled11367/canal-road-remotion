import React from "react";
import { KARTHIK_COLORS as C } from "./palette";

export type KarthikExpression = "neutral" | "happy" | "focused" | "surprised";
export type KarthikMouth = "smile" | "closed" | "talk" | "wide";

export interface KarthikProps {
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
 * Pure-code lineless flat-vector Karthik — REAL ~6.5-heads-tall adult young man.
 * ViewBox: 0 0 420 900. Floor baseline: y = 855. Center axis: x = 210.
 *
 * Verified Anatomy Landmarks (1H ≈ 120px skull):
 * - Hair top:   y = 66   | Chin:    y = 198  (Head ≈ 120px skull / 132px w/ hair)
 * - Neck:       y = 190..236 (width 42px ≈ 46% of face width)
 * - Shoulders:  y = 240  (span x = 114..306 = 192px ≈ 2.1x head width)
 * - Elbow:      y = 398  (aligns with natural waist)
 * - Shirt hem:  y = 480  (torso ≈ 2.0H)
 * - Wrist:      y = 516  | Fingertips: y = 568 (mid-thigh)
 * - Legs:       y = 470..836 (366px ≈ 3.05H, Knee at y = 658)
 * - Sneakers:   y = 824..855 (floor baseline y = 855)
 *
 * Strictly NO bag, NO strap, NO harsh black outer borders.
 */
export const Karthik: React.FC<KarthikProps> = ({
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
  const eyeRy = expression === "surprised" ? 10.6 : expression === "happy" ? 8.2 : 7.8;
  const irisR = expression === "surprised" ? 5.2 : 6.2;
  const eyeScaleY = Math.max(0.06, 1 - blink);

  const browConfig = {
    neutral: { l: "M181 124 Q192 119 203 122", r: "M217 122 Q228 119 239 124" },
    happy: { l: "M181 120 Q192 114 203 118", r: "M217 118 Q228 114 239 120" },
    focused: { l: "M182 123 Q192 124 203 128", r: "M217 128 Q228 124 238 123" },
    surprised: { l: "M180 115 Q192 108 203 113", r: "M217 113 Q228 108 240 115" },
  }[expression];

  const renderMouth = () => {
    switch (mouth) {
      case "closed":
        return (
          <path
            d="M199 175 Q210 178 221 175"
            fill="none"
            stroke={C.skinLine}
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
          <path
            d="M198 174 Q210 181 222 173"
            fill="none"
            stroke={C.skinLine}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        );
    }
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
        <clipPath id="karthikFaceClip">
          <path d="M172 126 C171 100 187 82 210 82 C233 82 249 100 248 126 C248 153 242 173 230 187 C222 196 216 199 210 199 C204 199 198 196 190 187 C178 173 172 153 172 126 Z" />
        </clipPath>
        <clipPath id="karthikTorsoClip">
          {/* Tailored button-up shirt: crisp angled shoulders -> clean athletic side taper -> straight tailored hem */}
          <path d="M180 222 L134 238 C128 241 126 248 128 258 L142 326 L146 472 C146 478 150 482 157 483 Q210 490 263 483 C270 482 274 478 274 472 L278 326 L292 258 C294 248 292 241 286 238 L240 222 Z" />
        </clipPath>
        <clipPath id="karthikEyeLClip">
          <ellipse cx="192" cy="141" rx="10.8" ry={eyeRy} />
        </clipPath>
        <clipPath id="karthikEyeRClip">
          <ellipse cx="228" cy="141" rx="10.8" ry={eyeRy} />
        </clipPath>
      </defs>

      {/* Ground Contact Shadow */}
      {showShadow && (
        <ellipse cx="210" cy="857" rx="94" ry="12" fill="#1E293B" opacity="0.16" />
      )}

      {/* === LONG NATURAL ADULT LEGS & SNEAKERS (~3.05H) === */}
      {/* Viewer's LEFT Leg (Karthik's Right) */}
      <g id="leg-right">
        {/* Ankle skin */}
        <rect x="159" y="806" width="21" height="32" rx="7" fill={C.skinShadow} />
        {/* Tapered slim-athletic trouser leg (hip y=468 -> knee y=658 -> cuff y=818) */}
        <path
          d="M148 468 L207 468 L204 544 L192 664 L184 812 C183 817 179 820 173 820 L161 820 C155 820 151 816 151 811 L147 660 L144 532 Z"
          fill={C.pantsBase}
        />
        {/* Inner thigh/calf shadow plane */}
        <path
          d="M190 468 L207 468 L204 544 L192 664 L184 812 L175 812 L182 664 L190 544 Z"
          fill={C.pantsShadow}
          opacity="0.58"
        />
        {/* Subtle knee fold */}
        <path
          d="M156 656 Q169 663 183 655"
          fill="none"
          stroke={C.pantsShadow}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Rolled cuff */}
        <rect x="148" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
        <line x1="152" y1="810" x2="184" y2="810" stroke="#334766" strokeWidth="1.8" opacity="0.55" />

        {/* Sneaker (facing outward left) */}
        <g>
          <path
            d="M182 823 C187 826 189 834 189 845 L189 848 C189 852 186 854 182 854 L118 854 C112 854 109 850 110 844 C112 836 121 831 138 828 L156 821 C163 825 175 825 182 823 Z"
            fill={C.shoeUpper}
          />
          <path d="M182 823 C187 826 189 834 189 844 L176 844 L175 824 Z" fill={C.shoeAccent} />
          <path d="M146 829 L154 827 L161 845 L152 845 Z" fill={C.shoeAccent} />
          <path d="M158 826 L165 824 L172 845 L164 845 Z" fill={C.shoeStripe} />
          <path d="M136 832 L143 834 M142 829 L148 831 M147 826 L154 828" stroke={C.shoeAccent} strokeWidth="2" strokeLinecap="round" />
          <path d="M110 845 L189 845 L189 849 C189 853 185 855 181 855 L117 855 C112 855 109 852 110 847 Z" fill={C.shoeSole} />
          <line x1="112" y1="845" x2="188" y2="845" stroke={C.shoeShade} strokeWidth="1.8" />
        </g>
      </g>

      {/* Viewer's RIGHT Leg (Karthik's Left) */}
      <g id="leg-left">
        {/* Ankle skin */}
        <rect x="240" y="806" width="21" height="32" rx="7" fill={C.skinBase} />
        {/* Tapered slim-athletic trouser leg */}
        <path
          d="M213 468 L272 468 L276 532 L273 660 L269 811 C269 816 265 820 259 820 L247 820 C241 820 237 817 236 812 L228 664 L216 544 Z"
          fill={C.pantsBase}
        />
        {/* Outer shadow plane */}
        <path
          d="M256 468 L272 468 L276 532 L273 660 L269 811 L259 811 L262 660 L261 532 Z"
          fill={C.pantsShadow}
          opacity="0.68"
        />
        {/* Subtle knee fold */}
        <path
          d="M237 655 Q251 663 264 656"
          fill="none"
          stroke={C.pantsShadow}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Rolled cuff */}
        <rect x="232" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
        <line x1="236" y1="810" x2="268" y2="810" stroke="#334766" strokeWidth="1.8" opacity="0.55" />

        {/* Sneaker (facing outward right) */}
        <g>
          <path
            d="M238 823 C233 826 231 834 231 845 L231 848 C231 852 234 854 238 854 L302 854 C308 854 311 850 310 844 C308 836 299 831 282 828 L264 821 C257 825 245 825 238 823 Z"
            fill={C.shoeUpper}
          />
          <path d="M238 823 C233 826 231 834 231 844 L244 844 L245 824 Z" fill={C.shoeAccent} />
          <path d="M274 829 L266 827 L259 845 L268 845 Z" fill={C.shoeAccent} />
          <path d="M262 826 L255 824 L248 845 L256 845 Z" fill={C.shoeStripe} />
          <path d="M284 832 L277 834 M278 829 L272 831 M273 826 L266 828" stroke={C.shoeAccent} strokeWidth="2" strokeLinecap="round" />
          <path d="M231 845 L310 845 L310 849 C310 853 307 855 303 855 L239 855 C234 855 231 852 231 847 Z" fill={C.shoeSole} />
          <line x1="232" y1="845" x2="308" y2="845" stroke={C.shoeShade} strokeWidth="1.8" />
        </g>
      </g>

      {/* Pelvis bridge & crisp waist shadow under tailored shirt hem */}
      <path d="M146 468 L274 468 L271 516 L216 516 L210 500 L204 516 L149 516 Z" fill={C.pantsBase} />
      <path d="M214 468 L274 468 L271 516 L216 516 Z" fill={C.pantsShadow} opacity="0.32" />
      <path d="M146 478 Q210 495 274 478 L274 491 Q210 504 146 491 Z" fill="#111827" opacity="0.32" />

      {/* === UPPER BODY GROUP (breathing) === */}
      <g transform={`translate(0, ${breathe})`}>
        {/* --- RIGHT ARM (viewer's left) — Shoulder y=254, Elbow y=398, Wrist y=516, Fingertips y=566 --- */}
        <g transform={`rotate(${rightArmDeg} 140 258)`}>
          {/* Seamless continuous slender-athletic arm (extends down seamlessly into palm, zero wrist cut) */}
          <path
            d="M126 278 C114 308 106 356 102 400 C98 442 95 486 94 522 L116 522 C122 480 128 438 134 398 C140 358 145 312 148 278 Z"
            fill={C.skinBase}
          />
          <path
            d="M132 308 L120 398 L108 522 L116 522 C122 480 128 438 134 398 C140 358 145 312 148 278 Z"
            fill={C.skinShadow}
            opacity="0.48"
          />
          {/* Subtle elbow crease */}
          <path
            d="M111 398 Q120 403 128 397"
            fill="none"
            stroke={C.skinShadow}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Natural hanging hand — palm facing INWARD toward right thigh (seamless wrist, thumb forward) */}
          <g id="hand-right">
            {/* Back of hand & gently inward-curling fingers */}
            <path
              d="M94 510 C91 522 90 534 92 544 C94 553 98 562 104 567 C108 570 113 567 114 562 C116 553 116 544 117 535 L116 510 Z"
              fill={C.skinBase}
            />
            {/* Continuous forearm-to-hand inner shadow (zero horizontal step at wrist) */}
            <path
              d="M108 510 L108 532 C108 544 108 556 105 566 C109 569 113 566 114 562 C116 553 116 543 117 534 L116 510 Z"
              fill={C.skinShadow}
              opacity="0.48"
            />
            {/* Deeper palm curl shadow strictly below thumb */}
            <path
              d="M109 536 C110 546 109 556 107 565 C110 567 113 565 114 561 C116 553 116 544 117 535 Z"
              fill={C.skinShadow}
              opacity="0.45"
            />
            {/* Subtle stepped crease separating index finger from middle/ring behind it */}
            <path
              d="M101 545 C103 552 104 560 107 565"
              fill="none"
              stroke={C.skinLine}
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.52"
            />
            {/* Front-inner thumb hanging naturally down/forward (smooth subtle base) */}
            <path
              d="M107 517 C114 519 118 525 118 534 C118 540 115 544 111 545 C108 545 106 542 106 537 C106 530 104 524 102 520 Z"
              fill={C.skinBase}
            />
            <path
              d="M106 538 C106 542 108 545 111 545 C115 544 118 540 118 534 L116 534 C116 539 114 542 111 542 C109 542 108 540 108 538 Z"
              fill={C.skinLine}
              opacity="0.38"
            />
            <path
              d="M103 521 C106 525 107 531 107 538"
              fill="none"
              stroke={C.skinShadow}
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.6"
            />
          </g>
          {/* Crisp structured short sleeve tucked behind armhole seam */}
          <path
            d="M150 241 C138 237 125 244 116 268 L104 318 C103 323 106 327 112 329 L142 337 C146 338 150 335 151 330 L156 264 Z"
            fill={C.shirtBase}
          />
          <path
            d="M142 262 L135 332 L142 337 C146 338 150 335 151 330 L156 264 Z"
            fill={C.shirtShadow}
            opacity="0.72"
          />
          {/* Clean folded sleeve cuff */}
          <path
            d="M104 316 L145 326 L142 338 C141 340 138 340 135 339 L103 330 C100 329 99 326 100 323 Z"
            fill={C.shirtShadow}
          />
          <path d="M104 316 L145 326" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.55" />
        </g>

        {/* --- LEFT ARM (viewer's right) --- */}
        <g transform={`rotate(${leftArmDeg} 280 258)`}>
          {/* Seamless continuous slender-athletic arm (extends smoothly into palm, zero wrist cut) */}
          <path
            d="M294 278 C306 308 314 356 318 400 C322 442 325 486 326 522 L304 522 C298 480 292 438 286 398 C280 358 275 312 272 278 Z"
            fill={C.skinBase}
          />
          <path
            d="M294 278 C306 308 314 356 318 400 C322 442 325 486 326 522 L317 522 C314 472 308 424 300 382 C294 344 289 312 285 278 Z"
            fill={C.skinShadow}
            opacity="0.48"
          />
          <path
            d="M292 397 Q300 403 309 398"
            fill="none"
            stroke={C.skinShadow}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Natural hanging hand — palm facing INWARD toward left thigh (seamless wrist, thumb forward) */}
          <g id="hand-left">
            {/* Back of hand & gently inward-curling fingers */}
            <path
              d="M326 510 C329 522 330 534 328 544 C326 553 322 562 316 567 C312 570 307 567 306 562 C304 553 304 544 303 535 L304 510 Z"
              fill={C.skinBase}
            />
            {/* Continuous forearm-to-hand outer dorsal shadow (zero horizontal step at wrist) */}
            <path
              d="M317 510 L317 532 C317 545 315 556 312 566 C316 567 320 562 324 554 C328 544 330 530 326 510 Z"
              fill={C.skinShadow}
              opacity="0.48"
            />
            {/* Deeper palm curl shadow strictly below thumb */}
            <path
              d="M311 536 C310 546 311 556 313 565 C310 567 307 565 306 561 C304 553 304 544 303 535 Z"
              fill={C.skinShadow}
              opacity="0.45"
            />
            {/* Subtle stepped crease separating index finger from middle/ring behind it */}
            <path
              d="M319 545 C317 552 316 560 313 565"
              fill="none"
              stroke={C.skinLine}
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.52"
            />
            {/* Front-inner thumb hanging naturally down/forward */}
            <path
              d="M313 517 C306 519 302 525 302 534 C302 540 305 544 309 545 C312 545 314 542 314 537 C314 530 316 524 318 520 Z"
              fill={C.skinBase}
            />
            <path
              d="M314 538 C314 542 312 545 309 545 C305 544 302 540 302 534 L304 534 C304 539 306 542 309 542 C311 542 312 540 312 538 Z"
              fill={C.skinLine}
              opacity="0.38"
            />
            <path
              d="M317 521 C314 525 313 531 313 538"
              fill="none"
              stroke={C.skinShadow}
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.6"
            />
          </g>
          {/* Crisp structured short sleeve tucked behind armhole seam */}
          <path
            d="M270 241 C282 237 295 244 304 268 L316 318 C317 323 314 327 308 329 L278 337 C274 338 270 335 269 330 L264 264 Z"
            fill={C.shirtBase}
          />
          <path
            d="M284 252 C291 257 297 266 303 279 L316 318 C317 323 314 327 308 329 L292 333 L281 260 Z"
            fill={C.shirtShadow}
            opacity="0.72"
          />
          <path
            d="M316 316 L275 326 L278 338 C279 340 282 340 285 339 L317 330 C320 329 321 326 320 323 Z"
            fill={C.shirtShadow}
          />
          <path d="M316 316 L275 326" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.55" />
        </g>

        {/* --- TORSO (TAILORED STRUCTURED BUTTON-UP SHIRT — NO BAG, NO STRAP) --- */}
        <g clipPath="url(#karthikTorsoClip)">
          <rect x="120" y="212" width="180" height="288" fill={C.shirtBase} />
          {/* Tailored right-side cel shadow plane (gives crisp chest plane vs side ribcage) */}
          <path
            d="M258 222 L298 222 L286 496 L252 496 L254 322 Z"
            fill={C.shirtShadow}
            opacity="0.72"
          />
          {/* Subtle left ribcage side shadow so torso reads boxy/tailored instead of round */}
          <path
            d="M126 244 L144 244 L154 322 L152 492 L134 492 Z"
            fill={C.shirtShadow}
            opacity="0.28"
          />
          {/* Crisp top-left shoulder highlight plane */}
          <path
            d="M132 238 L184 222 L192 238 L142 260 Z"
            fill={C.shirtHighlight}
            opacity="0.6"
          />
          {/* Subtle tailored armhole seam lines separating sleeves cleanly from chest */}
          <path
            d="M136 239 Q145 278 143 324"
            fill="none"
            stroke={C.shirtDetail}
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity="0.62"
          />
          <path
            d="M284 239 Q275 278 277 324"
            fill="none"
            stroke={C.shirtDetail}
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity="0.68"
          />
          {/* Subtle clean chest pocket (viewer's right — gives instant shirt structure!) */}
          <path
            d="M230 304 L261 304 L261 334 L245.5 341 L230 334 Z"
            fill={C.shirtShadow}
            opacity="0.34"
          />
          <path
            d="M230 304 L261 304"
            stroke={C.shirtDetail}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M230 304 L230 334 L245.5 341 L261 334 L261 304"
            fill="none"
            stroke={C.shirtDetail}
            strokeWidth="1.3"
            opacity="0.45"
          />
          {/* Crisp hem edge highlight/seam */}
          <path
            d="M144 475 Q210 484 276 475"
            fill="none"
            stroke={C.shirtDetail}
            strokeWidth="1.6"
            opacity="0.42"
          />
          {/* Sharp tailored vertical button placket */}
          <rect x="202" y="276" width="16" height="214" fill={C.shirtHighlight} opacity="0.28" />
          <line x1="202" y1="276" x2="202" y2="490" stroke={C.shirtDetail} strokeWidth="1.4" opacity="0.42" />
          <line x1="218" y1="276" x2="218" y2="490" stroke={C.shirtDetail} strokeWidth="1.4" opacity="0.52" />
          {/* 5 crisp buttons */}
          {[302, 344, 386, 428, 466].map((by) => (
            <g key={by}>
              <circle cx="210" cy={by} r="3.6" fill={C.shirtDetail} />
              <circle cx="209.2" cy={by - 0.8} r="1.2" fill={C.shirtHighlight} opacity="0.75" />
            </g>
          ))}
        </g>

        {/* --- REAL SEPARATE NECK & OPEN 3D COLLAR (bare skin V clearly inside shirt opening!) --- */}
        <g id="neck-and-collar">
          {/* Dark inner back-of-collar neckband peeking behind the bare neck */}
          <path
            d="M180 218 Q210 207 240 218 L244 234 Q210 223 176 234 Z"
            fill={C.shirtDetail}
          />
          {/* Continuous bare skin neck column + upper collarbone V clearly separated from shirt */}
          <path
            d="M191 184 L229 184 L232 222 L236 236 L210 282 L184 236 L188 222 Z"
            fill={C.skinBase}
          />
          {/* Crisp darker skin shadow on right side of neck & deep under-chin cast shadow */}
          <path
            d="M217 188 L229 184 L232 222 L236 236 L210 282 L214 234 Z"
            fill={C.skinShadow}
            opacity="0.45"
          />
          <ellipse cx="210" cy="197" rx="20" ry="12" fill={C.skinShadow} opacity="0.9" />
          {/* Subtle collarbone hint right inside the open V-neck */}
          <path
            d="M194 248 Q202 254 207 253 M226 248 Q218 254 213 253"
            fill="none"
            stroke={C.skinShadow}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* Dark recessed inner collar border framing the bare V-neck skin clearly */}
          <path
            d="M184 226 L210 282 L236 226"
            fill="none"
            stroke={C.shirtCollarIn}
            strokeWidth="2.4"
            strokeLinejoin="round"
            opacity="0.58"
          />

          {/* Cast shadows directly underneath folded collar lapels so collar floats cleanly in front of shirt */}
          <path d="M184 218 L167 240 L185 268 L209 282 L192 238 Z" fill="#8C5D0E" opacity="0.55" />
          <path d="M236 218 L253 240 L235 268 L211 282 L228 238 Z" fill="#8C5D0E" opacity="0.6" />

          {/* Left pointed collar lapel */}
          <path d="M186 216 L168 234 L184 261 L209 278 L190 229 Z" fill={C.shirtHighlight} />
          <path d="M184 261 L209 278 L191 229" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinejoin="round" opacity="0.6" />

          {/* Right pointed collar lapel */}
          <path d="M234 216 L252 234 L236 261 L211 278 L230 229 Z" fill={C.shirtBase} />
          <path d="M234 216 L252 234 L236 261 L224 238 Z" fill={C.shirtShadow} opacity="0.35" />
          <path d="M236 261 L211 278 L230 229" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinejoin="round" opacity="0.65" />

          {/* Crisp collar fold top edge separating neck skin from yellow lapel */}
          <path d="M186 216 L190 229 M234 216 L230 229" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
        </g>

        {/* --- HEAD, HAIR & EXPRESSIONS (~1H sleek young-man scale) --- */}
        <g transform={`rotate(${headTilt} 210 192)`}>
          {/* Back hair mass behind ears */}
          <path
            d="M165 126 C160 96 177 68 210 66 C244 65 260 93 255 126 C252 141 247 151 244 154 L176 154 C173 151 168 141 165 126 Z"
            fill={C.hairBack}
          />

          {/* Ears (open-front style blending cleanly into jaw/cheek) */}
          <g>
            <ellipse cx="171" cy="145" rx="8.2" ry="13.2" fill={C.skinBase} />
            <path d="M169 139 C166 143 167 149 171 151" fill="none" stroke={C.skinShadow} strokeWidth="2.1" strokeLinecap="round" />
            <ellipse cx="249" cy="145" rx="8.2" ry="13.2" fill={C.skinShadow} />
            <path d="M251 139 C254 143 253 149 249 151" fill="none" stroke={C.skinLine} strokeWidth="1.9" strokeLinecap="round" opacity="0.55" />
          </g>

          {/* Clean soft-angular adult face silhouette */}
          <g clipPath="url(#karthikFaceClip)">
            <rect x="166" y="76" width="88" height="128" fill={C.skinBase} />
            {/* Right-side gentle 2-tone cel shadow plane */}
            <path
              d="M229 82 C246 90 252 118 247 153 C243 177 229 195 214 200 L254 200 L254 82 Z"
              fill={C.skinShadow}
              opacity="0.48"
            />
            {/* Forehead hair cast shadow */}
            <path
              d="M168 106 C185 98 204 102 218 97 C234 92 246 99 252 108 L252 78 L168 78 Z"
              fill={C.skinShadow}
              opacity="0.52"
            />
            <ellipse cx="185" cy="162" rx="9.5" ry="4.4" fill="#B86B46" opacity="0.2" />
            <ellipse cx="235" cy="162" rx="9.5" ry="4.4" fill="#B86B46" opacity="0.17" />
          </g>

          {/* Expressive Warm Eyes */}
          <g id="eyes">
            {/* Left Eye */}
            <g transform={`translate(192 141) scale(1 ${eyeScaleY}) translate(-192 -141)`}>
              <g clipPath="url(#karthikEyeLClip)">
                <ellipse cx="192" cy="141" rx="10.8" ry={eyeRy} fill={C.sclera} />
                <circle cx="193.5" cy="141" r={irisR} fill={C.iris} />
                <circle cx="196" cy="138.4" r="2" fill={C.catchlight} />
                <circle cx="191" cy="144" r="0.9" fill={C.catchlight} opacity="0.65" />
              </g>
              <path
                d={`M181 ${expression === "surprised" ? 138 : 139.5} Q192 ${expression === "surprised" ? 128 : 130.5} 203 ${expression === "surprised" ? 138 : 139}`}
                fill="none"
                stroke={C.hairBase}
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>

            {/* Right Eye */}
            <g transform={`translate(228 141) scale(1 ${eyeScaleY}) translate(-228 -141)`}>
              <g clipPath="url(#karthikEyeRClip)">
                <ellipse cx="228" cy="141" rx="10.8" ry={eyeRy} fill={C.sclera} />
                <circle cx="226.5" cy="141" r={irisR} fill={C.iris} />
                <circle cx="229" cy="138.4" r="2" fill={C.catchlight} />
                <circle cx="224" cy="144" r="0.9" fill={C.catchlight} opacity="0.65" />
              </g>
              <path
                d={`M217 ${expression === "surprised" ? 138 : 139} Q228 ${expression === "surprised" ? 128 : 130.5} 239 ${expression === "surprised" ? 138 : 139.5}`}
                fill="none"
                stroke={C.hairBase}
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>

            {/* Clean blink line */}
            {blink > 0.72 && (
              <>
                <path d="M182 142 Q192 147 202 142" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
                <path d="M218 142 Q228 147 238 142" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
              </>
            )}
          </g>

          {/* Rounded Eyebrows */}
          <path d={browConfig.l} fill="none" stroke={C.brow} strokeWidth="4" strokeLinecap="round" />
          <path d={browConfig.r} fill="none" stroke={C.brow} strokeWidth="4" strokeLinecap="round" />

          {/* Clean Geometric Nose Shadow */}
          <path
            d="M210 146 L213 161 Q211 165 204 163"
            fill="none"
            stroke={C.skinShadow}
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M213 156 L216 163 Q212 167 206 165" fill={C.skinShadow} opacity="0.3" />

          {/* Mouth */}
          {renderMouth()}

          {/* Subtle chin dimple shadow */}
          <path
            d="M205 189 Q210 191.5 215 189"
            fill="none"
            stroke={C.skinShadow}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.6"
          />

          {/* Front Swept Hair Crown & Organic Layered Tufts */}
          <path
            d="M170 126 C165 104 168 83 177 72 C186 61 202 56 218 58 C234 59 247 67 254 80 C260 94 258 112 250 127 C246 122 244 114 241 107 C235 94 225 89 211 93 C202 95 195 102 186 103 C179 105 174 115 173 126 Z"
            fill={C.hairBase}
          />
          {/* Stylized volume tufts */}
          <path
            d="M176 74 C172 65 180 61 190 65 C187 56 201 52 216 58 C224 52 238 58 243 67 C252 65 259 74 255 85 C244 74 230 69 212 72 C195 74 184 75 176 74 Z"
            fill={C.hairBase}
          />
          <path d="M189 100 C201 94 213 88 222 87 C214 97 206 102 197 105 Z" fill={C.hairBase} />
          {/* Tapered sideburns */}
          <path d="M171 118 L177 119 L175 135 Q173 137 171 131 Z" fill={C.hairBase} />
          <path d="M243 119 L249 118 L249 131 Q247 137 245 135 Z" fill={C.hairBase} />
          {/* Warm-slate highlight ribbons */}
          <path d="M189 74 C201 66 216 64 228 69 C218 71 206 73 194 78 Z" fill={C.hairHighlight} opacity="0.88" />
          <path d="M218 80 C227 77 237 79 243 86 C235 84 226 84 218 85 Z" fill={C.hairHighlight} opacity="0.7" />
          <path d="M176 93 C181 85 188 81 194 79 C189 85 184 90 180 96 Z" fill={C.hairHighlight} opacity="0.56" />
        </g>
      </g>
    </svg>
  );
};
