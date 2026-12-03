import { test } from "node:test";
import assert from "node:assert/strict";
import { comparePitch, StabilityGate } from "../src/engine/exercise";
test("La4 hedefi, La3 ölçümü: frekans korunur ve esnek modda doğru değerlendirilir", () => {
  const result = comparePitch(220, 440, "one-octave");
  assert.equal(result.correct, true);
  assert.equal(result.hz, 220);
  assert.equal(result.rawCents, -1200);
  assert.equal(result.cents, 0);
  assert.equal(result.octaveShift, -1);
  assert.equal(comparePitch(220, 440, "exact").correct, false);
  assert.equal(comparePitch(880, 440, "one-octave").correct, true);
});
test("esneklik farklı notayı, iki oktavı veya tolerans dışı perdeyi doğru saymaz", () => {
  for (const hz of [110, 1760, 246.94165, 233.08188])
    assert.equal(comparePitch(hz, 440, "one-octave").correct, false);
  for (const cents of [-34.9, 34.9])
    assert.equal(
      comparePitch(220 * 2 ** (cents / 1200), 440, "one-octave").correct,
      true,
    );
  for (const cents of [-35.1, 35.1])
    assert.equal(
      comparePitch(220 * 2 ** (cents / 1200), 440, "one-octave").correct,
      false,
    );
});
test("esnek mod kararlılık şartını ve gerçek oktav değişiminde sıfırlamayı korur", () => {
  const gate = new StabilityGate("one-octave");
  for (let t = 0; t < 800; t += 128)
    assert.equal(gate.feed(220, t, 440).verdict, undefined);
  assert.equal(gate.feed(220, 896, 440).verdict?.correct, true);
  assert.equal(gate.feed(440, 1024, 440).progress, 0);
});

test("35 cent toleransı, 0,80 saniye kararlılık ve iki yöndeki sınır korunur", () => {
  for (const cents of [-34.9, -30, 30, 34.9]) {
    const hz = 440 * 2 ** (cents / 1200);
    assert.equal(comparePitch(hz, 440, "exact").correct, true);
    const gate = new StabilityGate("exact");
    for (let t = 0; t < 800; t += 128)
      assert.equal(gate.feed(hz, t, 440).verdict, undefined);
    assert.equal(gate.feed(hz, 799, 440).verdict, undefined);
    assert.equal(gate.feed(hz, 800, 440).verdict?.correct, true);
  }
  for (const cents of [-35.1, 35.1])
    assert.equal(
      comparePitch(440 * 2 ** (cents / 1200), 440, "exact").correct,
      false,
    );
});
