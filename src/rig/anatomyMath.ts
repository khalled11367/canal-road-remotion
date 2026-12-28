/**
 * Parametric procedural human anatomy math engine (Andrew Loomis canons + normal-envelope limbs
 * + 50/50 3-phalanx metacarpal hand chains + Catmull-Rom -> cubic Bézier SVG path conversion).
 *
 * Every coordinate is derived mathematically from head unit H — zero guessed control points.
 */

export type Vec2 = { readonly x: number; readonly y: number };

export const vAdd = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x + b.x, y: a.y + b.y });
export const vSub = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x - b.x, y: a.y - b.y });
export const vScale = (a: Vec2, s: number): Vec2 => ({ x: a.x * s, y: a.y * s });
export const vLen = (a: Vec2): number => Math.hypot(a.x, a.y);
export const vNorm = (a: Vec2): Vec2 => {
  const l = vLen(a) || 1;
  return { x: a.x / l, y: a.y / l };
};
export const vPerp = (a: Vec2): Vec2 => ({ x: -a.y, y: a.x }); // 90° left-normal in screen coords
export const vLerp = (a: Vec2, b: Vec2, t: number): Vec2 => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});
export const vRot = (a: Vec2, deg: number): Vec2 => {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return { x: a.x * c - a.y * s, y: a.x * s + a.y * c };
};

const fmt = (n: number) => n.toFixed(1);

/**
 * Converts an ordered ring of points into a C1-smooth closed or open cubic Bézier SVG path
 * using uniform Catmull-Rom spline tangents (tension ~ 1/6).
 */
export const catmullRomPath = (pts: readonly Vec2[], closed = true, tension = 1): string => {
  const n = pts.length;
  if (n < 2) return "";
  if (n === 2) return `M ${fmt(pts[0].x)} ${fmt(pts[0].y)} L ${fmt(pts[1].x)} ${fmt(pts[1].y)}`;
  const k = tension / 6;
  const at = (i: number): Vec2 => pts[(i + n) % n];

  const parts: string[] = [`M ${fmt(pts[0].x)} ${fmt(pts[0].y)}`];
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = closed ? at(i - 1) : pts[Math.max(0, i - 1)];
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = closed ? at(i + 2) : pts[Math.min(n - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) * k, y: p1.y + (p2.y - p0.y) * k };
    const c2 = { x: p2.x - (p3.x - p1.x) * k, y: p2.y - (p3.y - p1.y) * k };
    parts.push(`C ${fmt(c1.x)} ${fmt(c1.y)}, ${fmt(c2.x)} ${fmt(c2.y)}, ${fmt(p2.x)} ${fmt(p2.y)}`);
  }
  if (closed) parts.push("Z");
  return parts.join(" ");
};

export type EnvelopeStation = {
  readonly pos: Vec2;
  /** Half-width to the left of the centerline direction (positive normal side). */
  readonly rL: number;
  /** Half-width to the right of the centerline direction (negative normal side). */
  readonly rR: number;
};

/**
 * Generates a smooth closed anatomical limb silhouette from centerline stations using
 * perpendicular normal vectors + rounded semicircular start/end caps.
 */
export const buildBoneEnvelope = (
  stations: readonly EnvelopeStation[],
  capStart = true,
  capEnd = true,
  tension = 0.85,
): { readonly d: string; readonly leftPts: Vec2[]; readonly rightPts: Vec2[] } => {
  const n = stations.length;
  const leftPts: Vec2[] = [];
  const rightPts: Vec2[] = [];

  for (let i = 0; i < n; i++) {
    const prev = stations[Math.max(0, i - 1)].pos;
    const next = stations[Math.min(n - 1, i + 1)].pos;
    const dir = vNorm(vSub(next, prev));
    const nrm = vPerp(dir);
    leftPts.push(vAdd(stations[i].pos, vScale(nrm, stations[i].rL)));
    rightPts.push(vAdd(stations[i].pos, vScale(nrm, -stations[i].rR)));
  }

  const ring: Vec2[] = [...leftPts];

  if (capEnd && n >= 2) {
    const last = stations[n - 1];
    const dir = vNorm(vSub(last.pos, stations[n - 2].pos));
    const avgR = 0.5 * (last.rL + last.rR);
    ring.push(vAdd(last.pos, vScale(dir, avgR * 0.92)));
  }

  for (let i = rightPts.length - 1; i >= 0; i--) {
    ring.push(rightPts[i]);
  }

  if (capStart && n >= 2) {
    const first = stations[0];
    const dir = vNorm(vSub(first.pos, stations[1].pos));
    const avgR = 0.5 * (first.rL + first.rR);
    ring.push(vAdd(first.pos, vScale(dir, avgR * 0.88)));
  }

  return { d: catmullRomPath(ring, true, tension), leftPts, rightPts };
};

