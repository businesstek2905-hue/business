import { QuestionSequence } from "./questionSequence";
import { Track } from "./exercise";
export type IntervalPair = {
  id: string;
  midis: readonly [number, number];
  names: readonly [string, string];
  original: string;
};
export const minorSecondPairs: readonly IntervalPair[] = [
  {
    id: "k2-57",
    midis: [57, 58],
    names: ["La3", "Si♭3"],
    original: "3. oktav la-sib.mp3",
  },
  {
    id: "k2-58",
    midis: [58, 59],
    names: ["La♯3", "Si3"],
    original: "3. oktav la#si.mp3",
  },
  {
    id: "k2-59",
    midis: [59, 60],
    names: ["Si3", "Do4"],
    original: "3. oktav si-4. oktav do.mp3",
  },
  {
    id: "k2-60",
    midis: [60, 61],
    names: ["Do4", "Re♭4"],
    original: "4. oktav do-reb.mp3",
  },
  {
    id: "k2-61",
    midis: [61, 62],
    names: ["Do♯4", "Re4"],
    original: "4. oktav do#-re.mp3",
  },
  {
    id: "k2-62",
    midis: [62, 63],
    names: ["Re4", "Mi♭4"],
    original: "4. oktav re-mib.mp3",
  },
  {
    id: "k2-63",
    midis: [63, 64],
    names: ["Re♯4", "Mi4"],
    original: "4. oktav re#-mi.mp3",
  },
  {
    id: "k2-64",
    midis: [64, 65],
    names: ["Mi4", "Fa4"],
    original: "4. oktav mi-fa.mp3",
  },
  {
    id: "k2-65",
    midis: [65, 66],
    names: ["Fa4", "Sol♭4"],
    original: "4. oktav fa-solb.mp3",
  },
  {
    id: "k2-66",
    midis: [66, 67],
    names: ["Fa♯4", "Sol4"],
    original: "4. oktav fa#-sol.mp3",
  },
  {
    id: "k2-68",
    midis: [68, 69],
    names: ["Sol♯4", "La4"],
    original: "4. oktav sol#-la.mp3",
  },
  {
    id: "k2-69",
    midis: [69, 70],
    names: ["La4", "Si♭4"],
    original: "4. oktav la-sib.mp3",
  },
  {
    id: "k2-70",
    midis: [70, 71],
    names: ["La♯4", "Si4"],
    original: "4. oktav la#-si.mp3",
  },
  {
    id: "k2-71",
    midis: [71, 72],
    names: ["Si4", "Do5"],
    original: "4. oktav si-5. oktav do.mp3",
  },
  {
    id: "k2-72",
    midis: [72, 73],
    names: ["Do5", "Re♭5"],
    original: "5. oktav do-reb.mp3",
  },
  {
    id: "k2-73",
    midis: [73, 74],
    names: ["Do♯5", "Re5"],
    original: "5. oktav do#re.mp3",
  },
  {
    id: "k2-74",
    midis: [74, 75],
    names: ["Re5", "Mi♭5"],
    original: "5. oktav re-mib.mp3",
  },
  {
    id: "k2-75",
    midis: [75, 76],
    names: ["Re♯5", "Mi5"],
    original: "5. oktav re#-mi.mp3",
  },
];
export type IntervalKind =
  | "k2"
  | "B2"
  | "k3"
  | "B3"
  | "T4"
  | "triton"
  | "T5"
  | "k6"
  | "B6"
  | "k7"
  | "B7"
  | "octave";
