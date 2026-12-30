import React from "react";
import { KARTHIK_COLORS as C } from "./palette";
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
  flat?: boolean; // true = pure flat colors (zero baked-in directional shadows/highlights)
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
  view = "front",
  flip = false,
  flat = true,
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
    const viewProps = { flat, expression, mouth, blink, headTilt, breathe, leftArmDeg, rightArmDeg, showShadow };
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
        <ellipse cx="210" cy="857" rx="92" ry="12" fill="#1E293B" opacity="0.16" />
      )}

      {/* === v12 LONG ADULT LEGS & BOLDER SNEAKERS (curved cuffs, slimmer ankles, subtle stance asymmetry) === */}
      {/* Viewer's LEFT Leg */}
      <g id="leg-right">
        <rect x="160" y="800" width="18" height="34" rx="6" fill={flat ? C.skinBase : C.skinShadow} />
        <path
          d="M148 466 L205 466 C206 530 198 602 190 662 C186 710 183 766 181 804 L157 804 C153 760 150 706 149 658 L145 528 Z"
          fill={C.pantsBase}
        />
        {!flat && (
          <path d="M188 466 L205 466 C206 530 198 602 190 662 L181 804 L173 804 L181 662 L189 530 Z" fill={C.pantsShadow} opacity="0.58" />
        )}
        <path d="M159 650 Q171 655 182 649" fill="none" stroke={C.pantsShadow} strokeWidth="2.5" strokeLinecap="round" />
        {/* Curved 3D-wrapped cuff */}
        <path d="M151 798 Q169 805 186 798 L185 814 Q169 822 152 814 Z" fill={C.pantsCuff} />
        {/* Compact forward-facing sneaker (relaxed ~12° outward — replaces sideways duck foot) */}
        <g transform="translate(168.5 0)">
          <path d="M-21 820 Q0 815 21 820 L22 831 Q0 835 -22 831 Z" fill={C.shoeAccent} />
          <path d="M-12 817 Q0 813 12 817 L13 829 L-13 829 Z" fill={C.shoeUpper} />
          <line x1="-6" y1="818" x2="6" y2="818" stroke={C.shoeStripe} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M-21 822 L21 822 C25 829 23 838 22 847 L-28 847 C-29 838 -25 829 -21 822 Z" fill={C.shoeUpper} />
          <path d="M-22 827 L-15 828 L-18 845 L-24 845 Z" fill={C.shoeAccent} />
          <path d="M-16 832 L-11 832 L-13 845 L-17 845 Z" fill={C.shoeStripe} />
          <path d="M-26 845 C-23 836 17 836 20 845" fill="none" stroke={C.shoeShade} strokeWidth="2.0" strokeLinecap="round" />
          <path d="M-8 825 L8 825 M-9 829 L9 829 M-10 833 L10 833" stroke={C.shoeAccent} strokeWidth="2.0" strokeLinecap="round" />
          <circle cx="-10" cy="825" r="1.2" fill="#475569" />
          <circle cx="10" cy="825" r="1.2" fill="#475569" />
          <circle cx="-11" cy="829" r="1.2" fill="#475569" />
          <circle cx="11" cy="829" r="1.2" fill="#475569" />
          <circle cx="-12" cy="833" r="1.2" fill="#475569" />
          <circle cx="12" cy="833" r="1.2" fill="#475569" />
          <path d="M-28 846 L22 846 L22 850 C22 853.5 19 855 15 855 L-21 855 C-25 855 -28 853.5 -28 850 Z" fill={C.shoeSole} />
          <line x1="-27" y1="849.2" x2="21" y2="849.2" stroke="#94A3B8" strokeWidth="1.2" opacity="0.72" />
        </g>
        {/* Dress creases & outer seam stitch (left trouser) */}
        <path d="M153 506 Q167 516 177 526" fill="none" stroke="#0F1A2B" strokeWidth="1.7" strokeLinecap="round" opacity="0.55" />
        <path d="M152 522 Q164 529 172 537" fill="none" stroke="#0F1A2B" strokeWidth="1.3" strokeLinecap="round" opacity="0.45" />
        <path d="M149 488 L150 658 L153 797" fill="none" stroke="#3B557E" strokeWidth="1.1" strokeDasharray="4 3.5" opacity="0.48" />
        <path d="M156 662 Q170 668 183 662" fill="none" stroke="#0F1A2B" strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
        <path d="M161 642 Q170 638 179 642" fill="none" stroke="#3B557E" strokeWidth="1.2" strokeLinecap="round" opacity="0.42" />
        <path d="M157 791 Q169 796 181 791" fill="none" stroke="#0F1A2B" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        <path d="M152 800 Q169 806 185 800" fill="none" stroke="#2D4366" strokeWidth="3.2" opacity="0.8" />
      </g>

      {/* Viewer's RIGHT Leg (subtle staggered offset) */}
      <g id="leg-left" transform="translate(2 0)">
        <rect x="242" y="800" width="18" height="34" rx="6" fill={C.skinBase} />
        <path
          d="M215 466 L272 466 L275 528 L271 658 C270 706 267 760 263 804 L239 804 C237 766 234 710 230 662 C222 602 214 530 215 466 Z"
          fill={C.pantsBase}
        />
        {!flat && (
          <path d="M256 466 L272 466 L275 528 L271 658 L263 804 L254 804 L258 658 L259 528 Z" fill={C.pantsShadow} opacity="0.68" />
        )}
        <path d="M238 649 Q249 655 261 650" fill="none" stroke={C.pantsShadow} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M234 798 Q251 805 269 798 L268 814 Q251 822 235 814 Z" fill={C.pantsCuff} />
        <g transform="translate(251.5 0)">
          <path d="M-21 820 Q0 815 21 820 L22 831 Q0 835 -22 831 Z" fill={C.shoeAccent} />
          <path d="M-12 817 Q0 813 12 817 L13 829 L-13 829 Z" fill={C.shoeUpper} />
          <line x1="-6" y1="818" x2="6" y2="818" stroke={C.shoeStripe} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M-21 822 L21 822 C25 829 29 838 28 847 L-22 847 C-23 838 -25 829 -21 822 Z" fill={C.shoeUpper} />
          <path d="M22 827 L15 828 L18 845 L24 845 Z" fill={C.shoeAccent} />
          <path d="M16 832 L11 832 L13 845 L17 845 Z" fill={C.shoeStripe} />
          <path d="M-20 845 C-17 836 23 836 26 845" fill="none" stroke={C.shoeShade} strokeWidth="2.0" strokeLinecap="round" />
          <path d="M-8 825 L8 825 M-9 829 L9 829 M-10 833 L10 833" stroke={C.shoeAccent} strokeWidth="2.0" strokeLinecap="round" />
          <circle cx="-10" cy="825" r="1.2" fill="#475569" />
          <circle cx="10" cy="825" r="1.2" fill="#475569" />
          <circle cx="-11" cy="829" r="1.2" fill="#475569" />
          <circle cx="11" cy="829" r="1.2" fill="#475569" />
          <circle cx="-12" cy="833" r="1.2" fill="#475569" />
          <circle cx="12" cy="833" r="1.2" fill="#475569" />
          <path d="M-22 846 L28 846 L28 850 C28 853.5 25 855 21 855 L-15 855 C-19 855 -22 853.5 -22 850 Z" fill={C.shoeSole} />
          <line x1="-21" y1="849.2" x2="27" y2="849.2" stroke="#94A3B8" strokeWidth="1.2" opacity="0.72" />
        </g>
        {/* Dress creases & outer seam stitch (right trouser) */}
        <path d="M267 506 Q253 516 243 526" fill="none" stroke="#0F1A2B" strokeWidth="1.7" strokeLinecap="round" opacity="0.55" />
        <path d="M268 522 Q256 529 248 537" fill="none" stroke="#0F1A2B" strokeWidth="1.3" strokeLinecap="round" opacity="0.45" />
        <path d="M271 488 L270 658 L267 797" fill="none" stroke="#3B557E" strokeWidth="1.1" strokeDasharray="4 3.5" opacity="0.48" />
        <path d="M236 662 Q249 668 262 662" fill="none" stroke="#0F1A2B" strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
        <path d="M240 642 Q249 638 258 642" fill="none" stroke="#3B557E" strokeWidth="1.2" strokeLinecap="round" opacity="0.42" />
        <path d="M239 791 Q251 796 263 791" fill="none" stroke="#0F1A2B" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        <path d="M235 800 Q251 806 268 800" fill="none" stroke="#2D4366" strokeWidth="3.2" opacity="0.8" />
      </g>

      {/* Pelvis bridge + fly J-stitch hint */}
      <path d="M148 466 L274 466 L272 514 L217 514 L211 496 L205 514 L150 514 Z" fill={C.pantsBase} />
      <path d="M211 490 L211 508 Q211 516 203 517" fill="none" stroke="#3B557E" strokeWidth="1.2" opacity="0.52" />
      {!flat && (
        <>
          <path d="M214 466 L274 466 L272 514 L217 514 Z" fill={C.pantsShadow} opacity="0.32" />
          <path d="M148 478 Q210 495 274 478 L274 491 Q210 504 148 491 Z" fill="#111827" opacity="0.3" />
        </>
      )}

      {/* === UPPER BODY GROUP (breathing) === */}
      <g transform={`translate(0, ${breathe})`}>
        {/* --- RIGHT ARM (viewer's left — angled softly outward for clean hip breathing gap!) --- */}
        <g transform={`rotate(${rightArmDeg + 7} 136 254)`}>
          <path
            d="M124 276 C116 322 112 362 118 398 C122 430 128 474 130 508 L143 508 C145 472 148 432 149 398 C151 358 148 318 147 276 Z"
            fill={C.skinBase}
          />
          {!flat && (
            <path d="M138 308 L137 398 L137 508 L143 508 C145 472 148 432 149 398 C151 358 148 318 147 276 Z" fill={C.skinShadow} opacity="0.46" />
          )}
          <path d="M125 397 Q133 401 142 396" fill="none" stroke={C.skinShadow} strokeWidth="2" strokeLinecap="round" />
          <g id="hand-right">
            <path d="M128 502 C126 513 123 522 124 534 C125 544 129 551 135 552 C140 553 145 549 147 540 C149 529 148 518 144 502 Z" fill={C.skinBase} />
            <path d="M143 513 C150 517 153 524 152 532 C151 537 147 540 143 537 C142 533 143 526 142 520 Z" fill={C.skinBase} />
            <path d="M143 523 C142 529 142 534 145 537" fill="none" stroke={C.skinLine} strokeWidth="1.9" strokeLinecap="round" opacity="0.58" />
          </g>
          {/* 3D-wrapped curved short sleeve */}
          <path d="M150 240 C134 236 120 245 114 272 L108 322 Q134 332 160 322 L158 260 Z" fill={C.shirtBase} />
          <path d="M108 318 Q134 330 160 318 L158 330 Q134 342 107 330 Z" fill={C.shirtShadow} />
        </g>

        {/* --- LEFT ARM (viewer's right — symmetric clean gap) --- */}
        <g transform={`rotate(${leftArmDeg - 8} 284 254)`}>
          <path
            d="M296 276 C304 322 308 362 302 398 C298 430 292 474 290 508 L277 508 C275 472 272 432 271 398 C269 358 272 318 273 276 Z"
            fill={C.skinBase}
          />
          {!flat && (
            <path d="M296 276 C304 322 308 362 302 398 C298 430 292 474 290 508 L283 508 L283 398 L282 276 Z" fill={C.skinShadow} opacity="0.46" />
          )}
          <path d="M278 396 Q287 401 295 397" fill="none" stroke={C.skinShadow} strokeWidth="2" strokeLinecap="round" />
          <g id="hand-left">
            <path d="M292 502 C294 513 297 522 296 534 C295 544 291 551 285 552 C280 553 275 549 273 540 C271 529 272 518 276 502 Z" fill={C.skinBase} />
            <path d="M277 513 C270 517 267 524 268 532 C269 537 273 540 277 537 C278 533 277 526 278 520 Z" fill={C.skinBase} />
            <path d="M277 523 C278 529 278 534 275 537" fill="none" stroke={C.skinLine} strokeWidth="1.9" strokeLinecap="round" opacity="0.58" />
          </g>
          <path d="M270 240 C286 236 300 245 306 272 L312 322 Q286 332 260 322 L262 260 Z" fill={C.shirtBase} />
          <path d="M312 318 Q286 330 260 318 L262 330 Q286 342 313 330 Z" fill={C.shirtShadow} />
        </g>

        {/* --- v12 V-TAPER SHIRT TORSO + CURVED HEM --- */}
        <g clipPath="url(#karthikTorsoClip)">
          <rect x="120" y="212" width="180" height="288" fill={C.shirtBase} />
          {!flat && (
            <>
              <path d="M258 222 L298 222 L286 496 L252 496 L254 322 Z" fill={C.shirtShadow} opacity="0.72" />
              <path d="M126 244 L144 244 L154 322 L152 492 L134 492 Z" fill={C.shirtShadow} opacity="0.28" />
              <path d="M132 238 L184 222 L192 238 L142 260 Z" fill={C.shirtHighlight} opacity="0.6" />
            </>
          )}
          <path d="M135 236 Q146 276 143 324" fill="none" stroke={C.shirtDetail} strokeWidth="2" strokeLinecap="round" opacity="0.58" />
          <path d="M285 236 Q274 276 277 324" fill="none" stroke={C.shirtDetail} strokeWidth="2" strokeLinecap="round" opacity="0.58" />
          <path d="M232 302 L262 302 L262 331 L247 338 L232 331 Z" fill={C.shirtShadow} opacity="0.34" />
          <rect x="249" y="286" width="4.5" height="20" rx="1.6" fill="#334155" />
          <line x1="251.2" y1="289" x2="251.2" y2="299" stroke="#CBD5E1" strokeWidth="1.4" strokeLinecap="round" />
          <rect x="232" y="302" width="30" height="8" rx="1" fill={C.shirtDetail} opacity="0.18" />
          <path d="M232 302 L262 302 L262 331 L247 338 L232 331 Z" fill="none" stroke="#8C5E0C" strokeWidth="1.35" opacity="0.62" />
          <path d="M234 306 L260 306" stroke="#8C5E0C" strokeWidth="0.9" strokeDasharray="2.5 2" opacity="0.55" />
          <line x1="232" y1="302" x2="232" y2="306" stroke="#8C5E0C" strokeWidth="2.1" opacity="0.7" />
          <line x1="262" y1="302" x2="262" y2="306" stroke="#8C5E0C" strokeWidth="2.1" opacity="0.7" />
          {/* Armpit tension pulls (staying clear of sleeves and pocket corner!) */}
          <path d="M161 312 Q170 318 176 329" fill="none" stroke={C.shirtDetail} strokeWidth="1.7" strokeLinecap="round" opacity="0.56" />
          <path d="M161 323 Q168 328 173 336" fill="none" stroke={C.shirtDetail} strokeWidth="1.4" strokeLinecap="round" opacity="0.44" />
          <path d="M259 341 Q252 346 247 352" fill="none" stroke={C.shirtDetail} strokeWidth="1.5" strokeLinecap="round" opacity="0.46" />
          {/* Lower waist weight drape folds */}
          <path d="M164 434 Q169 448 167 466" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinecap="round" opacity="0.48" />
          <path d="M180 448 Q182 459 179 470" fill="none" stroke={C.shirtDetail} strokeWidth="1.4" strokeLinecap="round" opacity="0.42" />
          <path d="M256 434 Q251 448 253 466" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinecap="round" opacity="0.48" />
          <path d="M240 448 Q238 459 241 470" fill="none" stroke={C.shirtDetail} strokeWidth="1.4" strokeLinecap="round" opacity="0.42" />
          <rect x="202" y="274" width="16" height="206" fill="#FFFFFF" opacity="0.16" />
          <line x1="202" y1="274" x2="202" y2="478" stroke={C.shirtDetail} strokeWidth="1.3" opacity="0.4" />
          <line x1="218" y1="274" x2="218" y2="478" stroke={C.shirtDetail} strokeWidth="1.3" opacity="0.48" />
          {[300, 342, 384, 426, 462].map((by) => (
            <g key={by}>
              <line x1="205.5" y1={by} x2="214.5" y2={by} stroke="#8C5E0C" strokeWidth="1.0" opacity="0.45" />
              <circle cx="210" cy={by} r="3.4" fill={C.shirtDetail} />
              <circle cx="209" cy={by - 0.8} r="0.7" fill="#FFFFFF" opacity="0.55" />
            </g>
          ))}
          <path d="M150 462 Q210 482 270 462" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.42" />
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
          {!flat && (
            <path
              d="M217 188 L229 184 L232 222 L236 236 L210 282 L214 234 Z"
              fill={C.skinShadow}
              opacity="0.45"
            />
          )}
          <ellipse cx="210" cy="197" rx="20" ry="12" fill={C.skinShadow} opacity={flat ? 0.35 : 0.9} />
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

          {/* Cast shadows directly underneath folded collar lapels */}
          {!flat && (
            <>
              <path d="M184 218 L167 240 L185 268 L209 282 L192 238 Z" fill="#8C5D0E" opacity="0.55" />
              <path d="M236 218 L253 240 L235 268 L211 282 L228 238 Z" fill="#8C5D0E" opacity="0.6" />
            </>
          )}

          {/* Left pointed collar lapel */}
          <path d="M186 216 L168 234 L184 261 L209 278 L190 229 Z" fill={flat ? C.shirtBase : C.shirtHighlight} />
          <path d="M184 261 L209 278 L191 229" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinejoin="round" opacity="0.6" />

          {/* Right pointed collar lapel */}
          <path d="M234 216 L252 234 L236 261 L211 278 L230 229 Z" fill={C.shirtBase} />
          {!flat && <path d="M234 216 L252 234 L236 261 L224 238 Z" fill={C.shirtShadow} opacity="0.35" />}
          <path d="M236 261 L211 278 L230 229" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinejoin="round" opacity="0.65" />

          {/* Crisp collar fold top edge + dashed top-stitch */}
          <path d="M186 216 L190 229 M234 216 L230 229" stroke={C.shirtDetail} strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
          <path d="M184 222 L171 234 L185 256 L205 270" fill="none" stroke="#8C5E0C" strokeWidth="1.0" strokeDasharray="2.5 2.5" opacity="0.58" />
          <path d="M236 222 L249 234 L235 256 L215 270" fill="none" stroke="#8C5E0C" strokeWidth="1.0" strokeDasharray="2.5 2.5" opacity="0.58" />
        </g>

        {/* --- v12 HEAD, STRONGER UPPER LIDS, LOWERED EYES & BALANCED ASYMMETRIC HAIR --- */}
        <g transform={`translate(210 142) scale(1.06) translate(-210 -142) rotate(${headTilt} 210 192)`}>
          {/* Back hair mass behind ears */}
          <path
            d="M161 124 C156 90 175 60 210 58 C246 57 264 88 258 124 C255 140 249 151 245 155 L175 155 C171 150 164 140 161 124 Z"
            fill={C.hairBack}
          />

          {/* Ears (open-front style blending cleanly into jaw/cheek) */}
          <g>
            <ellipse cx="170" cy="147" rx="8.4" ry="13" fill={C.skinBase} />
            <path d="M168 141 C165 145 166 151 170 153" fill="none" stroke={C.skinShadow} strokeWidth="2.0" strokeLinecap="round" />
            <ellipse cx="250" cy="147" rx="8.4" ry="13" fill={flat ? C.skinBase : C.skinShadow} />
            <path d="M252 141 C255 145 254 151 250 153" fill="none" stroke={C.skinShadow} strokeWidth="1.9" strokeLinecap="round" opacity="0.85" />
          </g>

          {/* Subtle angular sculpted adult face silhouette */}
          <g clipPath="url(#karthikFaceClip)">
            <rect x="166" y="76" width="88" height="128" fill={C.skinBase} />
            {!flat && (
              <>
                <path d="M229 82 C246 90 252 118 247 153 C243 177 229 195 214 200 L254 200 L254 82 Z" fill={C.skinShadow} opacity="0.48" />
                <path d="M168 106 C185 98 204 102 218 97 C234 92 246 99 252 108 L252 78 L168 78 Z" fill={C.skinShadow} opacity="0.52" />
              </>
            )}
          </g>

          {/* Expressive Warm Eyes (lowered slightly + thicker sculpted upper eyelid bar!) */}
          <g id="eyes">
            <g transform={`translate(192 145) scale(1 ${eyeScaleY}) translate(-192 -145)`}>
              <ellipse cx="192" cy="145" rx="10.8" ry={eyeRy + 0.4} fill={C.sclera} />
              <circle cx="193.5" cy="145" r={irisR + 0.2} fill={C.iris} />
              <circle cx="196.2" cy="142.2" r="2.2" fill={C.catchlight} />
              <path
                d={`M180 ${expression === "surprised" ? 139 : 142} Q192 ${expression === "surprised" ? 129 : 132} 204 ${expression === "surprised" ? 139 : 142}`}
                fill="none"
                stroke={C.hairBase}
                strokeWidth="4.6"
                strokeLinecap="round"
              />
            </g>

            <g transform={`translate(228 145) scale(1 ${eyeScaleY}) translate(-228 -145)`}>
              <ellipse cx="228" cy="145" rx="10.8" ry={eyeRy + 0.4} fill={C.sclera} />
              <circle cx="226.5" cy="145" r={irisR + 0.2} fill={C.iris} />
              <circle cx="229.2" cy="142.2" r="2.2" fill={C.catchlight} />
              <path
                d={`M216 ${expression === "surprised" ? 139 : 142} Q228 ${expression === "surprised" ? 129 : 132} 240 ${expression === "surprised" ? 139 : 142}`}
                fill="none"
                stroke={C.hairBase}
                strokeWidth="4.6"
                strokeLinecap="round"
              />
            </g>

            {blink > 0.72 && (
              <>
                <path d="M182 146 Q192 151 202 146" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
                <path d="M218 146 Q228 151 238 146" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
              </>
            )}
          </g>

          {/* Subtle charming brows */}
          <path d={browConfig.l} fill="none" stroke={C.brow} strokeWidth="4.3" strokeLinecap="round" />
          <path d={browConfig.r} fill="none" stroke={C.brow} strokeWidth="4.3" strokeLinecap="round" />

          {/* Clean Geometric Nose */}
          <path d="M210 148 L214 164 Q210 168 204 165" fill="none" stroke={C.skinShadow} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

          {/* Mouth (smile gets warm asymmetric smirk!) */}
          {mouth === "smile" && expression === "neutral" ? (
            <path d="M198 178 Q212 183 226 173" fill="none" stroke={C.skinLine} strokeWidth="2.8" strokeLinecap="round" />
          ) : (
            renderMouth()
          )}

          {/* Sleek Asymmetric Organic Hair Crown (balanced height, zero ear notch) */}
          <path d="M169 128 C163 102 167 78 179 67 C192 55 212 53 231 59 C245 64 254 75 256 90 C257 104 253 118 248 128 C245 119 242 110 237 103 C230 92 217 91 202 97 C191 101 182 104 176 108 C172 112 170 120 169 128 Z" fill={C.hairBase} />
          <path d="M170 76 C165 65 174 60 184 64 C185 52 204 47 221 54 C233 47 251 56 254 71 C260 72 262 81 255 89 C242 74 223 70 204 74 C187 77 177 77 170 76 Z" fill={C.hairBase} />
          <path d="M188 100 C201 93 217 86 226 86 C217 97 207 103 197 106 Z" fill={C.hairBase} />
          <path d="M170 122 L175 123 L174 139 Q172 140 170 135 Z" fill={C.hairBase} />
          <path d="M245 123 L250 122 L250 135 Q248 140 246 139 Z" fill={C.hairBase} />
          {!flat && (
            <>
              <path d="M189 74 C201 66 216 64 228 69 C218 71 206 73 194 78 Z" fill={C.hairHighlight} opacity="0.88" />
              <path d="M218 80 C227 77 237 79 243 86 C235 84 226 84 218 85 Z" fill={C.hairHighlight} opacity="0.7" />
            </>
          )}
        </g>
      </g>
    </svg>
  );
};
