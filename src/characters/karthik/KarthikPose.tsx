import React from "react";
import { KARTHIK_COLORS as C } from "./palette";

export type KarthikAction =
  | "idle"
  | "walk"
  | "jump"
  | "crouch"
  | "wave"
  | "sit"
  | "sleep";

export interface KarthikActionProps {
  action: KarthikAction;
  /** Normalized progress or continuous phase (0..1 for jump/crouch, looping cycles for walk/wave/sleep/idle) */
  t?: number;
  className?: string;
  style?: React.CSSProperties;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/**
 * Pure-code flat-vector Karthik Side-Profile articulated 2-joint rig (no shading, no bag, matching karthik-v7).
 * Joint caps sit directly on pivot centers so bending knees/elbows/hips stays 100% seamless.
 * Coordinate space: 420 x 900. Floor baseline: y = 855. Hip pivot neutral: (210, 472).
 */
interface SideAngles {
  hipX?: number;
  hipY?: number;
  torsoDeg?: number;
  headDeg?: number;
  // Legs: 0 = straight down; negative = swing forward (right); positive = swing back (left)
  nearThighDeg?: number;
  nearKneeDeg?: number; // positive = bend shin backward (left)
  nearFootDeg?: number;
  farThighDeg?: number;
  farKneeDeg?: number;
  farFootDeg?: number;
  // Arms: 0 = straight down; negative = swing forward (right); positive = swing back (left)
  nearShoulderDeg?: number;
  nearElbowDeg?: number; // negative = bend forearm forward (right/up)
  farShoulderDeg?: number;
  farElbowDeg?: number;
  blink?: number;
  mouth?: "smile" | "closed" | "talk" | "sleep";
  shadowScale?: number;
  shadowOpacity?: number;
  showFloorShadow?: boolean;
  breathe?: number;
}

const SideLimbLeg: React.FC<{
  thighDeg: number;
  kneeDeg: number;
  footDeg: number;
  pantsCol: string;
  cuffCol: string;
  skinCol: string;
  shoeCol: string;
  accentCol: string;
  stripeCol: string;
  soleCol: string;
}> = ({
  thighDeg,
  kneeDeg,
  footDeg,
  pantsCol,
  cuffCol,
  skinCol,
  shoeCol,
  accentCol,
  stripeCol,
  soleCol,
}) => {
  // Exact lengths matching karthik-v7 (Hip 472 -> Knee 658 = 186px; Knee 658 -> Ankle 824 = 166px; Foot bottom = +31px -> 855!)
  return (
    <g transform={`rotate(${thighDeg} 0 0)`}>
      {/* Hip cap centered at (0, 0) + Thigh */}
      <circle cx="0" cy="0" r="26" fill={pantsCol} />
      <path d="M-26 0 L26 0 L21 186 L-21 186 Z" fill={pantsCol} />
      {/* Knee joint cap centered at (0, 186) */}
      <g transform="translate(0 186)">
        <circle cx="0" cy="0" r="21" fill={pantsCol} />
        <g transform={`rotate(${kneeDeg} 0 0)`}>
          {/* Shin */}
          <path d="M-21 0 L21 0 L17 154 L-17 154 Z" fill={pantsCol} />
          {/* Ankle skin stub */}
          <rect x="-10" y="144" width="20" height="28" rx="7" fill={skinCol} />
          {/* Rolled cuff */}
          <rect x="-21" y="138" width="42" height="17" rx="5" fill={cuffCol} />
          {/* Foot / Sneaker pivoted at ankle (0, 166) */}
          <g transform={`translate(0 166) rotate(${footDeg} 0 0)`}>
            <path
              d="M-22 2 C-26 6 -27 14 -27 22 L-27 25 C-27 28 -24 30 -20 30 L56 30 C62 30 65 26 63 20 C60 12 50 7 31 5 L8 -1 C0 3 -14 3 -22 2 Z"
              fill={shoeCol}
            />
            <path d="M-22 2 C-26 6 -27 14 -27 21 L-11 21 L-10 2 Z" fill={accentCol} />
            <path d="M22 6 L14 4 L7 21 L16 21 Z" fill={accentCol} />
            <path d="M10 3 L3 1 L-4 21 L4 21 Z" fill={stripeCol} />
            <path d="M-27 21 L63 21 L63 25 C63 29 60 31 56 31 L-21 31 C-25 31 -28 28 -27 23 Z" fill={soleCol} />
          </g>
        </g>
      </g>
    </g>
  );
};

const SideLimbArm: React.FC<{
  shoulderDeg: number;
  elbowDeg: number;
  skinCol: string;
  shirtCol: string;
  cuffCol: string;
}> = ({ shoulderDeg, elbowDeg, skinCol, shirtCol, cuffCol }) => {
  // Shoulder (0, 0) -> Elbow (0, 132) -> Wrist (0, 246) -> Hand bottom (+34px)
  return (
    <g transform={`rotate(${shoulderDeg} 0 0)`}>
      {/* Seamless upper arm skin */}
      <circle cx="0" cy="0" r="14" fill={skinCol} />
      <path d="M-13 8 L13 8 L11 132 L-11 132 Z" fill={skinCol} />
      {/* Short sleeve & cuff */}
      <circle cx="0" cy="2" r="20" fill={shirtCol} />
      <path d="M-20 4 C-22 24 -22 46 -20 68 L20 68 C22 46 22 24 20 4 Z" fill={shirtCol} />
      <rect x="-21" y="60" width="42" height="13" rx="4" fill={cuffCol} />
      {/* Elbow joint */}
      <g transform="translate(0 132)">
        <circle cx="0" cy="0" r="11" fill={skinCol} />
        <g transform={`rotate(${elbowDeg} 0 0)`}>
          {/* Forearm taper */}
          <path d="M-11 0 L11 0 L8 112 L-8 112 Z" fill={skinCol} />
          {/* Sleek short rounded hand (matches karthik-v4..v7!) */}
          <path
            d="M-9 106 C-11 116 -11 127 -9 135 C-7 141 -3 144 2 144 C6 144 9 140 10 134 C11 126 10 116 8 106 Z"
            fill={skinCol}
          />
          <path
            d="M6 112 C11 114 14 120 14 127 C14 131 11 133 8 133 L6 118 Z"
            fill={skinCol}
          />
        </g>
      </g>
    </g>
  );
};

const ArticulatedSideBody: React.FC<SideAngles> = ({
  hipX = 210,
  hipY = 472,
  torsoDeg = 0,
  headDeg = 0,
  nearThighDeg = 0,
  nearKneeDeg = 0,
  nearFootDeg = 0,
  farThighDeg = 0,
  farKneeDeg = 0,
  farFootDeg = 0,
  nearShoulderDeg = 0,
  nearElbowDeg = 0,
  farShoulderDeg = 0,
  farElbowDeg = 0,
  blink = 0,
  mouth = "smile",
  shadowScale = 1,
  shadowOpacity = 0.16,
  showFloorShadow = true,
  breathe = 0,
}) => {
  const eyeScaleY = Math.max(0.06, 1 - blink);
  return (
    <>
      {/* Ground contact shadow */}
      {showFloorShadow && (
        <ellipse
          cx="212"
          cy="857"
          rx={86 * shadowScale}
          ry={12 * Math.max(0.6, shadowScale)}
          fill="#1E293B"
          opacity={shadowOpacity}
        />
      )}

      {/* Character positioned around hip pivot (hipX, hipY) */}
      <g transform={`translate(${hipX} ${hipY})`}>
        {/* FAR LEG (darker flat tones for clean depth separation) */}
        <g transform="translate(4 0)">
          <SideLimbLeg
            thighDeg={farThighDeg}
            kneeDeg={farKneeDeg}
            footDeg={farFootDeg}
            pantsCol={C.pantsShadow}
            cuffCol="#152030"
            skinCol={C.skinShadow}
            shoeCol={C.shoeShade}
            accentCol="#1B2638"
            stripeCol="#C99224"
            soleCol="#243042"
          />
        </g>

        {/* FAR ARM (behind torso) */}
        <g transform={`rotate(${torsoDeg} 0 0) translate(4 ${-210 + breathe})`}>
          <SideLimbArm
            shoulderDeg={farShoulderDeg}
            elbowDeg={farElbowDeg}
            skinCol={C.skinShadow}
            shirtCol={C.shirtShadow}
            cuffCol={C.shirtDetail}
          />
        </g>

        {/* NEAR LEG */}
        <g transform="translate(-2 0)">
          <SideLimbLeg
            thighDeg={nearThighDeg}
            kneeDeg={nearKneeDeg}
            footDeg={nearFootDeg}
            pantsCol={C.pantsBase}
            cuffCol={C.pantsCuff}
            skinCol={C.skinBase}
            shoeCol={C.shoeUpper}
            accentCol={C.shoeAccent}
            stripeCol={C.shoeStripe}
            soleCol={C.shoeSole}
          />
        </g>

        {/* Pelvis / hip joint cap */}
        <ellipse cx="0" cy="0" rx="30" ry="22" fill={C.pantsBase} />

        {/* TORSO + NECK + HEAD + NEAR ARM pivoting naturally at hip (0, 0) */}
        <g transform={`rotate(${torsoDeg} 0 0) translate(0 ${breathe})`}>
          {/* Side-profile flat mustard shirt torso */}
          <path
            d="M-24 -250 C-38 -240 -44 -216 -42 -186 C-40 -146 -34 -96 -34 -24 C-34 -10 -28 2 -18 4 L30 4 C38 2 42 -8 40 -22 C36 -60 32 -106 36 -148 C40 -196 38 -234 22 -250 Z"
            fill={C.shirtBase}
          />
          <path d="M-34 -2 Q2 7 40 -2" fill="none" stroke={C.shirtDetail} strokeWidth="1.8" opacity="0.48" />

          {/* Slanted neck + side collar */}
          <path d="M-16 -288 L18 -286 L22 -246 L-22 -244 Z" fill={C.skinBase} />
          <path d="M-16 -286 C-6 -272 6 -266 20 -269 L18 -286 Z" fill={C.skinShadow} opacity="0.35" />
          <path d="M-24 -254 L22 -252 L28 -234 L16 -216 L-20 -240 Z" fill={C.shirtBase} />
          <path d="M-24 -254 L22 -252 L16 -216" fill="none" stroke={C.shirtDetail} strokeWidth="1.8" strokeLinejoin="round" opacity="0.6" />

          {/* PROFILE HEAD (matching karthik-v7 pure flat!) */}
          <g transform={`translate(0 -284) rotate(${headDeg} 0 0)`}>
            <path d="M-44 -54 C-49 -92 -34 -124 0 -126 C28 -126 40 -108 37 -84 L-16 -10 C-30 -12 -40 -30 -44 -54 Z" fill={C.hairBack} />
            <path
              d="M-22 -100 C12 -103 31 -90 34 -66 C35 -56 34 -50 37 -44 C42 -36 44 -30 41 -26 C39 -23 34 -23 33 -20 C33 -17 34 -14 32 -11 C32 -8 31 -5 29 -3 C30 2 27 8 16 10 C0 11 -14 0 -22 -20 C-30 -38 -32 -66 -22 -100 Z"
              fill={C.skinBase}
            />
            <path d="M30 -25 L41 -26 C36 -22 31 -21 28 -23 Z" fill={C.skinShadow} opacity="0.45" />

            {/* Profile eye */}
            {mouth === "sleep" || blink > 0.72 ? (
              <path d="M13 -47 Q22 -42 29 -47" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
            ) : (
              <g transform={`translate(21 -48) scale(1 ${eyeScaleY}) translate(-21 48)`}>
                <ellipse cx="21" cy="-48" rx="8.6" ry="7.8" fill={C.sclera} />
                <circle cx="25.2" cy="-48" r="5.6" fill={C.iris} />
                <circle cx="27" cy="-50.2" r="1.5" fill={C.catchlight} />
                <path d="M12 -49 Q22 -58 30 -49" fill="none" stroke={C.hairBase} strokeWidth="2.9" strokeLinecap="round" />
              </g>
            )}
            {/* Brow */}
            <path d="M13 -67 Q24 -71 34 -65" fill="none" stroke={C.brow} strokeWidth="3.8" strokeLinecap="round" />
            {/* Mouth */}
            {mouth === "talk" ? (
              <path d="M32 -15 L23 -14 Q25 -5 31 -5 Z" fill="#5B2A22" />
            ) : mouth === "sleep" ? (
              <path d="M31 -14 Q26 -13 22 -14" fill="none" stroke={C.skinLine} strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M32 -14 Q26 -12 21 -15" fill="none" stroke={C.skinLine} strokeWidth="2.3" strokeLinecap="round" />
            )}
            {/* Flat crown hair */}
            <path d="M-44 -54 C-49 -86 -39 -116 -16 -126 C4 -135 28 -129 38 -110 C44 -100 42 -89 34 -84 C26 -94 13 -96 -2 -88 C-14 -81 -21 -67 -22 -50 C-23 -34 -23 -20 -26 -12 C-35 -22 -41 -36 -44 -54 Z" fill={C.hairBase} />
            <path d="M-34 -114 C-34 -128 -16 -134 6 -130 C18 -136 34 -128 38 -114 C22 -122 4 -120 -12 -112 Z" fill={C.hairBase} />
            <path d="M-23 -64 L-15 -63 L-17 -48 Q-20 -46 -23 -51 Z" fill={C.hairBase} />
            {/* Ear */}
            <ellipse cx="-19" cy="-41" rx="9" ry="13.5" fill={C.skinBase} />
            <path d="M-21 -48 C-25 -44 -24 -36 -19 -34" fill="none" stroke={C.skinShadow} strokeWidth="2.2" strokeLinecap="round" />
          </g>

          {/* NEAR ARM */}
          <g transform="translate(-4 -212)">
            <SideLimbArm
              shoulderDeg={nearShoulderDeg}
              elbowDeg={nearElbowDeg}
              skinCol={C.skinBase}
              shirtCol={C.shirtBase}
              cuffCol={C.shirtShadow}
            />
          </g>
        </g>
      </g>
    </>
  );
};

/** Front View Articulated Wave (matching karthik-v7 pure flat!) */
const FrontWaveKarthik: React.FC<{ t: number }> = ({ t }) => {
  const waveCycle = Math.sin(t * Math.PI * 4);
  const elbowWave = -62 + waveCycle * 16;
  const shoulderRaise = -112 + Math.sin(t * Math.PI * 2) * 3;
  const breathe = Math.sin(t * Math.PI * 2) * 2.5;
  const headTilt = -5 + Math.sin(t * Math.PI * 2) * 2.5;
  const isBlink = (t % 1) > 0.86 && (t % 1) < 0.96;

  return (
    <>
      <ellipse cx="210" cy="857" rx="94" ry="12" fill="#1E293B" opacity="0.16" />

      {/* Grounded Legs */}
      <g>
        <rect x="159" y="806" width="21" height="32" rx="7" fill={C.skinBase} />
        <path d="M148 468 L207 468 L204 544 L192 664 L184 812 C183 817 179 820 173 820 L161 820 C155 820 151 816 151 811 L147 660 L144 532 Z" fill={C.pantsBase} />
        <path d="M156 656 Q169 663 183 655" fill="none" stroke={C.pantsShadow} strokeWidth="2.8" strokeLinecap="round" />
        <rect x="148" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
        <path d="M182 823 C187 826 189 834 189 845 L189 848 C189 852 186 854 182 854 L118 854 C112 854 109 850 110 844 C112 836 121 831 138 828 L156 821 C163 825 175 825 182 823 Z" fill={C.shoeUpper} />
        <path d="M182 823 C187 826 189 834 189 844 L176 844 L175 824 Z" fill={C.shoeAccent} />
        <path d="M146 829 L154 827 L161 845 L152 845 Z" fill={C.shoeAccent} />
        <path d="M158 826 L165 824 L172 845 L164 845 Z" fill={C.shoeStripe} />
        <path d="M110 845 L189 845 L189 849 C189 853 185 855 181 855 L117 855 C112 855 109 852 110 847 Z" fill={C.shoeSole} />
      </g>
      <g>
        <rect x="240" y="806" width="21" height="32" rx="7" fill={C.skinBase} />
        <path d="M213 468 L272 468 L276 532 L273 660 L269 811 C269 816 265 820 259 820 L247 820 C241 820 237 817 236 812 L228 664 L216 544 Z" fill={C.pantsBase} />
        <path d="M237 655 Q251 663 264 656" fill="none" stroke={C.pantsShadow} strokeWidth="2.8" strokeLinecap="round" />
        <rect x="232" y="804" width="40" height="19" rx="5" fill={C.pantsCuff} />
        <path d="M238 823 C233 826 231 834 231 845 L231 848 C231 852 234 854 238 854 L302 854 C308 854 311 850 310 844 C308 836 299 831 282 828 L264 821 C257 825 245 825 238 823 Z" fill={C.shoeUpper} />
        <path d="M238 823 C233 826 231 834 231 844 L244 844 L245 824 Z" fill={C.shoeAccent} />
        <path d="M274 829 L266 827 L259 845 L268 845 Z" fill={C.shoeAccent} />
        <path d="M262 826 L255 824 L248 845 L256 845 Z" fill={C.shoeStripe} />
        <path d="M231 845 L310 845 L310 849 C310 853 307 855 303 855 L239 855 C234 855 231 852 231 847 Z" fill={C.shoeSole} />
      </g>
      <path d="M146 468 L274 468 L271 516 L216 516 L210 500 L204 516 L149 516 Z" fill={C.pantsBase} />

      <g transform={`translate(0 ${breathe})`}>
        {/* Resting right arm (viewer's left) */}
        <g transform={`translate(140 258) rotate(${6 + Math.sin(t * Math.PI * 2) * 2})`}>
          <SideLimbArm shoulderDeg={0} elbowDeg={0} skinCol={C.skinBase} shirtCol={C.shirtBase} cuffCol={C.shirtShadow} />
        </g>

        {/* Waving left arm (viewer's right — 2-joint smooth shoulder + elbow wave!) */}
        <g transform={`translate(280 258) rotate(${shoulderRaise})`}>
          <circle cx="0" cy="0" r="14" fill={C.skinBase} />
          <path d="M-13 8 L13 8 L11 132 L-11 132 Z" fill={C.skinBase} />
          <circle cx="0" cy="2" r="20" fill={C.shirtBase} />
          <path d="M-20 4 C-22 24 -22 46 -20 68 L20 68 C22 46 22 24 20 4 Z" fill={C.shirtBase} />
          <rect x="-21" y="60" width="42" height="13" rx="4" fill={C.shirtShadow} />
          <g transform={`translate(0 132) rotate(${elbowWave})`}>
            <circle cx="0" cy="0" r="11" fill={C.skinBase} />
            <path d="M-11 0 L11 0 L8 112 L-8 112 Z" fill={C.skinBase} />
            {/* Friendly open wave hand */}
            <path
              d="M-11 108 C-14 118 -13 130 -9 139 C-5 145 4 145 9 139 C13 131 13 118 9 108 Z"
              fill={C.skinBase}
            />
            <path
              d="M8 110 C15 112 20 119 19 126 C18 130 14 132 10 130 Z"
              fill={C.skinBase}
            />
          </g>
        </g>

        {/* Flat mustard tailored shirt torso */}
        <path
          d="M180 222 L134 238 C128 241 126 248 128 258 L142 326 L146 472 C146 478 150 482 157 483 Q210 490 263 483 C270 482 274 478 274 472 L278 326 L292 258 C294 248 292 241 286 238 L240 222 Z"
          fill={C.shirtBase}
        />
        <path d="M136 239 Q145 278 143 324" fill="none" stroke={C.shirtDetail} strokeWidth="2.1" opacity="0.62" />
        <path d="M284 239 Q275 278 277 324" fill="none" stroke={C.shirtDetail} strokeWidth="2.1" opacity="0.68" />
        <path d="M230 304 L261 304 L261 334 L245.5 341 L230 334 Z" fill={C.shirtShadow} opacity="0.34" />
        <path d="M230 304 L261 304" stroke={C.shirtDetail} strokeWidth="2.2" opacity="0.72" />
        <rect x="202" y="276" width="16" height="210" fill={C.shirtHighlight} opacity="0.24" />
        <line x1="202" y1="276" x2="202" y2="486" stroke={C.shirtDetail} strokeWidth="1.4" opacity="0.42" />
        <line x1="218" y1="276" x2="218" y2="486" stroke={C.shirtDetail} strokeWidth="1.4" opacity="0.52" />
        {[302, 344, 386, 428, 466].map((by) => (
          <circle key={by} cx="210" cy={by} r="3.6" fill={C.shirtDetail} />
        ))}

        {/* Neck & Open V-neck collar */}
        <path d="M180 218 Q210 207 240 218 L244 234 Q210 223 176 234 Z" fill={C.shirtDetail} />
        <path d="M191 184 L229 184 L232 222 L236 236 L210 282 L184 236 L188 222 Z" fill={C.skinBase} />
        <ellipse cx="210" cy="197" rx="20" ry="12" fill={C.skinShadow} opacity="0.35" />
        <path d="M184 226 L210 282 L236 226" fill="none" stroke={C.shirtCollarIn} strokeWidth="2.4" opacity="0.58" />
        <path d="M186 216 L168 234 L184 261 L209 278 L190 229 Z" fill={C.shirtBase} />
        <path d="M184 261 L209 278 L191 229" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.6" />
        <path d="M234 216 L252 234 L236 261 L211 278 L230 229 Z" fill={C.shirtBase} />
        <path d="M236 261 L211 278 L230 229" fill="none" stroke={C.shirtDetail} strokeWidth="1.6" opacity="0.65" />

        {/* Happy smiling head */}
        <g transform={`rotate(${headTilt} 210 192)`}>
          <path d="M165 126 C160 96 177 68 210 66 C244 65 260 93 255 126 C252 141 247 151 244 154 L176 154 C173 151 168 141 165 126 Z" fill={C.hairBack} />
          <ellipse cx="171" cy="145" rx="8.2" ry="13.2" fill={C.skinBase} />
          <ellipse cx="249" cy="145" rx="8.2" ry="13.2" fill={C.skinBase} />
          <path d="M172 126 C171 100 187 82 210 82 C233 82 249 100 248 126 C248 153 242 173 230 187 C222 196 216 199 210 199 C204 199 198 196 190 187 C178 173 172 153 172 126 Z" fill={C.skinBase} />
          {isBlink ? (
            <>
              <path d="M182 142 Q192 147 202 142" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
              <path d="M218 142 Q228 147 238 142" fill="none" stroke={C.hairBase} strokeWidth="2.8" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx="192" cy="141" rx="10.8" ry="8.2" fill={C.sclera} />
              <circle cx="193.5" cy="141" r="6.2" fill={C.iris} />
              <circle cx="196" cy="138.4" r="2" fill={C.catchlight} />
              <path d="M181 139.5 Q192 130.5 203 139" fill="none" stroke={C.hairBase} strokeWidth="3" strokeLinecap="round" />
              <ellipse cx="228" cy="141" rx="10.8" ry="8.2" fill={C.sclera} />
              <circle cx="226.5" cy="141" r="6.2" fill={C.iris} />
              <circle cx="229" cy="138.4" r="2" fill={C.catchlight} />
              <path d="M217 139 Q228 130.5 239 139.5" fill="none" stroke={C.hairBase} strokeWidth="3" strokeLinecap="round" />
            </>
          )}
          <path d="M181 120 Q192 114 203 118" fill="none" stroke={C.brow} strokeWidth="4" strokeLinecap="round" />
          <path d="M217 118 Q228 114 239 120" fill="none" stroke={C.brow} strokeWidth="4" strokeLinecap="round" />
          <path d="M210 146 L213 161 Q211 165 204 163" fill="none" stroke={C.skinShadow} strokeWidth="2.7" strokeLinecap="round" />
          <path d="M197 173 Q210 176 223 173 Q221 185 210 186 Q199 185 197 173 Z" fill="#5B2A22" />
          <path d="M199 174 Q210 176 221 174 L219 177 Q210 179 201 177 Z" fill="#FAF8F4" />
          <path d="M170 126 C165 104 168 83 177 72 C186 61 202 56 218 58 C234 59 247 67 254 80 C260 94 258 112 250 127 C246 122 244 114 241 107 C235 94 225 89 211 93 C202 95 195 102 186 103 C179 105 174 115 173 126 Z" fill={C.hairBase} />
          <path d="M176 74 C172 65 180 61 190 65 C187 56 201 52 216 58 C224 52 238 58 243 67 C252 65 259 74 255 85 C244 74 230 69 212 72 C195 74 184 75 176 74 Z" fill={C.hairBase} />
          <path d="M189 100 C201 94 213 88 222 87 C214 97 206 102 197 105 Z" fill={C.hairBase} />
          <path d="M171 118 L177 119 L175 135 Q173 137 171 131 Z" fill={C.hairBase} />
          <path d="M243 119 L249 118 L249 131 Q247 137 245 135 Z" fill={C.hairBase} />
        </g>
      </g>
    </>
  );
};

/**
 * Computes exact anatomical joint angles for every requested Karthik action (pure flat-vector, 420x900 viewBox).
 */
export const KarthikAction: React.FC<KarthikActionProps> = ({
  action,
  t = 0,
  className,
  style,
}) => {
  const renderBody = () => {
    switch (action) {
      case "wave":
        return <FrontWaveKarthik t={t} />;

      case "walk": {
        // Grounded natural 2-step cycle over t = 0..1 (auto-lowers hip so stance foot always meets y=855!)
        const p = t * Math.PI * 2;
        const swing = Math.sin(p);
        const nearThigh = -swing * 26;
        const farThigh = swing * 26;
        const nearKnee = Math.max(4, (Math.sin(p - 0.9) * 0.5 + 0.5) * 42);
        const farKnee = Math.max(4, (Math.sin(p + Math.PI - 0.9) * 0.5 + 0.5) * 42);
        const degToRad = (d: number) => (d * Math.PI) / 180;
        const legDrop = (th: number, kn: number) =>
          186 * Math.cos(degToRad(th)) + 166 * Math.cos(degToRad(th + kn)) + 31;
        const maxDrop = Math.max(legDrop(nearThigh, nearKnee), legDrop(farThigh, farKnee));
        const hipY = 855 - maxDrop;
        const nearShoulder = swing * 26;
        const farShoulder = -swing * 26;
        const nearElbow = -14 - Math.max(0, -swing) * 18;
        const farElbow = -14 - Math.max(0, swing) * 18;
        return (
          <ArticulatedSideBody
            hipX={210}
            hipY={hipY}
            torsoDeg={4}
            headDeg={-2 + Math.sin(p * 2) * 1.5}
            nearThighDeg={nearThigh}
            nearKneeDeg={nearKnee}
            nearFootDeg={-nearThigh - nearKnee * 0.65}
            farThighDeg={farThigh}
            farKneeDeg={farKnee}
            farFootDeg={-farThigh - farKnee * 0.65}
            nearShoulderDeg={nearShoulder}
            nearElbowDeg={nearElbow}
            farShoulderDeg={farShoulder}
            farElbowDeg={farElbow}
            blink={t > 0.72 && t < 0.8 ? 1 : 0}
          />
        );
      }

      case "jump": {
        // t = 0..0.22 anticipation crouch -> 0.22..0.76 airborne arc -> 0.76..1.0 soft landing
        // Kept cleanly within 420x900 viewBox at peak!
        const k = clamp(t, 0, 1);
        let hipY = 472;
        let torsoDeg = 0;
        let thigh = 0;
        let knee = 0;
        let shoulder = 0;
        let elbow = -10;
        let shadowScale = 1;
        let shadowOpacity = 0.16;
        if (k < 0.22) {
          const u = Math.sin((k / 0.22) * (Math.PI / 2));
          hipY = lerp(472, 560, u);
          torsoDeg = lerp(0, 18, u);
          thigh = lerp(0, -48, u);
          knee = lerp(0, 92, u);
          shoulder = lerp(0, 26, u);
          elbow = lerp(-10, -24, u);
        } else if (k < 0.76) {
          const air = (k - 0.22) / 0.54;
          const arc = Math.sin(air * Math.PI);
          hipY = 472 - arc * 56;
          torsoDeg = lerp(10, -6, arc);
          thigh = lerp(-10, -34, arc);
          knee = lerp(12, 72, arc);
          shoulder = lerp(-10, -104, arc);
          elbow = lerp(-24, -46, arc);
          shadowScale = 1 - arc * 0.4;
          shadowOpacity = 0.16 * (1 - arc * 0.62);
        } else {
          const l = (k - 0.76) / 0.24;
          const recover = Math.sin(l * Math.PI);
          hipY = 472 + recover * 70;
          torsoDeg = recover * 14;
          thigh = -recover * 42;
          knee = recover * 78;
          shoulder = recover * 16;
          elbow = -18;
        }
        return (
          <ArticulatedSideBody
            hipX={210}
            hipY={hipY}
            torsoDeg={torsoDeg}
            headDeg={-torsoDeg * 0.5}
            nearThighDeg={thigh}
            nearKneeDeg={knee}
            nearFootDeg={-(thigh + knee) * 0.75}
            farThighDeg={thigh * 0.85 - 6}
            farKneeDeg={knee * 0.9}
            farFootDeg={-(thigh * 0.85 - 6 + knee * 0.9) * 0.7}
            nearShoulderDeg={shoulder}
            nearElbowDeg={elbow}
            farShoulderDeg={shoulder * 0.92}
            farElbowDeg={elbow}
            shadowScale={shadowScale}
            shadowOpacity={shadowOpacity}
          />
        );
      }

      case "crouch": {
        const depth = clamp(t === 0 ? 1 : Math.sin(t * Math.PI), 0, 1);
        const hipY = lerp(472, 644, depth);
        const thigh = lerp(0, -62, depth);
        const knee = lerp(0, 118, depth);
        return (
          <ArticulatedSideBody
            hipX={lerp(210, 166, depth)}
            hipY={hipY}
            torsoDeg={lerp(0, 26, depth)}
            headDeg={lerp(0, -22, depth)}
            nearThighDeg={thigh}
            nearKneeDeg={knee}
            nearFootDeg={-(thigh + knee)}
            farThighDeg={thigh}
            farKneeDeg={knee}
            farFootDeg={-(thigh + knee)}
            nearShoulderDeg={lerp(0, -28, depth)}
            nearElbowDeg={lerp(-6, -46, depth)}
            farShoulderDeg={lerp(0, -24, depth)}
            farElbowDeg={lerp(-6, -42, depth)}
            shadowScale={lerp(1, 1.15, depth)}
          />
        );
      }

      case "sit": {
        // Seated squarely on bench top (y = 655): thigh horizontal (-90 deg -> knee right at y=655),
        // shin straight down (+90 deg -> ankle at y=821), foot bottom = 821+31 = 852 ≈ floor y=855!
        const breathe = Math.sin(t * Math.PI * 2) * 2;
        return (
          <ArticulatedSideBody
            hipX={142}
            hipY={656}
            torsoDeg={2}
            headDeg={2}
            nearThighDeg={-90}
            nearKneeDeg={90}
            nearFootDeg={0}
            farThighDeg={-86}
            farKneeDeg={86}
            farFootDeg={0}
            nearShoulderDeg={-24}
            nearElbowDeg={-58}
            farShoulderDeg={-20}
            farElbowDeg={-54}
            blink={t > 0.65 && t < 0.76 ? 1 : 0}
            breathe={breathe}
            showFloorShadow={false}
          />
        );
      }

      case "sleep": {
        // Horizontal peaceful sleep in its own wide 900x460 viewBox — whole body + shoes + pillow visible, arms resting flat on chest!
        const breathe = Math.sin(t * Math.PI * 2) * 2.5;
        return (
          <g transform="translate(460 245) rotate(-90) scale(0.92) translate(-210 -472)">
            <ArticulatedSideBody
              hipX={210}
              hipY={472}
              torsoDeg={0}
              headDeg={6}
              nearThighDeg={-2}
              nearKneeDeg={4}
              nearFootDeg={0}
              farThighDeg={0}
              farKneeDeg={2}
              farFootDeg={0}
              nearShoulderDeg={2}
              nearElbowDeg={-18}
              farShoulderDeg={0}
              farElbowDeg={-8}
              mouth="sleep"
              blink={1}
              showFloorShadow={false}
              breathe={breathe}
            />
          </g>
        );
      }

      case "idle":
      default: {
        const breathe = Math.sin(t * Math.PI * 2) * 3;
        return (
          <ArticulatedSideBody
            hipX={210}
            hipY={472}
            torsoDeg={0}
            headDeg={Math.sin(t * Math.PI * 2) * 1.5}
            nearShoulderDeg={Math.sin(t * Math.PI * 2) * 2.5}
            nearElbowDeg={-8}
            farShoulderDeg={-Math.sin(t * Math.PI * 2) * 2.5}
            farElbowDeg={-8}
            blink={t > 0.75 && t < 0.85 ? 1 : 0}
            breathe={breathe}
          />
        );
      }
    }
  };

  const isWide = action === "sleep";
  return (
    <svg
      viewBox={isWide ? "0 0 900 460" : "0 0 420 900"}
      width={isWide ? "900" : "420"}
      height={isWide ? "460" : "900"}
      className={className}
      style={style}
      xmlns="http://www.w3.org/2000/svg"
    >
      {renderBody()}
    </svg>
  );
};
