const names = [
  "Do",
  "Do♯",
  "Re",
  "Re♯",
  "Mi",
  "Fa",
  "Fa♯",
  "Sol",
  "Sol♯",
  "La",
  "La♯",
  "Si",
];
export const midiToHz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
export const centsBetween = (frequency: number, target: number) =>
  1200 * Math.log2(frequency / target);
export function noteFromHz(hz: number) {
  const midi = Math.round(69 + 12 * Math.log2(hz / 440));
  return {
    midi,
    name: names[((midi % 12) + 12) % 12]!,
    octave: Math.floor(midi / 12) - 1,
    hz: midiToHz(midi),
  };
}
export const noteLabel = (hz: number) => {
  const n = noteFromHz(hz);
  return `${n.name}${n.octave}`;
};
