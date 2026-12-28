export type MouthShape = "closed" | "small" | "mid" | "wide" | "smile";

export type MoodPalette = {
  readonly skyTop: string;
  readonly skyMid: string;
  readonly skyBottom: string;
  readonly cloud: string;
  readonly cloudHighlight: string;
  readonly ground: string;
  readonly groundFar: string;
  readonly foliageFar: string;
  readonly foliageNear: string;
  readonly accentLight: string;
  readonly accentGlow: string;
  readonly shadowWash: string;
  readonly starColor: string;
};

/** Warm cream daylight exterior with muted teal clouds and terracotta earth. */
export const DAY_EARTH: MoodPalette = {
  skyTop: "#E8D493",
  skyMid: "#F2E4B1",
  skyBottom: "#F7EECF",
  cloud: "#75A7AB",
  cloudHighlight: "#98C1C4",
  ground: "#9A492A",
  groundFar: "#B86B43",
  foliageFar: "#4F6B56",
  foliageNear: "#233629",
  accentLight: "#FFE7A3",
  accentGlow: "#FFD26E",
  shadowWash: "#5D2B1B",
  starColor: "#FFFFFF",
};

/** Moody monsoon / evening exterior with deep indigo sky and warm roadside lantern glow. */
export const NIGHT_RAIN: MoodPalette = {
  skyTop: "#0C1428",
  skyMid: "#141E36",
  skyBottom: "#252B4F",
  cloud: "#1D2847",
  cloudHighlight: "#2F3B63",
  ground: "#33345B",
  groundFar: "#242848",
  foliageFar: "#141B31",
  foliageNear: "#0B1020",
  accentLight: "#FFB84D",
  accentGlow: "#FF9F2E",
  shadowWash: "#080D1B",
  starColor: "#E8EEFF",
};

/** Cozy lamp-lit interior with ochre mud walls and soft warm offset shadows. */
export const WARM_INTERIOR: MoodPalette = {
  skyTop: "#6E472C",
  skyMid: "#8C5E3C",
  skyBottom: "#A3724C",
  cloud: "#734A2D",
  cloudHighlight: "#B8814D",
  ground: "#573720",
  groundFar: "#6B4529",
  foliageFar: "#4A2F1C",
  foliageNear: "#2E1C10",
  accentLight: "#E6A95A",
  accentGlow: "#FFC978",
  shadowWash: "#3D2414",
  starColor: "#FFE6B8",
};

/** Karthik's locked lineless flat-vector color tokens (zero thick black outlines). */
export const KARTHIK_COLORS = {
  skin: "#C8875B",
  skinLit: "#E2A677",
  skinShadow: "#9F623C",
  skinNightShadow: "#784C4A", // cool dusty plum-brown shift for NIGHT_RAIN scenes
  skinNightDeep: "#5A383C",
  skinDeep: "#7E4A2C",
  skinCrease: "#5C3324",
  nail: "#DFAB8A",
  blush: "#B96452",
  hair: "#191A26",
  hairHighlight: "#3A3844",
  hairStrandNight: "#4A587A", // crisp cool parallel hair-strand contour lines
  hairRim: "#7A5B3E",
  sclera: "#F3EFEA",
  scleraShade: "#CFC8D4",
  iris: "#33201B",
  irisWarm: "#693E25",
  pupil: "#100D12",
  mouthDark: "#4B211E",
  teeth: "#F5EFE6",
  tongue: "#BE5C52",
  shirt: "#E2AA34",
  shirtLit: "#F4C965",
  shirtShadow: "#B8811E",
  shirtNightDeep: "#7B5624", // cool deep ochre ribbon shadow under moonlight
  shirtFold: "#8A5E12",
  undershirt: "#222A3E",
  trousers: "#263348",
  trouserShadow: "#192232",
  bag: "#7A4B2E",
  bagLit: "#9A623C",
  bagShadow: "#4A2A1A",
  brass: "#D8AA52",
  rimWarm: "#FFD07A",
  rimCool: "#7B92C4",
} as const;
