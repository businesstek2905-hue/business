import { Track } from "./exercise";
export type ScaleKind =
  "major" | "chromatic" | "natural-minor" | "harmonic-minor" | "melodic-minor" | "kurdi" | "hicaz";
export type ScaleDirection = "up" | "down" | "both";
export const scaleTitles: Record<ScaleKind, string> = {
  hicaz: "Hicaz Makamı",
  kurdi: "Kürdi Makamı",
  major: "Do Majör Dizi",
  chromatic: "Kromatik Dizi",
  "natural-minor": "Doğal La Minör",
  "harmonic-minor": "Armonik La Minör",
  "melodic-minor": "Melodik La Minör",
};
export function scaleNotes(
  track: Track,
  kind: ScaleKind,
  direction: ScaleDirection,
): number[] {
  if (track === "lise" && (kind.endsWith("minor") || kind === "kurdi" || kind === "hicaz"))
    throw Error("Bu dizi öğretmenlik ve konservatuvar içindir.");
  const up =
    kind === "hicaz"
      ? [57, 58, 61, 62, 64, 65, 67, 69]
      : kind === "kurdi"
      ? [57, 58, 60, 62, 64, 65, 67, 69]
      : kind === "chromatic"
      ? Array.from(
          { length: track === "lise" ? 13 : 20 },
          (_, i) => (track === "lise" ? 60 : 57) + i,
        )
      : kind === "major"
        ? [60, 62, 64, 65, 67, 69, 71, 72]
        : kind === "harmonic-minor"
          ? [57, 59, 60, 62, 64, 65, 68, 69]
          : kind === "melodic-minor"
            ? [57, 59, 60, 62, 64, 66, 68, 69]
            : [57, 59, 60, 62, 64, 65, 67, 69];
  const down =
    kind === "melodic-minor"
      ? [69, 67, 65, 64, 62, 60, 59, 57]
      : [...up].reverse();
  return direction === "up"
    ? up
    : direction === "down"
      ? down
      : [...up, ...(kind === "chromatic" ? down.slice(1) : down)];
}
