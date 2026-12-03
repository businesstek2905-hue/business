import { test } from "node:test";
import assert from "node:assert/strict";
import { runScaleSequence, scaleTiming } from "../src/audio/scaleSequence";
import { playbackTiming } from "../src/audio/playbackEnvelope";
import { staffPosition } from "../src/analysis/staff";
test("dizi başlangıcı iki kat yavaştır ve önceki notanın sönümü sonrakiyle örtüşür", () => {
  assert.equal(scaleTiming(1).spacing, 1.02 * 2);
  for (const speed of [1, 1.5, 2, 3]) {
    const timing = scaleTiming(speed);
    const audio = playbackTiming({ offset: 0, duration: 4 }, 10, {
      maxDuration: timing.maxDuration,
    });
    assert.ok(audio.duration > timing.spacing);
    assert.ok(audio.duration < timing.spacing * 2);
    assert.ok(Math.abs(audio.fadeStart - timing.spacing) < 1e-9);
  }
});
test("sıradaki nota önceki bitmeden başlar; durdurma yeni notaları engeller", async () => {
  const controller = new AbortController();
  let active = 0,
    overlap = false;
  await runScaleSequence(
    [261, 294],
    { speed: () => 3, onNote: () => {}, signal: controller.signal },
    async (_hz, _timing, start) => {
      active++;
      overlap ||= active > 1;
      start();
      await new Promise((resolve) => setTimeout(resolve, 900));
      active--;
    },
    () => true,
  );
  assert.equal(overlap, true);
  assert.equal(active, 0);
  const stop = new AbortController();
  let count = 0;
  await runScaleSequence(
    [261, 294, 330],
    { speed: () => 3, onNote: () => {}, signal: stop.signal },
    async (_hz, _timing, start) => {
      count++;
      start();
      stop.abort();
    },
    () => true,
  );
  assert.equal(count, 1);
});
test("dizekte Do4 ek çizgide, Mi4 alt çizgide; kromatik diyez aynı basamakta", () => {
  assert.equal(staffPosition(60).y, 150);
  assert.deepEqual(staffPosition(60).ledgers, [150]);
  assert.equal(staffPosition(64).y, 135);
  assert.equal(staffPosition(72).y, 97.5);
  assert.equal(staffPosition(61).y, staffPosition(60).y);
  assert.equal(staffPosition(61).sharp, true);
  assert.equal(staffPosition(60).sharp, false);
  assert.deepEqual(staffPosition(57).ledgers, [150, 165]);
});

test("dizi turu otomatik başa döner ve kullanıcı durdurunca yeni tur başlamaz", async () => {
  const controller = new AbortController(),
    indices: number[] = [];
  await runScaleSequence(
    [261, 294],
    {
      speed: () => 3,
      loop: true,
      signal: controller.signal,
      onNote: (index) => {
        indices.push(index);
        if (indices.length === 3) controller.abort();
      },
    },
    async (_hz, _timing, start) => {
      start();
    },
    () => true,
  );
  assert.deepEqual(indices, [0, 1, 0]);
});

test("dinleme tekrarında ilk nota son nota girince de sürer", async () => {
  const timing: { maxDuration?: number; minDuration?: number }[] = [];
  await runScaleSequence([261, 294, 392, 523], {
    speed: () => 3, sustainTogether: true,
    signal: new AbortController().signal, onNote: () => {},
  }, async (_hz, options, start) => { timing.push(options); start(); }, () => true);
  assert.equal(timing.length, 4);
  assert.equal(timing[0]!.minDuration, 2);
  assert.equal(timing[3]!.minDuration, 0.5);
  assert.ok(timing[0]!.minDuration! > 3 * 0.5);
});

test('tekrar sınırında önceki grubun sönümü yeni grupla örtüşür', async () => {
  const timing: { maxDuration?: number; minDuration?: number; tailSeconds?: number; releaseSeconds?: number }[] = [];
  await runScaleSequence([261, 294, 261, 294, 261, 294], {
    speed: () => 3, sustainTogether: true, sustainGroupSize: 2,
    signal: new AbortController().signal, onNote: () => {},
  }, async (_hz, options, start) => { timing.push(options); start(); }, () => true);
  assert.deepEqual(timing.map(t => t.minDuration), [1, .5, 1, .5, 1, .5]);
  for (const i of [1, 3]) {
    const envelope = playbackTiming({ offset: 0, duration: 5 }, 8, timing[i]);
    assert.ok(envelope.duration > .5);
    assert.equal(envelope.fadeSeconds, .9);
    assert.ok(envelope.fadeStart < .5);
  }
});