/** Generates an open single-side smooth curve along a limb edge (ideal for flush rims). */
export const buildSideStroke = (pts: readonly Vec2[], startIdx = 0, endIdx?: number): string => {
  const slice = pts.slice(startIdx, endIdx ?? pts.length);
  return catmullRomPath(slice, false, 0.85);
};

// =====================================================================
// 1. LOOMIS 7.5H BODY SKELETON (Stylized Realistic Young South Indian Male)
// =====================================================================
export type BodyView = "front" | "three-quarter" | "side";

export type LoomisBodyData = {
  readonly H: number;
  readonly landmarks: {
    readonly crown: number;
    readonly eyes: number;
    readonly chin: number;
    readonly shoulder: number;
    readonly chest: number;
    readonly waist: number;
    readonly elbow: number;
    readonly crotch: number;
    readonly wrist: number;
    readonly fingertips: number;
    readonly knee: number;
    readonly calf: number;
    readonly ankle: number;
    readonly floor: number;
  };
  readonly shoulderW: number;
  readonly chestW: number;
  readonly waistW: number;
  readonly hipW: number;
  readonly headCenter: Vec2;
  readonly pelvisCenter: Vec2;
  readonly leftArm: readonly EnvelopeStation[];
  readonly rightArm: readonly EnvelopeStation[];
  readonly leftLeg: readonly EnvelopeStation[];
  readonly rightLeg: readonly EnvelopeStation[];
  readonly torsoPts: readonly Vec2[];
};

/**
 * Computes exact Loomis 7.5H vertical map with floor strictly at y = 0.
 * Vertical landmark Y values stay identical across Front, 3/4, and Side views!
 */
