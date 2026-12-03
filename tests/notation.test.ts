import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSpelling, spellStack } from '../src/analysis/notation';
import { staffPosition } from '../src/analysis/staff';
import { intervalPairsForTrack, intervalTitles, IntervalKind } from '../src/engine/intervals';
import { triadGroups, triadsForTrack } from '../src/engine/triads';
import { quadGroups, quadsForTrack } from '../src/engine/quads';
test('Do–Mi bemol küçük üçlüdür; Re diyez ayrı dizek basamağındadır', () => {
  assert.equal(staffPosition(63,'Mi♭4').y,135);
  assert.equal(staffPosition(63,'Mi♭4').accidental,-1);
  assert.equal(staffPosition(63,'Re♯4').y,142.5);
  assert.deepEqual(spellStack([60,63,67],['k3','B3']),['Do4','Mi♭4','Sol4']);
  assert.deepEqual(spellStack([60,64,67],['B3','k3']),['Do4','Mi4','Sol4']);
  assert.deepEqual(spellStack([60,63,66,69],['k3','k3','k3']),['Do4','Mi♭4','Sol♭4','Si♭♭4']);
});
test('iki ses kayıtlarının nota adları hem frekansa hem aralık basamağına uyar', () => {
  const steps:Record<string,number[]>={k2:[1],B2:[1],k3:[2],B3:[2],T4:[3],triton:[3,4],T5:[4],k6:[5],B6:[5],k7:[6],B7:[6],octave:[7]};
  for(const kind of Object.keys(intervalTitles) as IntervalKind[]) {
    for(const pair of intervalPairsForTrack('ogretmenlik',kind)) {
      const notes=pair.names.map(parseSpelling);
      notes.forEach((note,i)=>assert.equal(note.midi,pair.midis[i],pair.id));
      assert.ok(steps[kind]!.includes(notes[1]!.step-notes[0]!.step),pair.id);
      pair.midis.forEach((m,i)=>staffPosition(m,pair.names[i]));
    }
  }
});
test('tüm üç/dört ses yapıları her kökte doğru diatonik aralıklarla yazılır', () => {
  const steps:Record<string,number[]>={k2:[1],B2:[1],k3:[2],B3:[2],T4:[3],triton:[3,4],T5:[4]};
  for(const [groups,generate] of [[triadGroups,triadsForTrack],[quadGroups,quadsForTrack]] as const) {
    for(const group of groups) group.variants.forEach((intervals,v)=>{
      for(const chord of generate('ogretmenlik',group.id,v)) {
        const notes=chord.names.map(parseSpelling);
        notes.forEach((note,i)=>assert.equal(note.midi,chord.midis[i],chord.id));
        intervals.forEach((interval,i)=>assert.ok(steps[interval]!.includes(notes[i+1]!.step-notes[i]!.step),chord.id));
      }
    });
  }
});
