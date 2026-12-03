import { QuestionSequence } from "./questionSequence";
import { spellStack } from "../analysis/notation";
import { Track } from "./exercise";
import { Triad } from "./triads";
import { midiToHz, noteLabel } from "../analysis/notes";
type Interval = "k2" | "B2" | "k3" | "B3" | "T4";
const semitones: Record<Interval, number> = {
  k2: 1,
  B2: 2,
  k3: 3,
  B3: 4,
  T4: 5,
};
export const quadGroups: readonly {
  id: number;
  variants: readonly (readonly Interval[])[];
}[] = [
  {
    id: 1,
    variants: [
      ["k3", "B3", "T4"],
      ["B3", "T4", "k3"],
      ["T4", "k3", "B3"],
    ],
  },
  {
    id: 2,
    variants: [
      ["B3", "k3", "T4"],
      ["k3", "T4", "B3"],
      ["T4", "B3", "k3"],
    ],
  },
  { id: 3, variants: [["k3", "k3", "k3"]] },
  {
    id: 4,
    variants: [
      ["k3", "k3", "B3"],
      ["k3", "B3", "B2"],
      ["B3", "B2", "k3"],
      ["B2", "k3", "k3"],
    ],
  },
  {
    id: 5,
    variants: [
      ["k3", "B3", "k3"],
      ["B3", "k3", "B2"],
      ["k3", "B2", "k3"],
      ["B2", "k3", "B3"],
    ],
  },
  {
    id: 6,
    variants: [
      ["B3", "k3", "B3"],
      ["k3", "B3", "k2"],
      ["B3", "k2", "B3"],
      ["k2", "B3", "k3"],
    ],
  },
  {
    id: 7,
    variants: [
      ["B3", "k3", "k3"],
      ["k3", "k3", "B2"],
      ["k3", "B2", "B3"],
      ["B2", "B3", "k3"],
    ],
  },
];
export function quadsForTrack(
  track: Track,
  groupId: number,
  variant: number,
): Triad[] {
  const intervals = quadGroups.find((group) => group.id === groupId)?.variants[
    variant
  ];
  if (!intervals) throw Error("Akor grubu bulunamadı.");
  const offsets = [0];
  for (const interval of intervals)
    offsets.push(offsets.at(-1)! + semitones[interval]);
  const min = track === "lise" ? 60 : 57,
    max = track === "lise" ? 72 : 76;
  return Array.from({ length: max - min - offsets[3]! + 1 }, (_, i) => {
    const midis = offsets.map((offset) => min + i + offset) as [
      number,
      number,
      number,
      number,
    ];
    return {
      id: `quad-${groupId}-${variant}-${min + i}`,
      groupId,
      variant,
      label: intervals.join(" + "),
      midis,
      names: spellStack(midis, intervals) as [string, string, string, string],
    };
  });
}
export function chooseQuad(
  track: Track,
  groupId: number,
  variant: number,
  previous?: string,
  random = Math.random,
  sequence?: QuestionSequence,
) {
  const all = quadsForTrack(track, groupId, variant);
  if (sequence)
    return sequence.pick(
      all.map((item) => ({
        item,
        id: item.id,
        family: String(groupId),
        structure: `${groupId}-${variant}`,
        root: item.midis[0],
      })),
      previous,
      random,
    );
  const available =
    all.length === 1 ? all : all.filter((chord) => chord.id !== previous);
  return available[
    Math.min(available.length - 1, Math.floor(random() * available.length))
  ]!;
}
export function chooseMixedQuad(
  track: Track,
  previous?: string,
  random = Math.random,
  sequence?: QuestionSequence,
  through?: { group: number; variant: number },
) {
  const groups = quadGroups.filter((group) => !through || group.id <= through.group);
  const variants = (group: (typeof groups)[number]) =>
    through?.group === group.id ? group.variants.slice(0, through.variant + 1) : group.variants;
  if (sequence)
    return sequence.pick(
      groups.flatMap((group) =>
        variants(group).flatMap((_, variant) =>
          quadsForTrack(track, group.id, variant).map((item) => ({
            item,
            id: item.id,
            family: String(group.id),
            structure: `${group.id}-${variant}`,
            root: item.midis[0],
          })),
        ),
      ),
      previous,
      random,
    );
  const structures = groups
    .flatMap((group) =>
      variants(group).map((_, i) =>
        quadsForTrack(track, group.id, i).filter(
          (chord) => chord.id !== previous,
        ),
      ),
    )
    .filter((chords) => chords.length > 0);
  const chords =
    structures[
      Math.min(structures.length - 1, Math.floor(random() * structures.length))
    ]!;
  return chords[
    Math.min(chords.length - 1, Math.floor(random() * chords.length))
  ]!;
}
