import { parseSpelling } from "./notation";
/** Treble staff: E4 is the bottom line; each diatonic step is half a line gap. */
export function staffPosition(midi: number, spelling?: string) {
  const pitch = ((midi % 12) + 12) % 12,
    octave = Math.floor(midi / 12) - 1;
  const steps = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
  const written = spelling ? parseSpelling(spelling) : undefined;
  if (written && written.midi !== midi) throw Error("Nota yazımı sesle eşleşmiyor.");
  const y = 135 - ((written?.step ?? octave * 7 + steps[pitch]!) - 30) * 7.5;
  const ledgers: number[] = [];
  for (let line = 150; line <= y; line += 15) ledgers.push(line);
  for (let line = 60; line >= y; line -= 15) ledgers.push(line);
  return {
    y,
    ledgers,
    accidental: written?.accidental ?? ([1, 3, 6, 8, 10].includes(pitch) ? 1 : 0),
    sharp: written ? written.accidental === 1 : [1, 3, 6, 8, 10].includes(pitch),
    stemUp: y >= 105,
  };
}