export const intervalTitles = {
  k2: "k2’li (Küçük İkili)",
  B2: "B2’li (Büyük İkili)",
  k3: "k3’lü (Küçük Üçlü)",
  B3: "B3’lü (Büyük Üçlü)",
  T4: "T4’lü (Tam Dörtlü)",
  triton: "Triton (Artmış Dörtlü / Eksilmiş Beşli)",
  T5: "T5’li (Tam Beşli)",
  k6: "k6’lı (Küçük Altılı)",
  B6: "B6’lı (Büyük Altılı)",
  k7: "k7’li (Küçük Yedili)",
  B7: "B7’li (Büyük Yedili)",
  octave: "8’li (Oktav)",
};
export const majorSecondPairs: readonly IntervalPair[] = [
  {
    id: "B2-57",
    midis: [57, 59],
    names: ["La3", "Si3"],
    original: "3. oktav la-si.mp3",
  },
  {
    id: "B2-58",
    midis: [58, 60],
    names: ["Si♭3", "Do4"],
    original: "3. oktav sib-do.mp3",
  },
  {
    id: "B2-59",
    midis: [59, 61],
    names: ["Si3", "Do♯4"],
    original: "3. oktav si-do#.mp3",
  },
  {
    id: "B2-60",
    midis: [60, 62],
    names: ["Do4", "Re4"],
    original: "4. oktav do-re.mp3",
  },
  {
    id: "B2-61",
    midis: [61, 63],
    names: ["Do♯4", "Re♯4"],
    original: "4. oktav do#-re#.mp3",
  },
  {
    id: "B2-62",
    midis: [62, 64],
    names: ["Re4", "Mi4"],
    original: "4. oktav re-mi.mp3",
  },
  {
    id: "B2-63",
    midis: [63, 65],
    names: ["Mi♭4", "Fa4"],
    original: "4. oktav mib-fa.mp3",
  },
  {
    id: "B2-64",
    midis: [64, 66],
    names: ["Mi4", "Fa♯4"],
    original: "4. oktav mi-fa#.mp3",
  },
  {
    id: "B2-65",
    midis: [65, 67],
    names: ["Fa4", "Sol4"],
    original: "4. oktav fa-sol.mp3",
  },
  {
    id: "B2-66",
    midis: [66, 68],
    names: ["Fa♯4", "Sol♯4"],
    original: "4. oktav fa#-sol#.mp3",
  },
  {
    id: "B2-67",
    midis: [67, 69],
    names: ["Sol4", "La4"],
    original: "4. oktav sol-la.mp3",
  },
  {
    id: "B2-68",
    midis: [68, 70],
    names: ["Sol♯4", "La♯4"],
    original: "4. oktav sol#-la#.mp3",
  },
  {
    id: "B2-69",
    midis: [69, 71],
    names: ["La4", "Si4"],
    original: "4. oktav la-si.mp3",
  },
  {
    id: "B2-70",
    midis: [70, 72],
    names: ["Si♭4", "Do5"],
    original: "4. oktav sib-5. oktav do.mp3",
  },
  {
    id: "B2-72",
    midis: [72, 74],
    names: ["Do5", "Re5"],
    original: "5. oktav do-re.mp3",
  },
  {
    id: "B2-73",
    midis: [73, 75],
    names: ["Do♯5", "Re♯5"],
    original: "5. oktav do#-re#.mp3",
  },
  {
    id: "B2-74",
    midis: [74, 76],
    names: ["Re5", "Mi5"],
    original: "5. oktav re-mi.mp3",
  },
];
export const minorThirdPairs: readonly IntervalPair[] = [
  {
    id: "k3-57",
    midis: [57, 60],
    names: ["La3", "Do4"],
    original: "3. oktav la- 4. oktav do.mp3",
  },
  {
    id: "k3-58",
    midis: [58, 61],
    names: ["La♯3", "Do♯4"],
    original: "3. oktav la#-4. oktav do#.mp3",
  },
  {
    id: "k3-59",
    midis: [59, 62],
    names: ["Si3", "Re4"],
    original: "3. oktav si-4. oktav re.mp3",
  },
  {
    id: "k3-60",
    midis: [60, 63],
    names: ["Do4", "Mi♭4"],
    original: "4. oktav do-mib.mp3",
  },
  {
    id: "k3-62",
    midis: [62, 65],
    names: ["Re4", "Fa4"],
    original: "4. oktav re-fa.mp3",
  },
  {
    id: "k3-63",
    midis: [63, 66],
    names: ["Re♯4", "Fa♯4"],
    original: "4. oktav re#-fa#.mp3",
  },
  {
    id: "k3-64",
    midis: [64, 67],
    names: ["Mi4", "Sol4"],
    original: "4. oktav mi-sol.mp3",
  },
  {
    id: "k3-65",
    midis: [65, 68],
    names: ["Fa4", "La♭4"],
    original: "4. oktav fa-lab.mp3",
  },
  {
    id: "k3-66",
    midis: [66, 69],
    names: ["Fa♯4", "La4"],
    original: "4. oktav fa#-la.mp3",
  },
  {
    id: "k3-67",
    midis: [67, 70],
    names: ["Sol4", "Si♭4"],
    original: "4. oktav sol-sib.mp3",
  },
  {
    id: "k3-69",
    midis: [69, 72],
    names: ["La4", "Do5"],
    original: "4. oktav la-5.oktav do.mp3",
  },
  {
    id: "k3-70",
    midis: [70, 73],
    names: ["La♯4", "Do♯5"],
    original: "4. oktav la#-5.oktav do#.mp3",
  },
  {
    id: "k3-71",
    midis: [71, 74],
    names: ["Si4", "Re5"],
    original: "4. oktav si-5.oktav re.mp3",
  },
  {
    id: "k3-72",
    midis: [72, 75],
    names: ["Do5", "Mi♭5"],
    original: "5.oktav  do-mib.mp3",
  },
  {
    id: "k3-73",
    midis: [73, 76],
    names: ["Do♯5", "Mi5"],
    original: "5.oktav  do#-mi.mp3",
  },
];
export const majorThirdPairs: readonly IntervalPair[] = [
  {
    id: "B3-57",
    midis: [57, 61],
    names: ["La3", "Do♯4"],
    original: "3. oktav la- 4. oktav do#.mp3",
  },
  {
    id: "B3-58",
    midis: [58, 62],
    names: ["Si♭3", "Re4"],
    original: "3. oktav sib- 4. oktav re.mp3",
  },
  {
    id: "B3-59",
    midis: [59, 63],
    names: ["Si3", "Re♯4"],
    original: "3. oktav si- 4. oktav re#.mp3",
  },
  {
    id: "B3-60",
    midis: [60, 64],
    names: ["Do4", "Mi4"],
    original: "4. oktav do-mi.mp3",
  },
  {
    id: "B3-61",
    midis: [61, 65],
    names: ["Re♭4", "Fa4"],
    original: "4. oktav reb-fa.mp3",
  },
  {
    id: "B3-62",
    midis: [62, 66],
    names: ["Re4", "Fa♯4"],
    original: "4. oktav re-fa#.mp3",
  },
  {
    id: "B3-63",
    midis: [63, 67],
    names: ["Mi♭4", "Sol4"],
    original: "4. oktav mib-sol.mp3",
  },
  {
    id: "B3-64",
    midis: [64, 68],
    names: ["Mi4", "Sol♯4"],
    original: "4. oktav mi-sol#.mp3",
  },
  {
    id: "B3-65",
    midis: [65, 69],
    names: ["Fa4", "La4"],
    original: "4. oktav fa-la.mp3",
  },
  {
    id: "B3-66",
    midis: [66, 70],
    names: ["Fa♯4", "La♯4"],
    original: "4. oktav fa#-la#.mp3",
  },
  {
    id: "B3-67",
    midis: [67, 71],
    names: ["Sol4", "Si4"],
    original: "4. oktav sol-si.mp3",
  },
  {
    id: "B3-68",
    midis: [68, 72],
    names: ["La♭4", "Do5"],
    original: "4. oktav lab- 5. oktav do.mp3",
  },
  {
    id: "B3-69",
    midis: [69, 73],
    names: ["La4", "Do♯5"],
    original: "4. oktav la- 5. oktav do#.mp3",
  },
  {
    id: "B3-70",
    midis: [70, 74],
    names: ["Si♭4", "Re5"],
    original: "4. oktav sib- 5. oktav re.mp3",
  },
  {
    id: "B3-71",
    midis: [71, 75],
    names: ["Si4", "Re♯5"],
    original: "4. oktav si- 5. oktav re#.mp3",
  },
  {
    id: "B3-72",
    midis: [72, 76],
    names: ["Do5", "Mi5"],
    original: "5. oktav do-mi.mp3",
  },
];
export const perfectFourthPairs: readonly IntervalPair[] = [
  {
    id: "T4-57",
    midis: [57, 62],
    names: ["La3", "Re4"],
    original: "3. oktav la-4. oktav re.mp3",
  },
  {
    id: "T4-58",
    midis: [58, 63],
    names: ["La♯3", "Re♯4"],
    original: "3. oktav la#-4. oktav re#.mp3",
  },
  {
    id: "T4-59",
    midis: [59, 64],
    names: ["Si3", "Mi4"],
    original: "3. oktav si-4. oktav mi.mp3",
  },
  {
    id: "T4-60",
    midis: [60, 65],
    names: ["Do4", "Fa4"],
    original: "4. oktav do-fa.mp3",
  },
  {
    id: "T4-61",
    midis: [61, 66],
    names: ["Do♯4", "Fa♯4"],
    original: "4. oktav do#-fa#.mp3",
  },
  {
    id: "T4-62",
    midis: [62, 67],
    names: ["Re4", "Sol4"],
    original: "4. oktav re-sol.mp3",
  },
  {
    id: "T4-63",
    midis: [63, 68],
    names: ["Re♯4", "Sol♯4"],
    original: "4. oktav re#-sol#.mp3",
  },
  {
    id: "T4-64",
    midis: [64, 69],
    names: ["Mi4", "La4"],
    original: "4. oktav mi-la.mp3",
  },
  {
    id: "T4-65",
    midis: [65, 70],
    names: ["Fa4", "Si♭4"],
    original: "4. oktav fa-sib.mp3",
  },
  {
    id: "T4-66",
    midis: [66, 71],
    names: ["Fa♯4", "Si4"],
    original: "4. oktav fa#-si.mp3",
  },
  {
    id: "T4-67",
    midis: [67, 72],
    names: ["Sol4", "Do5"],
    original: "4. oktav sol-5. oktav do.mp3",
  },
  {
    id: "T4-68",
    midis: [68, 73],
    names: ["Sol♯4", "Do♯5"],
    original: "4. oktav sol#-5. oktav do#.mp3",
  },
  {
    id: "T4-69",
    midis: [69, 74],
    names: ["La4", "Re5"],
    original: "4. oktav la-5. oktav re.mp3",
  },
  {
    id: "T4-70",
    midis: [70, 75],
    names: ["La♯4", "Re♯5"],
    original: "4. oktav la#-5. oktav re#.mp3",
  },
  {
    id: "T4-71",
    midis: [71, 76],
    names: ["Si4", "Mi5"],
    original: "4. oktav si-5. oktav mi.mp3",
  },
];
export const tritonePairs: readonly IntervalPair[] = [
  {
    id: "triton-57",
    midis: [57, 63],
    names: ["La3", "Re♯4"],
    original: "3. oktav la- 4. oktav re#.mp3",
  },
  {
    id: "triton-58",
    midis: [58, 64],
    names: ["La♯3", "Mi4"],
    original: "3. oktav la#- 4. oktav mi.mp3",
  },
  {
    id: "triton-59",
    midis: [59, 65],
    names: ["Si3", "Fa4"],
    original: "3. oktav si- 4. oktav fa.mp3",
  },
  {
    id: "triton-60",
    midis: [60, 66],
    names: ["Do4", "Fa♯4"],
    original: "4. oktav do-fa#.mp3",
  },
  {
    id: "triton-61",
    midis: [61, 67],
    names: ["Do♯4", "Sol4"],
    original: "4. oktav do#-sol.mp3",
  },
  {
    id: "triton-62",
    midis: [62, 68],
    names: ["Re4", "Sol♯4"],
    original: "4. oktav re-sol#.mp3",
  },
  {
    id: "triton-63",
    midis: [63, 69],
    names: ["Re♯4", "La4"],
    original: "4. oktav re#-la.mp3",
  },
  {
    id: "triton-64",
    midis: [64, 70],
    names: ["Mi4", "La♯4"],
    original: "4. oktav mi-la#.mp3",
  },
  {
    id: "triton-65",
    midis: [65, 71],
    names: ["Fa4", "Si4"],
    original: "4. oktav fa-si.mp3",
  },
  {
    id: "triton-66",
    midis: [66, 72],
    names: ["Fa♯4", "Do5"],
    original: "4. oktav fa#-5. oktav do.mp3",
  },
  {
    id: "triton-67",
    midis: [67, 73],
    names: ["Sol4", "Do♯5"],
    original: "4. oktav sol-5. oktav do#.mp3",
  },
  {
    id: "triton-68",
    midis: [68, 74],
    names: ["Sol♯4", "Re5"],
    original: "4. oktav sol#-5. oktav re.mp3",
  },
  {
    id: "triton-69",
    midis: [69, 75],
    names: ["La4", "Re♯5"],
    original: "4. oktav la-5. oktav re#.mp3",
  },
  {
    id: "triton-70",
    midis: [70, 76],
    names: ["La♯4", "Mi5"],
    original: "4. oktav la#-5. oktav mi.mp3",
  },
];
export const perfectFifthPairs: readonly IntervalPair[] = [
  {
    id: "T5-57",
    midis: [57, 64],
    names: ["La3", "Mi4"],
    original: "3. oktav la-4. oktav mi.mp3",
  },
  {
    id: "T5-58",
    midis: [58, 65],
    names: ["Si♭3", "Fa4"],
    original: "3. oktav sib-4. oktav fa.mp3",
  },
  {
    id: "T5-59",
    midis: [59, 66],
    names: ["Si3", "Fa♯4"],
    original: "3. oktav si-4. oktav fa#.mp3",
  },
  {
    id: "T5-60",
    midis: [60, 67],
    names: ["Do4", "Sol4"],
    original: "4. oktav do- sol.mp3",
  },
  {
    id: "T5-61",
    midis: [61, 68],
    names: ["Do♯4", "Sol♯4"],
    original: "4. oktav do#- sol#.mp3",
  },
  {
    id: "T5-62",
    midis: [62, 69],
    names: ["Re4", "La4"],
    original: "4. oktav re-la.mp3",
  },
  {
    id: "T5-63",
    midis: [63, 70],
    names: ["Re♯4", "La♯4"],
    original: "4. oktav re#-la#.mp3",
  },
  {
    id: "T5-64",
    midis: [64, 71],
    names: ["Mi4", "Si4"],
    original: "4. oktav mi-si.mp3",
  },
  {
    id: "T5-65",
    midis: [65, 72],
    names: ["Fa4", "Do5"],
    original: "4. oktav fa- 5. oktav do.mp3",
  },
  {
    id: "T5-66",
    midis: [66, 73],
    names: ["Fa♯4", "Do♯5"],
    original: "4. oktav fa#- 5. oktav do#.mp3",
  },
  {
    id: "T5-67",
    midis: [67, 74],
    names: ["Sol4", "Re5"],
    original: "4. oktav sol- 5. oktav re.mp3",
  },
  {
    id: "T5-68",
    midis: [68, 75],
    names: ["Sol♯4", "Re♯5"],
    original: "4. oktav sol#- 5. oktav re#.mp3",
  },
  {
    id: "T5-69",
    midis: [69, 76],
    names: ["La4", "Mi5"],
    original: "4. oktav la- 5. oktav mi.mp3",
  },
];
export const minorSixthPairs: readonly IntervalPair[] = [
  {
    id: "k6-57",
    midis: [57, 65],
    names: ["La3", "Fa4"],
    original: "3. oktav la- 4. oktav fa.mp3",
  },
  {
    id: "k6-58",
    midis: [58, 66],
    names: ["La♯3", "Fa♯4"],
    original: "3. oktav la#- 4. oktav fa#.mp3",
  },
  {
    id: "k6-59",
    midis: [59, 67],
    names: ["Si3", "Sol4"],
    original: "3. oktav si- 4. oktav sol.mp3",
  },
  {
    id: "k6-60",
    midis: [60, 68],
    names: ["Do4", "La♭4"],
    original: "4. oktav do-lab.mp3",
  },
  {
    id: "k6-61",
    midis: [61, 69],
    names: ["Do♯4", "La4"],
    original: "4. oktav do#-la.mp3",
  },
  {
    id: "k6-62",
    midis: [62, 70],
    names: ["Re4", "Si♭4"],
    original: "4. oktav re-sib.mp3",
  },
  {
    id: "k6-63",
    midis: [63, 71],
    names: ["Re♯4", "Si4"],
    original: "4. oktav re#-si.mp3",
  },
  {
    id: "k6-64",
    midis: [64, 72],
    names: ["Mi4", "Do5"],
    original: "4. oktav mi- 5. oktav do.mp3",
  },
  {
    id: "k6-65",
    midis: [65, 73],
    names: ["Fa4", "Re♭5"],
    original: "4. oktav fa- 5. oktav reb.mp3",
  },
  {
    id: "k6-66",
    midis: [66, 74],
    names: ["Fa♯4", "Re5"],
    original: "4. oktav fa#- 5. oktav re.mp3",
  },
  {
    id: "k6-67",
    midis: [67, 75],
    names: ["Sol4", "Mi♭5"],
    original: "4. oktav sol- 5. oktav re#.mp3",
  },
  {
    id: "k6-68",
    midis: [68, 76],
    names: ["Sol♯4", "Mi5"],
    original: "4. oktav sol#- 5. oktav mi.mp3",
  },
];
export const majorSixthPairs: readonly IntervalPair[] = [
  {
    id: "B6-57",
    midis: [57, 66],
    names: ["La3", "Fa♯4"],
    original: "3. oktav la-4. oktav fa#.mp3",
  },
  {
    id: "B6-58",
    midis: [58, 67],
    names: ["Si♭3", "Sol4"],
    original: "3. oktav sib-4. oktav sol.mp3",
  },
  {
    id: "B6-59",
    midis: [59, 68],
    names: ["Si3", "Sol♯4"],
    original: "3. oktav si-4. oktav sol#.mp3",
  },
  {
    id: "B6-60",
    midis: [60, 69],
    names: ["Do4", "La4"],
    original: "4. oktav do-la.mp3",
  },
  {
    id: "B6-61",
    midis: [61, 70],
    names: ["Do♯4", "La♯4"],
    original: "4. oktav do#-la#.mp3",
  },
  {
    id: "B6-62",
    midis: [62, 71],
    names: ["Re4", "Si4"],
    original: "4. oktav re-si.mp3",
  },
  {
    id: "B6-63",
    midis: [63, 72],
    names: ["Mi♭4", "Do5"],
    original: "4. oktav mib-5. oktav do.mp3",
  },
  {
    id: "B6-64",
    midis: [64, 73],
    names: ["Mi4", "Do♯5"],
    original: "4. oktav mi-5. oktav do#.mp3",
  },
  {
    id: "B6-65",
    midis: [65, 74],
    names: ["Fa4", "Re5"],
    original: "4. oktav fa-5. oktav re.mp3",
  },
  {
    id: "B6-66",
    midis: [66, 75],
    names: ["Fa♯4", "Re♯5"],
    original: "4. oktav fa#-5. oktav re#.mp3",
  },
  {
    id: "B6-67",
    midis: [67, 76],
    names: ["Sol4", "Mi5"],
    original: "4. oktav sol-5. oktav mi.mp3",
  },
];
export const minorSeventhPairs: readonly IntervalPair[] = [
  {
    id: "k7-57",
    midis: [57, 67],
    names: ["La3", "Sol4"],
    original: "3. oktav la- 4. oktav sol.mp3",
  },
  {
    id: "k7-58",
    midis: [58, 68],
    names: ["La♯3", "Sol♯4"],
    original: "3. oktav la#- 4. oktav sol#.mp3",
  },
  {
    id: "k7-59",
    midis: [59, 69],
    names: ["Si3", "La4"],
    original: "3. oktav si- 4. oktav la.mp3",
  },
  {
    id: "k7-60",
    midis: [60, 70],
    names: ["Do4", "Si♭4"],
    original: "4. oktav do-sib.mp3",
  },
  {
    id: "k7-61",
    midis: [61, 71],
    names: ["Do♯4", "Si4"],
    original: "4. oktav do#-si.mp3",
  },
  {
    id: "k7-62",
    midis: [62, 72],
    names: ["Re4", "Do5"],
    original: "4. oktav re- 5. oktav do.mp3",
  },
  {
    id: "k7-63",
    midis: [63, 73],
    names: ["Re♯4", "Do♯5"],
    original: "4. oktav re#- 5. oktav do#.mp3",
  },
  {
    id: "k7-64",
    midis: [64, 74],
    names: ["Mi4", "Re5"],
    original: "4. oktav mi- 5. oktav re.mp3",
  },
  {
    id: "k7-65",
    midis: [65, 75],
    names: ["Fa4", "Mi♭5"],
    original: "4. oktav fa- 5. oktav mib.mp3",
  },
  {
    id: "k7-66",
    midis: [66, 76],
    names: ["Fa♯4", "Mi5"],
    original: "4. oktav fa#- 5. oktav mi.mp3",
  },
];
export const majorSeventhPairs: readonly IntervalPair[] = [
  {
    id: "B7-57",
    midis: [57, 68],
    names: ["La3", "Sol♯4"],
    original: "3. oktav la- 4. oktav sol#.mp3",
  },
  {
    id: "B7-58",
    midis: [58, 69],
    names: ["Si♭3", "La4"],
    original: "3. oktav sib- 4. oktav la.mp3",
  },
  {
    id: "B7-59",
    midis: [59, 70],
    names: ["Si3", "La♯4"],
    original: "3. oktav si- 4. oktav la#.mp3",
  },
  {
    id: "B7-60",
    midis: [60, 71],
    names: ["Do4", "Si4"],
    original: "4. oktav do- si.mp3",
  },
  {
    id: "B7-61",
    midis: [61, 72],
    names: ["Re♭4", "Do5"],
    original: "4. oktav reb- 5. oktav do.mp3",
  },
  {
    id: "B7-62",
    midis: [62, 73],
    names: ["Re4", "Do♯5"],
    original: "4. oktav re- 5. oktav do#.mp3",
  },
  {
    id: "B7-63",
    midis: [63, 74],
    names: ["Mi♭4", "Re5"],
    original: "4. oktav mib- 5. oktav re.mp3",
  },
  {
    id: "B7-64",
    midis: [64, 75],
    names: ["Mi4", "Re♯5"],
    original: "4. oktav mi- 5. oktav re#.mp3",
  },
  {
    id: "B7-65",
    midis: [65, 76],
    names: ["Fa4", "Mi5"],
    original: "4. oktav fa- 5. oktav mi.mp3",
  },
];
export const octavePairs: readonly IntervalPair[] = [
  {
    id: "octave-57",
    midis: [57, 69],
    names: ["La3", "La4"],
    original: "3. oktav la- 4. oktav la.mp3",
  },
  {
    id: "octave-58",
    midis: [58, 70],
    names: ["La♯3", "La♯4"],
    original: "3. oktav la#- 4. oktav la#.mp3",
  },
  {
    id: "octave-59",
    midis: [59, 71],
    names: ["Si3", "Si4"],
    original: "3. oktav si- 4. oktav si.mp3",
  },
  {
    id: "octave-60",
    midis: [60, 72],
    names: ["Do4", "Do5"],
    original: "4. oktav do- 5. oktav do.mp3",
  },
  {
    id: "octave-61",
    midis: [61, 73],
    names: ["Do♯4", "Do♯5"],
    original: "4. oktav do#- 5. oktav do#.mp3",
  },
  {
    id: "octave-62",
    midis: [62, 74],
    names: ["Re4", "Re5"],
    original: "4. oktav re- 5. oktav re.mp3",
  },
  {
    id: "octave-63",
    midis: [63, 75],
    names: ["Re♯4", "Re♯5"],
    original: "4. oktav re#- 5. oktav re#.mp3",
  },
  {
    id: "octave-64",
    midis: [64, 76],
    names: ["Mi4", "Mi5"],
    original: "4. oktav mi- 5. oktav mi.mp3",
  },
];
export const intervalShortLabels: Record<IntervalKind, string> = {
  k2: "k2’li",
  B2: "B2’li",
  k3: "k3’lü",
  B3: "B3’lü",
  T4: "T4’lü",
  triton: "Triton",
  T5: "T5’li",
  k6: "k6’lı",
  B6: "B6’lı",
  k7: "k7’li",
  B7: "B7’li",
  octave: "8’li",
};
export function intervalLabelForId(id?: string) {
  const kind = id?.split("-")[0];
  return kind === "octave"
    ? intervalShortLabels.octave
    : kind === "B7"
      ? intervalShortLabels.B7
      : kind === "k7"
        ? intervalShortLabels.k7
        : kind === "B6"
          ? intervalShortLabels.B6
          : kind === "k6"
            ? intervalShortLabels.k6
            : kind === "T5"
              ? intervalShortLabels.T5
              : kind === "triton"
                ? intervalShortLabels.triton
                : kind === "T4"
                  ? intervalShortLabels.T4
                  : kind === "B3"
                    ? intervalShortLabels.B3
                    : kind === "k3"
                      ? intervalShortLabels.k3
                      : kind === "B2"
                        ? intervalShortLabels.B2
                        : intervalShortLabels.k2;
}
export const intervalPairsForTrack = (
  track: Track,
  kind: IntervalKind = "k2",
  sequence?: QuestionSequence,
) =>
  (kind === "octave"
    ? octavePairs
    : kind === "B7"
      ? majorSeventhPairs
      : kind === "k7"
        ? minorSeventhPairs
        : kind === "B6"
          ? majorSixthPairs
          : kind === "k6"
            ? minorSixthPairs
            : kind === "T5"
              ? perfectFifthPairs
              : kind === "triton"
                ? tritonePairs
                : kind === "T4"
                  ? perfectFourthPairs
                  : kind === "B3"
                    ? majorThirdPairs
                    : kind === "k3"
                      ? minorThirdPairs
                      : kind === "B2"
                        ? majorSecondPairs
                        : minorSecondPairs
  ).filter((p) => track !== "lise" || (p.midis[0] >= 60 && p.midis[1] <= 72));
