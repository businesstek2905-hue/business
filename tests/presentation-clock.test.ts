import { test } from 'node:test';
import assert from 'node:assert/strict';
import { presentationTime, presentAt } from '../src/audio/presentationClock';
import { scaleNotes } from '../src/engine/scales';
import { staffPosition } from '../src/analysis/staff';

test('ses çıkışı saati, kayıt başlangıcındaki boşlukla birlikte görsele aktarılır', () => {
  const now = performance.now();
  const time = presentationTime({ currentTime: 10.1,
    getOutputTimestamp: () => ({ contextTime: 10, performanceTime: now - 5 }),
  }, 10.1, 0.04);
  assert.ok(Math.abs(time - (now + 135)) < 2);
  const fallback = presentationTime({ currentTime: 1, baseLatency: .02, outputLatency: .05 }, 1, .04);
  assert.ok(fallback >= now + 109 && fallback < now + 120);
});

test('görsel ses anından önce değişmez; durdurulmuş notanın gecikmiş görseli gösterilmez', async () => {
  let shown = false;
  const controller = new AbortController();
  presentAt(performance.now() + 80, controller.signal, () => { shown = true; });
  assert.equal(shown, false);
  await new Promise(resolve => setTimeout(resolve, 110));
  assert.equal(shown, true);
  shown = false;
  presentAt(performance.now() + 40, controller.signal, () => { shown = true; });
  controller.abort();
  await new Promise(resolve => setTimeout(resolve, 65));
  assert.equal(shown, false);
});

test('inici majör ve La minörlerde her notanın dizek konumu aşağı iner', () => {
  for (const kind of ['major', 'natural-minor', 'harmonic-minor', 'melodic-minor'] as const) {
    const notes = scaleNotes('ogretmenlik', kind, 'down');
    for (let i = 1; i < notes.length; i++) {
      assert.ok(notes[i]! < notes[i-1]!);
      assert.ok(staffPosition(notes[i]!).y > staffPosition(notes[i-1]!).y);
    }
  }
});
