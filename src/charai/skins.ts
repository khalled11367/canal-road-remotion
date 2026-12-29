import type { CharSkin } from "./char.esm.js";

/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A village farmer: bright red turban, white moustache, plain shirt and dhoti, and a long bamboo stick.
export const kisanSkin: CharSkin = {
  name: "kisan",
  look: "v2",
  body: { height: 1.76, weight: 0.14, shoulders: 1.05 },
  motion: { weight: 0.5, energy: 0.45, age: "adult" },
  skin: "#96603c",
  face: {
    eyes: { color: "brown", w: 0.185, h: 0.225 },
    nose: 22,
    jaw: 0.58,
    cheek: 0.88,
    smile: 0.5,
    brow: { t: 11, c: "#e4e0dc" },
    moustache: "big",
    beardColor: "#e4e0dc",
    wrinkles: true,
  },
  hair: { style: "short", color: "#d6d2cf" },
  hat: { type: "turban", color: "#d8283a", band: "#f2b63c", plain: true },
  wear: {
    top: { color: "#fbf4e0", sleeves: 1.5, length: 0.7, flare: 0.3, buttons: 2, collar: "round" },
    legs: { type: "dhoti", color: "#f1e4c6", length: 1.6, wide: 2 },
    hold: { type: "pole", color: "#c9964a" },
  },
  shoes: { style: "curl", color: "#8a4a2b", bell: "#8a4a2b" },
};

/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// The friendly tea seller: checked scarf, rolled sleeves and a steel kettle always in his hand.
export const chaiwalaSkin: CharSkin = {
  name: "chaiwala",
  look: "v2",
  body: { height: 1.7, weight: 0.16 },
  motion: { weight: 0.35, energy: 0.8, age: "adult" },
  skin: "#a86c44",
  face: {
    eyes: { color: "brown", w: 0.205, h: 0.25 },
    nose: 18,
    jaw: 0.54,
    smile: 0.9,
    brow: { t: 9, c: "#1e1620", tilt: 0.2 },
    moustache: true,
    beard: "stubble",
    beardColor: "#1e1620",
  },
  hair: { style: "quiff", color: "#1e1620" },
  wear: {
    top: { color: "#5fb3c4", sleeves: 1.3, length: 0.85, flare: 0.3, buttons: 2, cuff: true, collar: "round" },
    legs: { color: "#efe6d2", length: 1.85, wide: 0.8 },
    scarf: { color: "#d8402f", length: 1.5, stripe: "#fbf4e0" },
    hold: { type: "kettle", color: "#b9c4d0", gem: "#8f9db0" },
  },
  shoes: { style: "chappal", color: "#6b3b2c" },
};

/*! CharAI character by riponcm | https://github.com/riponcm/CharAI | CC BY 4.0: credit required, see NOTICE */
// A lively schoolgirl in a yellow kurta with a pink scarf, a long plait and jingling bangles.
export const priyaSkin: CharSkin = {
  name: "priya",
  look: "v2",
  body: { height: 1.38, weight: 0.16 },
  motion: { weight: 0.2, energy: 0.9, age: "child" },
  skin: "#c08055",
  face: {
    eyes: { color: "brown", w: 0.235, h: 0.285 },
    nose: 0,
    jaw: 0.5,
    smile: 0.9,
    brow: { t: 7, c: "#1e1620" },
    lashes: true,
    bindi: "#d8306a",
    earrings: "#f2c14e",
  },
  hair: { style: "braid", length: 2.2, color: "#1e1620", fringe: "side", tie: "#e8408a" },
  wear: {
    top: { color: "#f6b52e", sleeves: 1.25, length: 1.12, flare: 0.9, collar: "round", trim: "#e8408a", hem: "#e8408a", pattern: "dots" },
    legs: { color: "#1f9a8c", length: 1.85, wide: 1 },
    dupatta: { color: "#e8408a", trim: "#ffe08a" },
    bangles: { color: "#1f9a8c", trim: "#f2b63c" },
  },
  shoes: { style: "curl", color: "#e8408a", bell: "#f2b63c" },
};

export const CHARAI_SKINS: Readonly<Record<string, CharSkin>> = {
  kisan: kisanSkin,
  chaiwala: chaiwalaSkin,
  priya: priyaSkin,
};