export function chooseInterval(
  track: Track,
  previous?: string,
  random = Math.random,
  kind: IntervalKind = "k2",
  sequence?: QuestionSequence,
) {
  const available = intervalPairsForTrack(track, kind);
  if (sequence)
    return sequence.pick(
      available.map((item) => ({
        item,
        id: item.id,
        family: kind,
        structure: kind,
        root: item.midis[0],
      })),
      previous,
      random,
    );
  const pairs =
    available.length === 1
      ? available
      : available.filter((p) => p.id !== previous);
  if (!pairs.length) throw new Error("Bu aralıkta ses kaydı bulunamadı.");
  return pairs[
    Math.min(pairs.length - 1, Math.floor(random() * pairs.length))
  ]!;
}

export function chooseMixedInterval(
  track: Track,
  previous?: string,
  random = Math.random,
  sequence?: QuestionSequence,
  through?: IntervalKind,
) {
  const order = Object.keys(intervalTitles) as IntervalKind[];
  const kinds = through ? order.slice(0, order.indexOf(through) + 1) : order;
  if (sequence)
    return sequence.pick(
      kinds.flatMap((kind) =>
        intervalPairsForTrack(track, kind).map((item) => ({
          item,
          id: item.id,
          family: kind,
          structure: kind,
          root: item.midis[0],
        })),
      ),
      previous,
      random,
    );
  const groups = kinds
    .map((kind) =>
      intervalPairsForTrack(track, kind).filter((pair) => pair.id !== previous),
    )
    .filter((pairs) => pairs.length > 0);
  const pairs =
    groups[Math.min(groups.length - 1, Math.floor(random() * groups.length))]!;
  return pairs[
    Math.min(pairs.length - 1, Math.floor(random() * pairs.length))
  ]!;
}
