import type { BasicRhythm } from "./basicRhythms";
import { levelTwoCells, type LevelTwoCell } from "./levelTwoRhythms";
// Verified from all five pages of the user's PDF. `tied` lists continuation
// heads (zero-based); each stays printed but does not create a new attack.
export const levelThreeCodes = [
  {
    code: "AA|AA",
    tied: [3],
  },
  {
    code: "AB|AB",
    tied: [4],
  },
  {
    code: "AB|AB",
    tied: [1],
  },
  {
    code: "BB|BB",
    tied: [6],
  },
  {
    code: "BB|BB",
    tied: [2],
  },
  {
    code: "BA|BA",
    tied: [5],
  },
  {
    code: "CA|AC",
    tied: [],
  },
  {
    code: "CA|AC",
    tied: [3, 5],
  },
  {
    code: "BC|BC",
    tied: [7],
  },
  {
    code: "BC|BC",
    tied: [2, 7],
  },
  {
    code: "AB|CB",
    tied: [1, 6],
  },
  {
    code: "CB|BB",
    tied: [3, 5, 7],
  },
  {
    code: "BC|BC",
    tied: [2, 5, 7],
  },
  {
    code: "DD|DD",
    tied: [9],
  },
  {
    code: "DB|DC",
    tied: [3, 8],
  },
  {
    code: "BD|BC",
    tied: [2, 7],
  },
  {
    code: "CB|DB",
    tied: [3, 8],
  },
  {
    code: "DD|CC",
    tied: [3, 9],
  },
  {
    code: "CD|DC",
    tied: [3, 9],
  },
  {
    code: "CB|DB",
    tied: [3, 8],
  },
  {
    code: "DC|BD",
    tied: [3, 8],
  },
  {
    code: "CC|CC",
    tied: [3, 6, 9],
  },
  {
    code: "DD|DD",
    tied: [3, 6, 9],
  },
  {
    code: "BB|BB",
    tied: [2, 4, 6],
  },
  {
    code: "AB|BB",
    tied: [3, 5],
  },
  {
    code: "BC|BC",
    tied: [2, 5, 7],
  },
  {
    code: "BD|BD",
    tied: [2, 5, 7],
  },
  {
    code: "EB|BE",
    tied: [6],
  },
  {
    code: "BE|BE",
    tied: [2, 8],
  },
  {
    code: "EB|EB",
    tied: [4, 10],
  },
  {
    code: "EB|EB",
    tied: [4, 6, 10],
  },
  {
    code: "CE|CE",
    tied: [10],
  },
  {
    code: "EC|EC",
    tied: [11],
  },
  {
    code: "DE|DE",
    tied: [10],
  },
  {
    code: "ED|ED",
    tied: [11],
  },
  {
    code: "CD|ED",
    tied: [3, 10],
  },
  {
    code: "BE|DC",
    tied: [2, 6, 9],
  },
  {
    code: "CB|CE",
    tied: [3, 5, 8],
  },
  {
    code: "ED|ED",
    tied: [4, 7, 11],
  },
  {
    code: "FB|FB",
    tied: [8],
  },
  {
    code: "BF|BF",
    tied: [7],
  },
  {
    code: "CF|CF",
    tied: [9],
  },
  {
    code: "FC|FC",
    tied: [9],
  },
  {
    code: "DF|DF",
    tied: [9],
  },
  {
    code: "FD|FD",
    tied: [9],
  },
  {
    code: "EF|EF",
    tied: [11],
  },
  {
    code: "FE|FE",
    tied: [10],
  },
  {
    code: "BF|CF",
    tied: [2, 5, 8],
  },
  {
    code: "FD|EF",
    tied: [3, 6, 10],
  },
  {
    code: "CE|FF",
    tied: [3, 10],
  },
  {
    code: "FD|CD",
    tied: [3, 6, 9],
  },
  {
    code: "BF|CF",
    tied: [2, 8],
  },
  {
    code: "GG|GG",
    tied: [6],
  },
  {
    code: "GG|GG",
    tied: [2],
  },
  {
    code: "GC|GC",
    tied: [7],
  },
  {
    code: "GC|GC",
    tied: [2],
  },
  {
    code: "GD|GD",
    tied: [7],
  },
  {
    code: "GD|GD",
    tied: [2],
  },
  {
    code: "GE|GE",
    tied: [8],
  },
  {
    code: "GE|GE",
    tied: [2],
  },
  {
    code: "GF|GF",
    tied: [7],
  },
  {
    code: "GF|GF",
    tied: [2],
  },
  {
    code: "GB|CB",
    tied: [2, 7],
  },
  {
    code: "DF|DG",
    tied: [3, 9],
  },
  {
    code: "GE|FC",
    tied: [2, 9],
  },
  {
    code: "HH|HH",
    tied: [6],
  },
  {
    code: "HH|HH",
    tied: [2],
  },
  {
    code: "HA|HB",
    tied: [5],
  },
  {
    code: "HB|HB",
    tied: [6],
  },
  {
    code: "HB|HB",
    tied: [2],
  },
  {
    code: "HC|HC",
    tied: [7],
  },
  {
    code: "HC|HC",
    tied: [2],
  },
  {
    code: "HD|HD",
    tied: [7],
  },
  {
    code: "HD|HD",
    tied: [2],
  },
  {
    code: "HE|HE",
    tied: [8],
  },
  {
    code: "HE|HE",
    tied: [2],
  },
  {
    code: "HF|HF",
    tied: [7],
  },
  {
    code: "HF|HF",
    tied: [2],
  },
  {
    code: "HG|HG",
    tied: [6],
  },
  {
    code: "HG|HG",
    tied: [2],
  },
  {
    code: "BH|FB",
    tied: [2, 7],
  },
  {
    code: "DC|HG",
    tied: [3, 8],
  },
  {
    code: "TT|TT",
    tied: [9],
  },
  {
    code: "TT|TT",
    tied: [3],
  },
  {
    code: "TB|TB",
    tied: [8],
  },
  {
    code: "TB|TB",
    tied: [3],
  },
  {
    code: "TC|TC",
    tied: [9],
  },
  {
    code: "TC|TC",
    tied: [3],
  },
  {
    code: "TD|TD",
    tied: [9],
  },
  {
    code: "TD|TD",
    tied: [3],
  },
  {
    code: "TE|TE",
    tied: [10],
  },
  {
    code: "TE|TE",
    tied: [3],
  },
  {
    code: "TF|TF",
    tied: [9],
  },
  {
    code: "TF|TF",
    tied: [3],
  },
  {
    code: "TG|TG",
    tied: [8],
  },
  {
    code: "TG|TG",
    tied: [3],
  },
  {
    code: "TH|TH",
    tied: [8],
  },
  {
    code: "TH|TH",
    tied: [3],
  },
  {
    code: "FT|DG",
    tied: [3],
  },
  {
    code: "HT|FE",
    tied: [2, 8],
  },
] as const;
export const levelThreeRhythms: readonly BasicRhythm[] = levelThreeCodes.map(
  ({ code, tied }, index) => {
    const cells = code.split("|").map((bar) => [...bar] as LevelTwoCell[]);
    const measures = cells.map((bar) =>
      bar.flatMap((cell) => [...levelTwoCells[cell]]),
    );
    return {
      id: `level3-${index + 1}`,
      title: `${index + 1}. Çalışma · 2/4`,
      durations: measures.flat(),
      measures,
      cells,
      tied,
    };
  },
);
