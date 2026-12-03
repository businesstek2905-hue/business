import { QuestionSequence } from "./questionSequence";
import { spellStack } from "../analysis/notation";
import { Track } from "./exercise";
import { noteLabel, midiToHz } from "../analysis/notes";
const semitones = {
  k2: 1,
  B2: 2,
  k3: 3,
  B3: 4,
  T4: 5,
  triton: 6,
  T5: 7,
} as const;
export type TriadInterval = keyof typeof semitones;
export const triadGroups: readonly {
  id: number;
  variants: readonly (readonly [TriadInterval, TriadInterval])[];
}[] = [
  {
    id: 1,
    variants: [
      ["B2", "T4"],
      ["T4", "T4"],
      ["T4", "B2"],
    ],
  },
  {
    id: 2,
    variants: [
      ["k3", "B3"],
      ["B3", "T4"],
      ["T4", "k3"],
    ],
  },
  {
    id: 3,
    variants: [
      ["B3", "k3"],
      ["k3", "T4"],
      ["T4", "B3"],
    ],
  },
  {
    id: 4,
    variants: [
      ["k3", "k3"],
      ["k3", "triton"],
      ["triton", "k3"],
    ],
  },
  {
    id: 5,
    variants: [
      ["k3", "T5"],
      ["T5", "B2"],
      ["B2", "k3"],
    ],
  },
  {
    id: 6,
    variants: [
      ["T5", "k3"],
      ["k3", "B2"],
      ["B2", "T5"],
    ],
  },
  {
    id: 7,
    variants: [
      ["B3", "T5"],
      ["T5", "k2"],
      ["k2", "B3"],
    ],
  },
  {
    id: 8,
    variants: [
      ["T5", "B3"],
      ["B3", "k2"],
      ["k2", "T5"],
    ],
  },
  {
    id: 9,
    variants: [
      ["B3", "triton"],
      ["triton", "B2"],
      ["B2", "B3"],
    ],
  },
  {
    id: 10,
    variants: [
      ["T5", "T4"],
      ["T4", "T5"],
      ["B3", "B3"],
    ],
  },
  {
    id: 11,
    variants: [
      ["triton", "B3"],
      ["B3", "B2"],
      ["B2", "triton"],
    ],
  },
];
export type Triad = {
  id: string;
  groupId: number;
  variant: number;
  label: string;
  midis: readonly [number, number, number, ...number[]];
  names: readonly [string, string, string, ...string[]];
};
export const triadVariantLabel = (groupId: number, variant: number) =>
  variant === 0
    ? "Ana akor"
    : groupId === 10
      ? `${variant + 1}. yapı`
      : `${variant}. çevrim`;
export function triadsForTrack(
  track: Track,
  groupId: number,
  variant: number,
): Triad[] {
  const group = triadGroups.find((g) => g.id === groupId);
  const intervals = group?.variants[variant];
  if (!intervals) throw Error("Akor grubu bulunamadı.");
  const [a, b] = intervals.map((i) => semitones[i]) as [number, number];
  const min = track === "lise" ? 60 : 57;
  const max = track === "lise" ? 72 : 76;
  return Array.from({ length: Math.max(0, max - min - a - b + 1) }, (_, i) => {
    const midis: [number, number, number] = [
      min + i,
      min + i + a,
      min + i + a + b,
    ];
    return {
      id: `triad-${groupId}-${variant}-${min + i}`,
      groupId,
      variant,
      label: intervals.join(" + "),
      midis,
      names: spellStack(midis, intervals) as [string, string, string],
    };
  });
}
export function chooseTriad(
  track: Track,
  groupId: number,
  variant: number,
  previous?: string,
  random = Math.random,
  sequence?: QuestionSequence,
) {
  const all = triadsForTrack(track, groupId, variant);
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
  const choices = all.length === 1 ? all : all.filter((t) => t.id !== previous);
  if (!choices.length) throw Error("Bu aralıkta akor oluşturulamıyor.");
  return choices[
    Math.min(choices.length - 1, Math.floor(random() * choices.length))
  ]!;
}

export function chooseMixedTriad(
  track: Track,
  previous?: string,
  random = Math.random,
  sequence?: QuestionSequence,
  through?: { group: number; variant: number },
) {
  const groups = triadGroups.filter((group) => !through || group.id <= through.group);
  const variants = (group: (typeof groups)[number]) =>
    through?.group === group.id ? group.variants.slice(0, through.variant + 1) : group.variants;
  if (sequence)
    return sequence.pick(
      groups.flatMap((group) =>
        variants(group).flatMap((_, variant) =>
          triadsForTrack(track, group.id, variant).map((item) => ({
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
      variants(group).map((_, variant) =>
        triadsForTrack(track, group.id, variant).filter(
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