export const buildLoomisBody = (H = 112, view: BodyView = "front"): LoomisBodyData => {
  const y = (hUnits: number) => -((7.5 - hUnits) * H);

  const landmarks = {
    crown: y(0.0), // -7.5 H
    eyes: y(0.5), // -7.0 H
    chin: y(1.0), // -6.5 H
    shoulder: y(1.36), // -6.14 H
    chest: y(2.0), // -5.5 H
    waist: y(2.92), // -4.58 H
    elbow: y(2.88), // upper arm ~1.52 H
    crotch: y(3.85), // midpoint of standing figure
    wrist: y(3.98), // just below crotch
    fingertips: y(4.78), // exact 0.80 H hand below wrist
    knee: y(5.65),
    calf: y(6.42),
    ankle: y(7.16),
    floor: y(7.5), // 0
  };

  // Horizontal perspective scaling (male canon: shoulders ~2.08H, hips ~1.52H)
  const wScale = view === "front" ? 1.0 : view === "three-quarter" ? 0.86 : 0.48;
  const shoulderW = 2.08 * H * wScale;
  const chestW = 1.84 * H * wScale;
  const waistW = 1.62 * H * wScale; // straighter casual men's shirt (no hourglass pinch!)
  const hipW = 1.54 * H * wScale;

  const pelvisCenter: Vec2 = { x: 0, y: y(3.55) };

  const makeArm = (
    sh: Vec2,
    el: Vec2,
    wr: Vec2,
    isLeftViewer: boolean,
  ): EnvelopeStation[] => {
    const u1 = vLerp(sh, el, 0.25);
    const u2 = vLerp(sh, el, 0.56);
    const f1 = vLerp(el, wr, 0.26);
    const f2 = vLerp(el, wr, 0.65);
    // vPerp((0, +1)) = (-1, 0) = viewer's LEFT (-X). Outer deltoid/forearm swell stays outside!
    const swap = (outer: number, inner: number) =>
      isLeftViewer ? { rL: outer, rR: inner } : { rL: inner, rR: outer };
    return [
      { pos: sh, ...swap(0.24 * H, 0.21 * H) },
      { pos: u1, ...swap(0.24 * H, 0.2 * H) },
      { pos: u2, ...swap(0.21 * H, 0.19 * H) },
      { pos: el, ...swap(0.18 * H, 0.17 * H) },
      { pos: f1, ...swap(0.20 * H, 0.18 * H) },
      { pos: f2, ...swap(0.155 * H, 0.145 * H) },
      { pos: wr, ...swap(0.125 * H, 0.12 * H) },
    ];
  };

  // Fuller athletic outer calf curve below knees so front/3-4 legs aren't stovepipes
  const makeLeg = (
    hip: Vec2,
    knee: Vec2,
    ankle: Vec2,
    isLeftViewer: boolean,
  ): EnvelopeStation[] => {
    const t1 = vLerp(hip, knee, 0.28);
    const t2 = vLerp(hip, knee, 0.65);
    const c1 = vLerp(knee, ankle, 0.28);
    const c2 = vLerp(knee, ankle, 0.68);
    const swap = (outer: number, inner: number) =>
      isLeftViewer ? { rL: outer, rR: inner } : { rL: inner, rR: outer };
    return [
      { pos: hip, ...swap(0.35 * H, 0.31 * H) },
      { pos: t1, ...swap(0.345 * H, 0.295 * H) },
      { pos: t2, ...swap(0.275 * H, 0.24 * H) },
      { pos: knee, ...swap(0.215 * H, 0.205 * H) },
      { pos: c1, ...swap(0.258 * H, 0.218 * H) }, // stronger outer gastrocnemius silhouette!
      { pos: c2, ...swap(0.172 * H, 0.152 * H) },
      { pos: ankle, ...swap(0.132 * H, 0.128 * H) },
    ];
  };

  if (view === "front") {
    // Subtle relaxed contrapposto: tiny weight shift onto viewer-left leg + gentle uneven shoulder relax!
    const shL: Vec2 = { x: -shoulderW * 0.43, y: landmarks.shoulder + 0.14 * H };
    const shR: Vec2 = { x: shoulderW * 0.43, y: landmarks.shoulder + 0.1 * H };
    const elL: Vec2 = { x: -shoulderW * 0.5, y: landmarks.elbow + 0.02 * H };
    const elR: Vec2 = { x: shoulderW * 0.52, y: landmarks.elbow - 0.03 * H };
    const wrL: Vec2 = { x: -shoulderW * 0.53, y: landmarks.wrist + 0.02 * H };
    const wrR: Vec2 = { x: shoulderW * 0.57, y: landmarks.wrist - 0.04 * H };

    // Weight on viewer-left leg (straighter vertical support); viewer-right leg relaxed slightly wider!
    const hipL: Vec2 = { x: -hipW * 0.24, y: y(3.62) };
    const hipR: Vec2 = { x: hipW * 0.28, y: y(3.66) };
    const knL: Vec2 = { x: -hipW * 0.24, y: landmarks.knee };
    const knR: Vec2 = { x: hipW * 0.34, y: landmarks.knee + 0.02 * H };
    const akL: Vec2 = { x: -hipW * 0.25, y: landmarks.ankle };
    const akR: Vec2 = { x: hipW * 0.38, y: landmarks.ankle };

    // Casual men's drape with subtle natural shoulder/hem counter-tilt (kills stiff soldier symmetry!)
    const torsoPts: Vec2[] = [
      { x: -0.22 * H, y: y(1.22) },
      { x: -shoulderW * 0.36, y: landmarks.shoulder + 0.06 * H },
      { x: -chestW * 0.46, y: landmarks.chest + 0.02 * H },
      { x: -waistW * 0.47, y: landmarks.waist },
      { x: -hipW * 0.49, y: y(3.67) },
      { x: 0.02 * H, y: y(3.71) },
      { x: hipW * 0.51, y: y(3.7) },
      { x: waistW * 0.49, y: landmarks.waist + 0.02 * H },
      { x: chestW * 0.47, y: landmarks.chest - 0.02 * H },
      { x: shoulderW * 0.36, y: landmarks.shoulder + 0.02 * H },
      { x: 0.22 * H, y: y(1.2) },
    ];

    return {
      H,
      landmarks,
      shoulderW,
      chestW,
      waistW,
      hipW,
      headCenter: { x: -0.02 * H, y: y(0.5) },
      pelvisCenter: { x: 0.02 * H, y: y(3.55) },
      leftArm: makeArm(shL, elL, wrL, true),
      rightArm: makeArm(shR, elR, wrR, false),
      leftLeg: makeLeg(hipL, knL, akL, true),
      rightLeg: makeLeg(hipR, knR, akR, false),
      torsoPts,
    };
  }

  if (view === "three-quarter") {
    // Relaxed 3/4 stance: weight on front leg, subtle natural elbow swing, far leg stepped slightly back!
    const shL: Vec2 = { x: -shoulderW * 0.44, y: landmarks.shoulder + 0.14 * H };
    const shR: Vec2 = { x: shoulderW * 0.35, y: landmarks.shoulder + 0.12 * H };
    const elL: Vec2 = { x: -shoulderW * 0.54, y: landmarks.elbow + 0.01 * H };
    const elR: Vec2 = { x: shoulderW * 0.46, y: landmarks.elbow - 0.05 * H };
    const wrL: Vec2 = { x: -shoulderW * 0.41, y: landmarks.wrist + 0.01 * H };
    const wrR: Vec2 = { x: shoulderW * 0.53, y: landmarks.wrist - 0.06 * H };

    const hipL: Vec2 = { x: -hipW * 0.24, y: y(3.62) };
    const hipR: Vec2 = { x: hipW * 0.24, y: y(3.64) };
    const knL: Vec2 = { x: -hipW * 0.18, y: landmarks.knee };
    const knR: Vec2 = { x: hipW * 0.35, y: landmarks.knee - 0.01 * H };
    const akL: Vec2 = { x: -hipW * 0.24, y: landmarks.ankle };
    const akR: Vec2 = { x: hipW * 0.28, y: landmarks.ankle - 0.07 * H };

    // Slightly compressed far-right chest/hip plane for true 3/4 perspective volume!
    const torsoPts: Vec2[] = [
      { x: -0.22 * H, y: y(1.22) },
      { x: -shoulderW * 0.38, y: landmarks.shoulder + 0.06 * H },
      { x: -chestW * 0.46, y: landmarks.chest + 0.01 * H },
      { x: -waistW * 0.47, y: landmarks.waist },
      { x: -hipW * 0.48, y: y(3.67) },
      { x: 0.12 * H, y: y(3.71) },
      { x: hipW * 0.44, y: y(3.66) },
      { x: waistW * 0.43, y: landmarks.waist },
      { x: chestW * 0.42, y: landmarks.chest - 0.01 * H },
      { x: shoulderW * 0.32, y: landmarks.shoulder + 0.05 * H },
      { x: 0.18 * H, y: y(1.23) },
    ];

    return {
      H,
      landmarks,
      shoulderW,
      chestW,
      waistW,
      hipW,
      headCenter: { x: 0.06 * H, y: y(0.5) },
      pelvisCenter,
      leftArm: makeArm(shL, elL, wrL, true),
      rightArm: makeArm(shR, elR, wrR, false),
      leftLeg: makeLeg(hipL, knL, akL, true),
      rightLeg: makeLeg(hipR, knR, akR, false),
      torsoPts,
    };
  }

  // SIDE PROFILE: true relaxed human S-curve (pelvis forward, upper back relaxed back, fuller pectoral chest,
  // head gently balanced forward, near arm cleanly separated in front of rear hip satchel!).
  const shN: Vec2 = { x: -0.06 * H, y: landmarks.shoulder + 0.14 * H };
  const elN: Vec2 = { x: -0.1 * H, y: landmarks.elbow };
  const wrN: Vec2 = { x: 0.04 * H, y: landmarks.wrist };

  const hipN: Vec2 = { x: 0.02 * H, y: y(3.62) };
  const knN: Vec2 = { x: 0.08 * H, y: landmarks.knee };
  const akN: Vec2 = { x: -0.04 * H, y: landmarks.ankle };

  const hipF: Vec2 = { x: 0.0, y: y(3.62) };
  const knF: Vec2 = { x: 0.06 * H, y: landmarks.knee - 0.02 * H };
  const akF: Vec2 = { x: -0.14 * H, y: landmarks.ankle - 0.04 * H }; // back shoe steps neatly behind heel!

  // Gastrocnemius calf bulges BACK (-X = leftPts), shin stays flatter (+X = rightPts)
  const makeSideLeg = (hip: Vec2, knee: Vec2, ankle: Vec2): EnvelopeStation[] => [
    { pos: hip, rL: 0.34 * H, rR: 0.34 * H },
    { pos: vLerp(hip, knee, 0.28), rL: 0.33 * H, rR: 0.31 * H },
    { pos: vLerp(hip, knee, 0.65), rL: 0.25 * H, rR: 0.26 * H },
    { pos: knee, rL: 0.2 * H, rR: 0.22 * H },
    { pos: vLerp(knee, ankle, 0.28), rL: 0.275 * H, rR: 0.175 * H },
    { pos: vLerp(knee, ankle, 0.68), rL: 0.172 * H, rR: 0.14 * H },
    { pos: ankle, rL: 0.132 * H, rR: 0.125 * H },
  ];

  // Authentic relaxed S-curve torso: fuller chest (+0.48 H), relaxed upper back (-0.38 H), gentle lumbar dip!
  const torsoPts: Vec2[] = [
    { x: -0.16 * H, y: y(1.24) },
    { x: -0.34 * H, y: y(1.6) },
    { x: -0.39 * H, y: landmarks.chest }, // thoracic apex resting naturally back
    { x: -0.26 * H, y: landmarks.waist }, // natural gentle lumbar inward curve
    { x: -0.33 * H, y: y(3.66) }, // subtle glute drape
    { x: 0.04 * H, y: y(3.71) },
    { x: 0.34 * H, y: y(3.66) }, // pelvis subtly forward over heels
    { x: 0.31 * H, y: landmarks.waist + 0.04 * H },
    { x: 0.43 * H, y: landmarks.chest - 0.02 * H }, // subtle natural athletic chest drape (not pointy!)
    { x: 0.25 * H, y: landmarks.shoulder + 0.14 * H },
    { x: 0.08 * H, y: y(1.26) },
  ];

  return {
    H,
    landmarks,
    shoulderW,
    chestW,
    waistW,
    hipW,
    headCenter: { x: 0.08 * H, y: y(0.5) },
    pelvisCenter,
    leftArm: makeArm(shN, elN, wrN, true),
    rightArm: makeArm(shN, elN, wrN, false),
    leftLeg: makeSideLeg(hipN, knN, akN),
    rightLeg: makeSideLeg(hipF, knF, akF),
    torsoPts,
  };
};

