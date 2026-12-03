import type { BasicRhythm } from "./basicRhythms";

// Digits count sixteenths. T is a triplet of three eighths in one quarter-note beat.
const easyPatterns = [
  "22 222", "222 22", "4 6", "6 4", "22 6", "222 4", "4 222",
  "211 222", "222 211", "112 222", "222 112", "1111 222", "222 1111",
  "121 222", "222 121", "31 222", "222 31", "13 222", "222 13",
  "T 222", "222 T",
];
const sevenEightEasyPatterns = [
  "22 22 222", "22 222 22", "222 22 22", "4 4 222", "4 222 4", "222 4 4",
  "4 4 6", "4 6 4", "6 4 4",
  "22 211 222", "211 22 222", "222 211 22", "222 22 211",
  "22 112 222", "112 22 222", "222 112 22", "222 22 112",
  "22 1111 222", "1111 22 222", "222 1111 22", "222 22 1111",
  "22 121 222", "121 22 222", "222 121 22", "222 22 121",
  "22 31 222", "31 22 222", "222 31 22", "222 22 31",
  "22 13 222", "13 22 222", "222 13 22", "222 22 13",
  "22 T 222", "T 22 222", "222 T 22", "222 22 T",
];

const sevenEightMediumPatterns = [
 "22 211 2112;22 211 21111",
 "211 22 2112;211 22 21111",
 "2112 211 22;21111 211 22",
 "2112 22 211;21111 22 211",
 "22 112 1122;22 112 11211",
 "112 22 1122;112 22 11211",
 "1122 112 22;11211 112 22",
 "1122 22 112;11211 22 112",
 "22 1111 11112;22 1111 111111",
 "1111 22 11112;1111 22 111111",
 "11112 1111 22;111111 1111 22",
 "11112 22 1111;111111 22 1111",
 "22 121 1212;22 121 12111",
 "121 22 1212;121 22 12111",
 "1212 121 22;12111 121 22",
 "1212 22 121;12111 22 121",
 "22 31 312;22 31 3111",
 "31 22 312;31 22 3111",
 "312 31 22;3111 31 22",
 "312 22 31;3111 22 31",
 "22 13 132;22 13 1311",
 "13 22 132;13 22 1311",
 "132 13 22;1311 13 22",
 "132 22 13;1311 22 13",
 "22 T T 2;22 T T 11",
 "T 22 T 2;T 22 T 11",
 "T 2 T 22;T 11 T 22",
 "T 22 2 T;T 11 22 T",
];

const nineEightEasyPatterns = [
 "22 22 22 222;22 22 22 222",
 "222 22 22 22;222 22 22 22",
 "22 222 22 22;22 222 22 22",
 "22 22 222 22;22 22 222 22",
 "4 4 4 6;4 4 4 6",
 "6 4 4 4;6 4 4 4",
 "4 6 4 4;4 6 4 4",
 "4 4 6 4;4 4 6 4",
 "22 211 22 211 2;22 211 22 21111",
 "22 22 211 211 2;22 22 211 21111",
 "211 22 22 211 2;211 22 22 21111",
 "211 22 211 222;211 22 211 21111",
 "211 2 22 22 211;22 211 22 2112",
 "112 22 211 222;112 22 211 222",
 "22 22 31 312;22 22 13 132",
 "121 31 13 222;211 211 31 13 2",
 "T 22 T 2112;T 22 T 21111",
 "31 121 13 2112;31 121 13 21111",
 "22 1111 13 21111;22 1111 13 21111",
 "211 1111 121 2112;211 121 121 11112",
];

