const letters = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
const natural = [0, 2, 4, 5, 7, 9, 11];
export function parseSpelling(label: string) {
  const match = /^(Do|Re|Mi|Fa|Sol|La|Si)(♭♭|𝄫|𝄪|♯♯|##|♭|b|♯|#)?(-?\d+)$/.exec(label);
  if (!match) throw Error(`Nota yazımı okunamadı: ${label}`);
  const degree = letters.indexOf(match[1]!);
  const symbol = match[2] ?? '';
  const accidental = ['♭♭','𝄫'].includes(symbol) ? -2 : ['𝄪','♯♯','##'].includes(symbol) ? 2 : ['♭','b'].includes(symbol) ? -1 : symbol ? 1 : 0;
  const octave = Number(match[3]);
  return { degree, octave, accidental, step: octave * 7 + degree,
    midi: (octave + 1) * 12 + natural[degree]! + accidental,
    name: letters[degree]! + accidentalSymbol(accidental) };
}
export function accidentalSymbol(accidental: number) {
  return accidental === -2 ? '♭♭' : accidental === -1 ? '♭' : accidental === 1 ? '♯' : accidental === 2 ? '𝄪' : '';
}
const distances: Record<string, readonly number[]> = {
  k2:[1], B2:[1], k3:[2], B3:[2], T4:[3], t4:[3], triton:[3,4], T5:[4], t5:[4],
  k6:[5], B6:[5], k7:[6], B7:[6], octave:[7],
};
/** Spell each adjacent interval diatonically; tritones may be augmented fourths or diminished fifths. */
export function spellStack(midis: readonly number[], intervals: readonly string[]): string[] {
  const root = midis[0]!;
  const octave = Math.floor(root / 12) - 1;
  const pitch = root % 12;
  const roots = natural.includes(pitch)
    ? [octave * 7 + natural.indexOf(pitch)]
    : natural.flatMap((pc, degree) => Math.abs(pitch-pc) === 1 ? [octave*7+degree] : []);
  let candidates = roots.map(step => [step]);
  for (const interval of intervals) candidates = candidates.flatMap(steps =>
    (distances[interval] ?? []).map(distance => [...steps, steps.at(-1)! + distance]));
  const spellings = candidates.map(steps => {
    const notes = steps.map((step,index) => {
      const degree = ((step%7)+7)%7, oct = Math.floor(step/7);
      const accidental = midis[index]! - ((oct+1)*12+natural[degree]!);
      return { accidental, label: `${letters[degree]}${accidentalSymbol(accidental)}${oct}` };
    });
    return { notes, score: notes.reduce((score,n)=>score + Math.abs(n.accidental) + (Math.abs(n.accidental)>1?4:0) + (n.accidental>0?.01:0),0) };
  }).filter(candidate=>candidate.notes.every(n=>Math.abs(n.accidental)<=2))
    .sort((a,b)=>a.score-b.score);
  if (!spellings[0]) throw Error('Aralığın nota yazımı oluşturulamadı.');
  return spellings[0].notes.map(n=>n.label);
}