// =====================================================================
// 2. LOOMIS HEAD CONSTRUCTION (Sphere + Side-Plane Slice + Rule of Thirds)
// =====================================================================
export type LoomisHeadData = {
  readonly H: number;
  readonly sphereCenter: Vec2;
  readonly sphereR: number;
  readonly sideSlice: { readonly cx: number; readonly cy: number; readonly rx: number; readonly ry: number } | null;
  readonly hairlineY: number;
  readonly browY: number;
  readonly eyeY: number;
  readonly noseBaseY: number;
  readonly mouthY: number;
  readonly chinY: number;
  readonly facePath: string;
  readonly centerLineX: number;
  readonly earCenter: Vec2;
  readonly earR: { readonly rx: number; readonly ry: number };
  readonly leftEye: { readonly cx: number; readonly cy: number; readonly rx: number; readonly ry: number } | null;
  readonly rightEye: { readonly cx: number; readonly cy: number; readonly rx: number; readonly ry: number } | null;
  readonly noseTip: Vec2;
  readonly browL: readonly [Vec2, Vec2, Vec2] | null;
  readonly browR: readonly [Vec2, Vec2, Vec2] | null;
  readonly mouthCenter: Vec2;
};

/**
 * Projects a Loomis head at Front (0°), 3/4 (~30°), or Side (90°) strictly keeping vertical
 * thirds equal (Hairline -> Brow -> Nose Base -> Chin) across every single angle.
 */
