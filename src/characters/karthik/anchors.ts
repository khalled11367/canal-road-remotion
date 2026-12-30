/**
 * Single source of truth for Karthik's turnaround joint pins.
 *
 * Every view (`Karthik.tsx` and `views.tsx`) reads shoulders, shirt hem corners,
 * and trouser waist bounds from here so a torso, sleeve, or pant leg can never
 * drift apart, poke out, or form "double shoulders" when edited later.
 */

export interface AnchorPoint {
  x: number;
  y: number;
}

export interface ViewAnchors {
  /** Base of neck where the shoulder slope begins on viewer's left / right */
  neckL: AnchorPoint;
  neckR: AnchorPoint;
  /** Exact shared shoulder pin where torso edge AND sleeve top both attach */
  shoulderL: AnchorPoint;
  shoulderR: AnchorPoint;
  /** Bottom side corners of the shirt hem before the slight curve */
  hemLeftX: number;
  hemRightX: number;
  /** Y where the shirt side edge starts curving inward at the hem */
  hemCornerY: number;
  /** Y of the bottom hem edge at the outer sides (center dips slightly lower) */
  hemEdgeY: number;
  /** Horizontal inset inside the hem edge so trouser waist corners stay tucked in */
  waistInsetL: number;
  waistInsetR: number;
  /** Vertical overlap keeping trouser top safely hidden behind the shirt hem */
  waistTuckY: number;
  /** Shared floor baseline across all 6 views */
  floorY: number;
}

export const KARTHIK_FLOOR_Y = 855;

export const KARTHIK_ANCHORS = {
  front: {
    neckL: { x: 180, y: 220 },
    neckR: { x: 240, y: 220 },
    shoulderL: { x: 144, y: 236 },
    shoulderR: { x: 276, y: 236 },
    hemLeftX: 148,
    hemRightX: 272,
    hemCornerY: 474,
    hemEdgeY: 485,
    waistInsetL: 3,
    waistInsetR: 3,
    waistTuckY: 7,
    floorY: KARTHIK_FLOOR_Y,
  },
  threeQuarter: {
    neckL: { x: 180, y: 222 },
    neckR: { x: 236, y: 222 },
    shoulderL: { x: 144, y: 235 },
    shoulderR: { x: 272, y: 236 },
    hemLeftX: 151,
    hemRightX: 271,
    hemCornerY: 474,
    hemEdgeY: 484,
    waistInsetL: 3,
    waistInsetR: 7,
    waistTuckY: 6,
    floorY: KARTHIK_FLOOR_Y,
  },
  deepThreeQuarter: {
    neckL: { x: 182, y: 222 },
    neckR: { x: 230, y: 222 },
    shoulderL: { x: 168, y: 238 },
    shoulderR: { x: 248, y: 232 },
    hemLeftX: 162,
    hemRightX: 260,
    hemCornerY: 472,
    hemEdgeY: 483,
    waistInsetL: 2,
    waistInsetR: 8,
    waistTuckY: 5,
    floorY: KARTHIK_FLOOR_Y,
  },
  side: {
    neckL: { x: 186, y: 222 },
    neckR: { x: 240, y: 226 },
    shoulderL: { x: 185, y: 260 },
    shoulderR: { x: 227, y: 270 },
    hemLeftX: 174,
    hemRightX: 254,
    hemCornerY: 468,
    hemEdgeY: 484,
    waistInsetL: 3,
    waistInsetR: 4,
    waistTuckY: 6,
    floorY: KARTHIK_FLOOR_Y,
  },
  rearThreeQuarter: {
    neckL: { x: 180, y: 220 },
    neckR: { x: 234, y: 220 },
    shoulderL: { x: 150, y: 236 },
    shoulderR: { x: 258, y: 234 },
    hemLeftX: 156,
    hemRightX: 265,
    hemCornerY: 474,
    hemEdgeY: 485,
    waistInsetL: 3,
    waistInsetR: 3,
    waistTuckY: 7,
    floorY: KARTHIK_FLOOR_Y,
  },
  back: {
    neckL: { x: 180, y: 220 },
    neckR: { x: 240, y: 220 },
    shoulderL: { x: 144, y: 236 },
    shoulderR: { x: 276, y: 236 },
    hemLeftX: 148,
    hemRightX: 272,
    hemCornerY: 474,
    hemEdgeY: 485,
    waistInsetL: 3,
    waistInsetR: 3,
    waistTuckY: 7,
    floorY: KARTHIK_FLOOR_Y,
  },
} as const satisfies Record<string, ViewAnchors>;

export interface TuckedWaist {
  topY: number;
  leftX: number;
  rightX: number;
  midX: number;
}

/**
 * Derives trouser & pelvis top bounds directly from the shirt hem so pants
 * ALWAYS start tucked inside the shirt hem (never poking out horizontally or vertically).
 */
export function getTuckedWaist(a: ViewAnchors): TuckedWaist {
  const leftX = a.hemLeftX + a.waistInsetL;
  const rightX = a.hemRightX - a.waistInsetR;
  return {
    topY: a.hemEdgeY - a.waistTuckY,
    leftX,
    rightX,
    midX: (leftX + rightX) / 2,
  };
}

/**
 * Helper to derive sleeve top attachment straight from a shared shoulder pin
 * (`dx`/`dy` = optional subtle inward overlap under torso or collar, max 1–2 px).
 */
export function pinOffset(p: AnchorPoint, dx = 0, dy = 0): AnchorPoint {
  return { x: p.x + dx, y: p.y + dy };
}
