export type CharPropContext = {
  readonly held?: boolean;
  readonly swing?: number;
  readonly iso?: (x: number, y: number, z: number) => readonly [number, number];
  readonly size?: readonly [number, number, number];
};

export type CharPropDef = {
  readonly name: string;
  readonly base: readonly [number, number];
  readonly size?: readonly [number, number];
  readonly weight?: number;
  readonly hang?: boolean;
  readonly carry?: boolean;
  readonly grips?: {
    readonly near: readonly [number, number];
    readonly far: readonly [number, number];
  };
  readonly glow?: {
    readonly at: readonly [number, number];
    readonly r: number;
    readonly color: string;
    readonly strength: number;
  };
  readonly draw: (t: number, ctx?: CharPropContext) => string;
};

/**
 * CharAI box prop (Apache 2.0, https://github.com/riponcm/CharAI)
 * Supports 3D isometric projection (`ctx.iso`) for v2 characters holding it with both hands!
 */
function boxSolid(
  iso: (x: number, y: number, z: number) => readonly [number, number],
  size: readonly [number, number, number],
): string {
  const w = size[0] / 2;
  const h = size[1] / 2;
  const d = size[2] / 2;
  const P = (pts: readonly (readonly [number, number, number])[]) =>
    pts
      .map((p) =>
        iso(p[0] * d, p[1] * h, p[2] * w)
          .map((v) => Math.round(v * 10) / 10)
          .join(" "),
      )
      .join("L");
  const lw = Math.max(1.6, Math.abs(iso(0, size[1], 0)[1]) * 0.035);
  const face = (pts: readonly (readonly [number, number, number])[], fill: string) =>
    `<path d="M${P(pts)}Z" fill="${fill}" stroke="#3a2618" stroke-width="${lw.toFixed(1)}" stroke-linejoin="round"/>`;
  const tape = (pts: readonly (readonly [number, number, number])[], fill: string) =>
    `<path d="M${P(pts)}Z" fill="${fill}"/>`;
  return (
    face(
      [
        [-1, 1, -1],
        [1, 1, -1],
        [1, 1, 1],
        [-1, 1, 1],
      ],
      "#dcb67c",
    ) +
    face(
      [
        [1, 1, -1],
        [1, -1, -1],
        [1, -1, 1],
        [1, 1, 1],
      ],
      "#a87f4e",
    ) +
    face(
      [
        [-1, 1, 1],
        [1, 1, 1],
        [1, -1, 1],
        [-1, -1, 1],
      ],
      "#c49a62",
    ) +
    tape(
      [
        [-1, 1, -0.16],
        [1, 1, -0.16],
        [1, 1, 0.16],
        [-1, 1, 0.16],
      ],
      "#e8d2a4",
    ) +
    tape(
      [
        [1, 1, -0.16],
        [1, 1, 0.16],
        [1, 0.35, 0.16],
        [1, 0.35, -0.16],
      ],
      "#c9ac7c",
    ) +
    `<path d="M${P([
      [-1, 0.62, 1],
      [1, 0.62, 1],
    ])}" fill="none" stroke="#8a6a3e" stroke-width="${(lw * 0.7).toFixed(1)}"/>`
  );
}

export const boxProp: CharPropDef = {
  name: "box",
  base: [0, 20],
  size: [52, 40],
  weight: 0.6,
  hang: false,
  grips: { near: [-24, 2], far: [24, 2] },
  carry: true,
  draw(_t, ctx) {
    if (ctx?.iso && ctx.size) return boxSolid(ctx.iso, ctx.size);
    return (
      '<rect x="-26" y="-20" width="52" height="40" rx="2" fill="#c49a62" stroke="#5c4223" stroke-width="2"/>' +
      '<path d="M-26 -12L26 -12M-6 -20L-6 -12M6 -20L6 -12" stroke="#8a6a3e" stroke-width="2"/>'
    );
  },
};

/** Flickering village hand lantern prop (Apache 2.0, CharAI). */
export const lanternProp: CharPropDef = {
  name: "lantern",
  base: [0, 52],
  hang: true,
  glow: { at: [0, 31], r: 190, color: "#ffc463", strength: 0.85 },
  draw(t) {
    const r1 = (v: number) => Math.round(v * 100) / 100;
    const fl = 1 + 0.12 * Math.sin(t * 17.3) + 0.08 * Math.sin(t * 29.1 + 0.7);
    const lean = 1.5 * Math.sin(t * 6.1);
    return (
      `<path d="M-6 6C-6 -3 6 -3 6 6" fill="none" stroke="#3c3a40" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M-11 15L-6 7L6 7L11 15Z" fill="#3c3a40"/><rect x="-13" y="14" width="26" height="4" rx="1.5" fill="#6d6a72"/>` +
      `<rect x="-11" y="18" width="22" height="26" rx="3" fill="#ffe7a8" stroke="#f2c463" stroke-width="1.5"/>` +
      `<ellipse cx="${r1(lean * 0.4)}" cy="${r1(36 - 6 * fl)}" rx="${r1(4.2 * fl)}" ry="${r1(8 * fl)}" fill="#ff9f2e"/>` +
      `<ellipse cx="${r1(lean * 0.3)}" cy="${r1(37 - 4 * fl)}" rx="2.2" ry="${r1(4.5 * fl)}" fill="#fff6d0"/>` +
      `<path d="M-11 22L11 22M-11 40L11 40M0 18L0 21M-5 44L-5 18M5 44L5 18" stroke="#3c3a40" stroke-width="1.2" opacity="0.55"/>` +
      `<rect x="-14" y="44" width="28" height="5" rx="2" fill="#3c3a40"/><rect x="-10" y="49" width="20" height="3" rx="1" fill="#6d6a72"/>`
    );
  },
};

export const registerCharAIProps = (): void => {
  const g = globalThis as unknown as { CharProps?: Record<string, CharPropDef> };
  g.CharProps = {
    ...(g.CharProps ?? {}),
    box: boxProp,
    lantern: lanternProp,
  };
};