export const buildLoomisHead = (H = 112, view: BodyView = "front"): LoomisHeadData => {
  const sphereR = H * 0.43;
  const sphereCenter: Vec2 = { x: 0, y: -0.07 * H };

  const third = H * 0.255;
  const chinY = 0.5 * H;
  const noseBaseY = chinY - third;
  const browY = noseBaseY - third;
  const hairlineY = browY - third;
  const eyeY = browY + H * 0.088;
  const mouthY = noseBaseY + third * 0.36;

  // 5-eye-width rule on full front width (~0.76 H) — warmer almond eyes closer to Shot01!
  const headHalfW = H * 0.38;
  const eyeW = (headHalfW * 2) / 4.8;
  const eyeRy = eyeW * 0.48; // softer almond aspect (less bug-eyed!)

  if (view === "front") {
    const facePts: Vec2[] = [
      { x: 0, y: hairlineY - 0.14 * H },
      { x: headHalfW * 0.88, y: hairlineY },
      { x: headHalfW, y: browY },
      { x: headHalfW * 0.96, y: noseBaseY - 0.04 * H },
      { x: headHalfW * 0.72, y: mouthY + 0.02 * H },
      { x: headHalfW * 0.32, y: chinY - 0.02 * H },
      { x: 0, y: chinY },
      { x: -headHalfW * 0.32, y: chinY - 0.02 * H },
      { x: -headHalfW * 0.72, y: mouthY + 0.02 * H },
      { x: -headHalfW * 0.96, y: noseBaseY - 0.04 * H },
      { x: -headHalfW, y: browY },
      { x: -headHalfW * 0.88, y: hairlineY },
    ];
    return {
      H,
      sphereCenter,
      sphereR,
      sideSlice: null,
      hairlineY,
      browY,
      eyeY,
      noseBaseY,
      mouthY,
      chinY,
      facePath: catmullRomPath(facePts, true, 0.9),
      centerLineX: 0,
      earCenter: { x: -headHalfW * 1.0, y: (browY + noseBaseY) * 0.52 },
      earR: { rx: 0.068 * H, ry: (noseBaseY - browY) * 0.48 },
      leftEye: { cx: -eyeW * 0.94, cy: eyeY, rx: eyeW * 0.54, ry: eyeRy },
      rightEye: { cx: eyeW * 0.94, cy: eyeY, rx: eyeW * 0.54, ry: eyeRy },
      noseTip: { x: 0, y: noseBaseY - 0.02 * H },
      browL: [
        { x: -eyeW * 1.48, y: browY + 0.006 * H },
        { x: -eyeW * 0.94, y: browY - 0.036 * H },
        { x: -eyeW * 0.38, y: browY + 0.004 * H },
      ],
      browR: [
        { x: eyeW * 0.38, y: browY + 0.004 * H },
        { x: eyeW * 0.94, y: browY - 0.036 * H },
        { x: eyeW * 1.48, y: browY + 0.006 * H },
      ],
      mouthCenter: { x: 0, y: mouthY },
    };
  }

  if (view === "three-quarter") {
    const cx = headHalfW * 0.44;
    const earX = -headHalfW * 0.88;
    const sideSlice = {
      cx: -headHalfW * 0.56,
      cy: sphereCenter.y + 0.02 * H,
      rx: sphereR * 0.34,
      ry: sphereR * 0.66,
    };
    const facePts: Vec2[] = [
      { x: 0.04 * H, y: hairlineY - 0.14 * H },
      { x: headHalfW * 0.84, y: hairlineY + 0.01 * H },
      { x: headHalfW * 0.9, y: browY },
      { x: headHalfW * 0.88, y: noseBaseY - 0.04 * H }, // trimmer far cheek (no chipmunk puff!)
      { x: headHalfW * 0.76, y: mouthY + 0.02 * H },
      { x: cx + 0.06 * H, y: chinY - 0.02 * H },
      { x: cx - 0.06 * H, y: chinY },
      { x: -headHalfW * 0.42, y: mouthY + 0.06 * H },
      { x: -headHalfW * 0.8, y: noseBaseY },
      { x: -headHalfW * 0.84, y: browY + 0.04 * H },
      { x: -headHalfW * 0.72, y: hairlineY + 0.02 * H },
    ];
    return {
      H,
      sphereCenter,
      sphereR,
      sideSlice,
      hairlineY,
      browY,
      eyeY,
      noseBaseY,
      mouthY,
      chinY,
      facePath: catmullRomPath(facePts, true, 0.9),
      centerLineX: cx,
      earCenter: { x: earX, y: (browY + noseBaseY) * 0.52 },
      earR: { rx: 0.07 * H, ry: (noseBaseY - browY) * 0.48 },
      leftEye: { cx: cx - eyeW * 0.88, cy: eyeY, rx: eyeW * 0.54, ry: eyeRy },
      rightEye: { cx: cx + eyeW * 0.66, cy: eyeY - 0.01 * H, rx: eyeW * 0.38, ry: eyeRy * 0.94 },
      noseTip: { x: cx + 0.075 * H, y: noseBaseY - 0.02 * H },
      browL: [
        { x: cx - eyeW * 1.44, y: browY + 0.008 * H },
        { x: cx - eyeW * 0.88, y: browY - 0.036 * H },
        { x: cx - eyeW * 0.3, y: browY + 0.002 * H },
      ],
      browR: [
        { x: cx + eyeW * 0.3, y: browY + 0.002 * H },
        { x: cx + eyeW * 0.7, y: browY - 0.032 * H },
        { x: cx + eyeW * 1.06, y: browY + 0.01 * H },
      ],
      mouthCenter: { x: cx - 0.01 * H, y: mouthY },
    };
  }

  // SIDE PROFILE: fuller rounded occipital skull + clean balanced profile
  const sideSlice = {
    cx: -0.08 * H,
    cy: sphereCenter.y + 0.02 * H,
    rx: sphereR * 0.62,
    ry: sphereR * 0.66,
  };
  const facePts: Vec2[] = [
    { x: -0.1 * H, y: hairlineY - 0.14 * H },
    { x: 0.24 * H, y: hairlineY + 0.01 * H },
    { x: 0.3 * H, y: browY - 0.015 * H },
    { x: 0.28 * H, y: browY + 0.06 * H },
    { x: 0.39 * H, y: noseBaseY - 0.03 * H },
    { x: 0.315 * H, y: noseBaseY + 0.02 * H },
    { x: 0.335 * H, y: mouthY - 0.025 * H },
    { x: 0.305 * H, y: mouthY + 0.008 * H },
    { x: 0.325 * H, y: mouthY + 0.042 * H },
    { x: 0.288 * H, y: mouthY + 0.095 * H },
    { x: 0.32 * H, y: chinY - 0.06 * H },
    { x: 0.21 * H, y: chinY },
    { x: -0.05 * H, y: chinY - 0.06 * H },
    { x: -0.2 * H, y: noseBaseY - 0.02 * H },
    { x: -0.38 * H, y: browY },
    { x: -0.38 * H, y: hairlineY + 0.02 * H },
  ];
  return {
    H,
    sphereCenter,
    sphereR,
    sideSlice,
    hairlineY,
    browY,
    eyeY,
    noseBaseY,
    mouthY,
    chinY,
    facePath: catmullRomPath(facePts, true, 0.72),
    centerLineX: 0.3 * H,
    earCenter: { x: -0.13 * H, y: (browY + noseBaseY) * 0.52 },
    earR: { rx: 0.07 * H, ry: (noseBaseY - browY) * 0.48 },
    leftEye: { cx: 0.235 * H, cy: eyeY, rx: eyeW * 0.4, ry: eyeRy * 0.9 },
    rightEye: null,
    noseTip: { x: 0.39 * H, y: noseBaseY - 0.03 * H },
    browL: [
      { x: 0.14 * H, y: browY + 0.012 * H },
      { x: 0.23 * H, y: browY - 0.024 * H },
      { x: 0.315 * H, y: browY + 0.008 * H },
    ],
    browR: null,
    mouthCenter: { x: 0.305 * H, y: mouthY + 0.008 * H },
  };
};