const nineEightMediumPatterns = [
 "22 22 22 222;211 211 211 211 2",
 "112 112 112 112 2;1111 1111 1111 1111 2",
 "121 121 121 121 2;31 31 31 31 2",
 "13 13 13 13 2;T T T T 2",
 "4 22 4 211 2;4 112 4 1111 2",
 "4 121 4 211 2;4 13 4 T 2",
 "22 211 22 112 2;22 1111 22 121 2",
 "22 31 22 13 2;22 T 22 4 2",
 "211 112 211 1111 2;211 121 211 31 2",
 "211 13 211 T 2;211 211 211 222",
 "112 1111 112 121 2;112 31 112 13 2",
 "112 T 112 4 2;112 4 1111 112 2",
 "1111 121 1111 31 2;1111 13 1111 T 2",
 "1111 4 1111 222;1111 211 1111 112 2",
 "121 31 121 13 2;121 T 121 4 2",
 "121 121 121 121 2;121 1111 121 1111 2",
 "31 13 31 T 2;31 22 31 211 2",
 "31 112 31 1111 2;31 211 31 121 2",
 "13 T 13 13 2;13 22 13 22 2",
 "13 211 13 1111 2;13 121 13 121 2",
 "T 4 T 222;T 211 T 121 2",
 "T 1111 T 211 2;T 121 T 31 2",
];

const mediumPatterns = [
  "211 2112", "112 1122", "1111 11112", "121 1212", "31 312", "13 132",
  "T T 2", "211 21111", "112 11211", "1111 111111", "121 12111",
  "31 3111", "13 1311", "T T 11", "21111 211", "11211 112",
  "111111 1111", "12111 121", "3111 31", "1311 13", "T 11 T",
];

const hardPatterns = [
  "22 222|222 22",
  "4 6|6 4",
  "22 6|222 4",
  "4 222|211 222",
  "222 211|112 222",
  "222 112|1111 222",
  "222 1111|121 222",
  "222 121|31 222",
  "222 31|13 222",
  "222 13|T 222",
  "222 T|T 222",
  "211 2112|112 1122",
  "1111 11112|121 1212",
  "31 312|13 132",
  "T T 2|211 21111",
  "112 11211|1111 111111",
  "121 12111|31 3111",
  "13 1311|T T 11",
  "21111 211|11211 112",
  "111111 1111|12111 121",
  "3111 31|1311 13",
  "T 11 T|1311 13",
];

export const aksakCells: Readonly<Record<string, readonly number[]>> =
  Object.fromEntries(
    [...new Set([...easyPatterns, ...mediumPatterns, ...hardPatterns, ...sevenEightEasyPatterns, ...sevenEightMediumPatterns, ...nineEightEasyPatterns, ...nineEightMediumPatterns].flatMap((pattern) => pattern.split(/[ |;]/)))].map(
      (cell) => [cell, cell === "T" ? [1 / 3, 1 / 3, 1 / 3] : [...cell].map((units) => Number(units) / 4)],
    ),
  );

function aksakRhythms(patterns: readonly string[], level: "kolay" | "orta" | "zor", meter: 5 | 7 | 9 = 5): BasicRhythm[] {
  return patterns.map((pattern, index) => {
    const cells = pattern.split(pattern.includes(";") ? ";" : "|").flatMap((measure) => {
      const bar = measure.split(" ");
      return pattern.includes(";") ? [bar] : [bar, bar];
    });
    const measures = cells.map((bar) => bar.flatMap((cell) => aksakCells[cell]!));
    // The hard PDFs number exercises 1–10, then 21–32.
    const number = level === "zor" && index >= 10 ? index + 11 : index + 1;
    return {
      id: `aksak-${meter === 5 ? "" : `${meter}8-`}${level}-${number}`,
      title: `${number}. Çalışma · ${meter}/8`,
      meter,
      cells,
      measures,
      durations: measures.flat(),
    };
  });
}

export const aksakEasyRhythms = aksakRhythms(easyPatterns, "kolay");
export const aksakMediumRhythms = aksakRhythms(mediumPatterns, "orta");
export const aksakHardRhythms = aksakRhythms(hardPatterns, "zor");
export const aksakSevenEightEasyRhythms = aksakRhythms(sevenEightEasyPatterns, "kolay", 7);
export const aksakSevenEightMediumRhythms = aksakRhythms(sevenEightMediumPatterns, "orta", 7);
export const aksakNineEightEasyRhythms = aksakRhythms(nineEightEasyPatterns, "kolay", 9);
export const aksakNineEightMediumRhythms = aksakRhythms(nineEightMediumPatterns, "orta", 9);
