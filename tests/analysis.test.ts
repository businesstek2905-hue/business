import { test } from "node:test";
import assert from "node:assert/strict";
import { detectPitch } from "../src/analysis/yin";
import { centsBetween, midiToHz, noteFromHz } from "../src/analysis/notes";
import { randomTarget, StabilityGate } from "../src/engine/exercise";
function tone(hz: number, harmonic = false) {
  return Float32Array.from(
    { length: 2048 },
    (_, i) =>
      0.3 * Math.sin((2 * Math.PI * hz * i) / 16000) +
      (harmonic ? 0.45 * Math.sin((4 * Math.PI * hz * i) / 16000) : 0),
  );
}
test("Türkçe nota ve oktav: La4=440, Do4≈261.626", () => {
  assert.equal(noteFromHz(440).name, "La");
  assert.equal(noteFromHz(440).octave, 4);
  assert.equal(noteFromHz(midiToHz(60)).name, "Do");
  assert.equal(noteFromHz(midiToHz(60)).octave, 4);
  assert.ok(Math.abs(centsBetween(880, 440) - 1200) < 1e-8);
});
test("YIN tüm egzersiz aralığında ve baskın üst harmonikte temel frekansı bulur", () => {
  for (let midi = 48; midi <= 76; midi++)
    for (const harmonic of [false, true]) {
      const hz = midiToHz(midi);
      const found = detectPitch(tone(hz, harmonic), 16000);
      assert.ok(found, `${midi}, harmonik=${harmonic}`);
      assert.ok(
        Math.abs(centsBetween(found.hz, hz)) < 5,
        `${midi}: ${found.hz}`,
      );
    }
});
test("sessizlik, düşük enerji ve deterministik gürültü nota üretmez", () => {
  assert.equal(detectPitch(new Float32Array(2048), 16000), null);
  assert.equal(
    detectPitch(
      tone(440).map((v) => v * 0.001),
      16000,
    ),
    null,
  );
  let seed = 12345;
  const noise = Float32Array.from({ length: 2048 }, () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return (seed / 2 ** 32 - 0.5) * 0.5;
  });
  assert.equal(detectPitch(noise, 16000), null);
});
test("kararlı doğru ve yanlış notaları değerlendirir; oktav affetmez", () => {
  for (const hz of [440, 466.164, 880]) {
    const gate = new StabilityGate();
    for (let t = 0; t < 800; t += 128)
      assert.equal(gate.feed(hz, t, 440).verdict, undefined);
    const state = gate.feed(hz, 896, 440);
    assert.equal(state.verdict?.correct, hz === 440);
  }
});
test("sessizlik, veri kesintisi, perde atlaması ve yavaş kayma kararlılığı sıfırlar", () => {
  const gate = new StabilityGate();
  gate.feed(440, 0, 440);
  gate.feed(440, 128, 440);
  assert.equal(gate.feed(null, 256, 440).progress, 0);
  gate.feed(440, 384, 440);
  assert.equal(gate.feed(440, 1000, 440).progress, 0);
  assert.equal(gate.feed(466, 1128, 440).progress, 0);
  const drift = new StabilityGate();
  for (let i = 0; i < 30; i++)
    assert.equal(
      drift.feed(440 * 2 ** ((i * 8) / 1200), i * 128, 440).verdict,
      undefined,
    );
});
test("rastgele nota aralık dışına çıkmaz ve bir önceki notayı tekrarlamaz", () => {
  for (const register of ["low", "high"] as const)
    for (const random of [() => 0, () => 0.999999]) {
      const n = randomTarget(register, 60, random);
      assert.notEqual(n.midi, 60);
      assert.ok(n.midi >= (register === "low" ? 57 : 60));
      assert.ok(n.midi <= (register === "low" ? 69 : 76));
    }
});
