// Ignore title, meter, spelling, overall transposition and uniform rhythmic
// augmentation: these do not turn a repeated phrase into a new melody.
export function melodyIdentity(notes: readonly {midi:number;beats:number}[]) {
  if(!notes.length)return "";
  const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
  const ticks=notes.map(n=>Math.round(n.beats*12));
  const unit=ticks.reduce(gcd);
  return notes.map((n,i)=>`${n.midi-notes[0]!.midi}:${ticks[i]!/unit}`).join(",");
}
