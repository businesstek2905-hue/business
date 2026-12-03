import test from 'node:test';
import assert from 'node:assert/strict';
import { courses, readMelodyCourse } from '../src/engine/melodyCurriculum';
import { hicazMelodies, hicazMediumMelodies } from '../src/engine/hicazMelodies';
import { kurdiEasyMelodies, kurdiMediumMelodies } from '../src/engine/kurdiMelodies';

test('Supplied modal scores join their level without changing rhythm or playback octave', () => {
  for (const [mode, easy, medium] of [['hicaz', hicazMelodies, hicazMediumMelodies], ['kurdi', kurdiEasyMelodies, kurdiMediumMelodies]] as const) {
    for (const [level, supplied] of [['easy', easy], ['medium', medium]] as const) {
      const combined = readMelodyCourse(`course-${mode}-${level}-24`)!.melodies!;
      assert.equal(combined.length, 40 + supplied.length);
      assert.deepEqual(combined.slice(0, 40), courses[`${mode}-${level}-24`]);
      for (let i = 0; i < supplied.length; i++) {
        assert.deepEqual(combined[40+i].map(n => [n.midi, n.beats]), supplied[i].map(n => [n.midi-12, n.beats]));
      }
    }
    assert.equal(readMelodyCourse(`course-${mode}-hard-24`)!.melodies!.length, 40);
    assert.equal(readMelodyCourse(`course-${mode}-easy-34`)!.melodies!.length, 40);
  }
});