// =====================================================================
// 3. HAND & PALM ANATOMY (50/50 Golden Rule + Metacarpals + 3-Phalanx Chains)
// =====================================================================
export type FingerChain = {
  readonly name: "index" | "middle" | "ring" | "pinky" | "thumb";
  readonly cmc: Vec2;
  readonly mcp: Vec2;
  readonly pip: Vec2;
  readonly dip: Vec2;
  readonly tip: Vec2;
  readonly baseR: number;
  readonly d: string;
  readonly leftPts: Vec2[];
  readonly rightPts: Vec2[];
};

export type HandSkeletonData = {
  readonly palmPath: string;
  readonly thenarPath: string;
  readonly webbingPath: string;
  readonly thumbWebPath: string;
  readonly hypothenarShadowPath: string;
  readonly wristW: number;
  readonly palmLen: number;
  readonly thumbSide: 1 | -1;
  readonly knuckleArchPts: readonly Vec2[];
  readonly fingers: readonly FingerChain[];
};

/**
 * Generates an anatomically accurate open hand using the Golden 50/50 rule.
 *   thumbSide = +1 -> right hand PALM facing viewer (thumb on +X RIGHT)
 *   thumbSide = -1 -> SAME right hand BACK (dorsal) facing viewer (thumb on -X LEFT!)
 *
 * Includes level flat wrist stem, broad fleshy thumb-index web scoop, curved hypothenar
 * shadow pad, subtle PIP/DIP joint swells, and organic inward-curving thumb.
 */
