import { parseMelodyScore } from "./melodyScore";

const pitches = {
  a: { midi: 69, spelling: "La4" },
  b: { midi: 70, spelling: "Si♭4" },
  c: { midi: 72, spelling: "Do5" },
  d: { midi: 74, spelling: "Re5" },
  e: { midi: 76, spelling: "Mi5" },
  f: { midi: 77, spelling: "Fa5" },
  g: { midi: 79, spelling: "Sol5" },
  h: { midi: 81, spelling: "La5" },
  z: { midi: 67, spelling: "Sol4" },
  i: { midi: 71, spelling: "Do♭5" },
  n: { midi: 71, spelling: "Si4" },
};

export const kurdiEasyScores = [
  "ab ab|abA",
  "ab cb|abA",
  "ab cd|cbA",
  "ab6c6de|dc6b6A",
  "ab6c6de6f6|ed6c6ba",
  "ab6c6de6f6|g6f6e6d6c6b6a",
  "a6b6c6d6e6f6g6h6|g6f6e6d6c6b6a",
  "ab6a6b6z6a|bc6a6b6z6a",
  "a6b6ab6c6b|c6d6e6c6b6c6a",
  "e6d6ef6g6h|d6c6dc6b6a",
  "a6b6c6b6a6b6c|b6c6d6e6c6b6a",
  "ee6c6dd6b6|c6d6b6c6A",
  "ff6e6de|c6cd6ba",
  "a6ba6b6c6d|e3d6c6b6a",
  "a6cb6a6b6c|b6dc6b6c6a",
  "c3b6ab|d6c6b6c6A",
  "a3c6ba|d6c6b6c6A",
  "a6b6ab6c6b|c6de6i6n6a",
  "e3d6cd|c6d6b6c6A",
  "e6ed6c6d6e|d6de6c6b6a",
  "ac6b6a6b6c|bd6c6b6c6a",
  "ff6e6d6c6d|ee6d6c6b6a",
  "cb6a6dc6b6|ed6c6ba",
  "f6e6fe6d6e|c6d6e6c6b6c6a",
];

export const kurdiEasyMelodies = kurdiEasyScores.map((score) => parseMelodyScore(score, pitches));

export const kurdiMediumScores = [
  "ab6a6bc|dc6b6A",
  "dc6b6cd|ec6b6A",
  "a6b6ab6c6b|c6d6ec6b6a",
  "ee6d6ef|d6e6c6d6ba",
  "ecba|e6d6c6d6b6c6a",
  "a6b6a6z6a6b6c6d6|ecba",
  "ff6e6de|c6d6ec6b6a",
  "ab6a6za|bc6d6ba",
  "ab6c6de6f6|e6d6c6d6b6c6a",
  "ff6e6df|ee6d6c6b6a",
  "acec|b6c6dc6b6a",
  "e6e6e6d6e6f6g|d6d6d6e6c6b6a",
  "e6c6af6d6b|a6b6c6d6c6b6a",
  "a6ba6b6c6d6e6|c6dc6b6c6a",
  "f6fg6e6d6e|c6cd6b6c6a",
  "e3d6ce|d3c6ba",
  "a6b6cd6b3|c6de6c6b6a",
  "f6d3e6c3|d6b3c6a3",
  "f3e6de|c6dc6b6a3",
  "a6bc6d6e3|fTeTdTc6b6a",
  "fTeTdTcTdTeT|c6dc6b6c6a",
  "a6z6a6b6a6bc6|d6e6c6d6b6c6a",
  "f6fg6e6d6e|c6cd6b6z6a",
  "a6b6c6d6ed6c6|dc6b6cb6a6",
];

export const kurdiMediumMelodies = kurdiMediumScores.map((score) => parseMelodyScore(score, pitches));