export const buildHandSkeleton = (
  totalLen = 214,
  splayDeg = 0.72,
  thumbSide: 1 | -1 = 1,
): HandSkeletonData => {
  const s = thumbSide;
  const px = (x: number) => x * s;

  const palmLen = totalLen * 0.5;
  const midLen = totalLen * 0.5;
  const wristW = palmLen * 0.62;
  const knuckleW = palmLen * 0.9;

  const carpal: Vec2 = { x: 0, y: palmLen * 0.08 };

  const mcpIndex: Vec2 = { x: px(knuckleW * 0.32), y: palmLen * 0.98 };
  const mcpMiddle: Vec2 = { x: px(knuckleW * 0.08), y: palmLen * 1.01 };
  const mcpRing: Vec2 = { x: px(-knuckleW * 0.16), y: palmLen * 0.96 };
  const mcpPinky: Vec2 = { x: px(-knuckleW * 0.36), y: palmLen * 0.87 };

  const makeFinger = (
    name: "index" | "middle" | "ring" | "pinky",
    cmc: Vec2,
    mcp: Vec2,
    length: number,
    baseAngleDeg: number,
    baseR: number,
  ): FingerChain => {
    const p1 = (length * 1.0) / 2.15;
    const p2 = (length * 0.65) / 2.15;
    const p3 = (length * 0.5) / 2.15;

    const ang = baseAngleDeg * s;
    const dir0 = vRot({ x: 0, y: 1 }, ang);
    const pip = vAdd(mcp, vScale(dir0, p1));
    const dip = vAdd(pip, vScale(vRot({ x: 0, y: 1 }, ang * 0.82), p2));
    const tip = vAdd(dip, vScale(vRot({ x: 0, y: 1 }, ang * 0.66), p3));

    // Slight realistic joint bulge at MCP & PIP, slimmer shaft midpoint, rounded pad tip!
    const midP1 = vLerp(mcp, pip, 0.52);
    const midP2 = vLerp(pip, dip, 0.52);
    const env = buildBoneEnvelope(
      [
        { pos: vAdd(mcp, vScale(dir0, -baseR * 0.7)), rL: baseR * 1.07, rR: baseR * 1.07 },
        { pos: midP1, rL: baseR * 0.96, rR: baseR * 0.96 },
        { pos: pip, rL: baseR * 0.99, rR: baseR * 0.99 }, // subtle PIP knuckle swell
        { pos: midP2, rL: baseR * 0.85, rR: baseR * 0.85 },
        { pos: dip, rL: baseR * 0.87, rR: baseR * 0.87 }, // subtle DIP swell
        { pos: tip, rL: baseR * 0.7, rR: baseR * 0.7 },
      ],
      true,
      true,
      0.88,
    );
    return { name, cmc, mcp, pip, dip, tip, baseR, ...env };
  };

  const indexF = makeFinger("index", { x: px(wristW * 0.18), y: palmLen * 0.1 }, mcpIndex, midLen * 0.9, -7.2 * splayDeg, palmLen * 0.112);
  const middleF = makeFinger("middle", { x: px(wristW * 0.04), y: palmLen * 0.08 }, mcpMiddle, midLen * 1.0, -0.8 * splayDeg, palmLen * 0.116);
  const ringF = makeFinger("ring", { x: px(-wristW * 0.1), y: palmLen * 0.1 }, mcpRing, midLen * 0.94, 5.2 * splayDeg, palmLen * 0.108);
  const pinkyF = makeFinger("pinky", { x: px(-wristW * 0.24), y: palmLen * 0.14 }, mcpPinky, midLen * 0.76, 10.5 * splayDeg, palmLen * 0.095);

  // Relaxed open thumb (~35–40° off palm — no downward hook!)
  const thumbCmc: Vec2 = { x: px(wristW * 0.26), y: palmLen * 0.12 };
  const thumbMcp: Vec2 = { x: px(knuckleW * 0.62), y: palmLen * 0.44 };
  const thumbIp: Vec2 = { x: px(knuckleW * 0.84), y: palmLen * 0.66 };
  const thumbTip: Vec2 = { x: px(knuckleW * 0.96), y: palmLen * 0.86 };

  const thumbEnv = buildBoneEnvelope(
    [
      { pos: thumbCmc, rL: palmLen * 0.18, rR: palmLen * 0.19 },
      { pos: thumbMcp, rL: palmLen * 0.148, rR: palmLen * 0.142 },
      { pos: thumbIp, rL: palmLen * 0.122, rR: palmLen * 0.114 },
      { pos: thumbTip, rL: palmLen * 0.095, rR: palmLen * 0.092 },
    ],
    true,
    true,
    0.88,
  );
  const thumb: FingerChain = {
    name: "thumb",
    cmc: thumbCmc,
    mcp: thumbMcp,
    pip: thumbIp,
    dip: thumbIp,
    tip: thumbTip,
    baseR: palmLen * 0.12,
    ...thumbEnv,
  };

  // Level, symmetric wrist stem (-0.15 * palmLen) joining smoothly to forearm!
  const palmPts: Vec2[] = [
    { x: px(-wristW * 0.5), y: -palmLen * 0.15 },
    { x: px(wristW * 0.5), y: -palmLen * 0.15 },
    { x: px(wristW * 0.54), y: palmLen * 0.16 },
    { x: px(knuckleW * 0.56), y: palmLen * 0.48 },
    { x: px(knuckleW * 0.46), y: palmLen * 0.94 },
    mcpIndex,
    mcpMiddle,
    mcpRing,
    mcpPinky,
    { x: px(-knuckleW * 0.49), y: palmLen * 0.78 },
    { x: px(-knuckleW * 0.5), y: palmLen * 0.42 },
  ];

  // Fleshy rounded webbing scoop connecting thumb base seamlessly to index radial side (no sharp V!)
  const thumbWebPts: Vec2[] = [
    { x: px(knuckleW * 0.36), y: palmLen * 0.62 },
    { x: px(knuckleW * 0.56), y: palmLen * 0.48 },
    { x: px(knuckleW * 0.64), y: palmLen * 0.68 },
    { x: px(knuckleW * 0.54), y: palmLen * 0.74 },
    { x: px(knuckleW * 0.43), y: palmLen * 0.9 },
    { x: px(knuckleW * 0.3), y: palmLen * 0.86 },
  ];

  const webbingPts: Vec2[] = [
    { x: px(knuckleW * 0.44), y: palmLen * 0.88 },
    { x: px(knuckleW * 0.45), y: palmLen * 1.1 },
    { x: px(knuckleW * 0.19), y: palmLen * 1.12 },
    { x: px(knuckleW * -0.06), y: palmLen * 1.11 },
    { x: px(knuckleW * -0.28), y: palmLen * 1.04 },
    { x: px(knuckleW * -0.45), y: palmLen * 0.95 },
    { x: px(knuckleW * -0.44), y: palmLen * 0.78 },
  ];

  // Rounded teardrop thenar eminence (thumb muscle pad)
  const thenarPts: Vec2[] = [
    { x: px(wristW * 0.08), y: palmLen * 0.04 },
    { x: px(wristW * 0.52), y: palmLen * 0.16 },
    { x: px(knuckleW * 0.6), y: palmLen * 0.46 },
    { x: px(knuckleW * 0.38), y: palmLen * 0.74 },
    { x: px(wristW * 0.04), y: palmLen * 0.66 },
    { x: px(carpal.x), y: palmLen * 0.38 },
  ];

  // Organic curved hypothenar pad shadow wrapping gently around pinky edge (NO ruler stripe!)
  const hypoPts: Vec2[] = [
    { x: px(-wristW * 0.52), y: -palmLen * 0.16 },
    { x: px(-wristW * 0.24), y: -palmLen * 0.16 },
    { x: px(-wristW * 0.16), y: palmLen * 0.22 },
    { x: px(-wristW * 0.28), y: palmLen * 0.56 },
    { x: px(-knuckleW * 0.34), y: palmLen * 0.92 },
    { x: px(-knuckleW * 0.52), y: palmLen * 0.8 },
    { x: px(-knuckleW * 0.54), y: palmLen * 0.38 },
  ];

  return {
    palmPath: catmullRomPath(palmPts, true, 0.78),
    thenarPath: catmullRomPath(thenarPts, true, 0.85),
    webbingPath: catmullRomPath(webbingPts, true, 0.75),
    thumbWebPath: catmullRomPath(thumbWebPts, true, 0.85),
    hypothenarShadowPath: catmullRomPath(hypoPts, true, 0.85),
    wristW,
    palmLen,
    thumbSide: s,
    knuckleArchPts: [mcpPinky, mcpRing, mcpMiddle, mcpIndex],
    fingers: [thumb, indexF, middleF, ringF, pinkyF],
  };
};
