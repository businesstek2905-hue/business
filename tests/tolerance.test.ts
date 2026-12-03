import { test } from "node:test";
import assert from "node:assert/strict";
import {
  comparePitch,
  StabilityGate,
  toleranceForExercise,
  HOLD_MS,
  ATTEMPT_MS,
} from "../src/engine/exercise";
test("çalışmalar 45, sınavlar 35 cent kullanır; sınırlar ve oktav koşulu korunur", () => {
  assert.equal(toleranceForExercise(), 45);
  assert.equal(toleranceForExercise(true), 35);
  assert.equal(HOLD_MS, 800);
  assert.equal(ATTEMPT_MS, 12000);
  for (const exam of [false, true])
    for (const cents of [-45.1, -44.9, -35.1, -34.9, 34.9, 35.1, 44.9, 45.1]) {
      const tolerance = toleranceForExercise(exam),
        hz = 440 * 2 ** (cents / 1200);
      assert.equal(
        comparePitch(hz, 440, "exact", undefined, tolerance).correct,
        Math.abs(cents) <= tolerance,
      );
      const gate = new StabilityGate("exact", tolerance);
      for (let time = 0; time < 800; time += 100)
        assert.equal(gate.feed(hz, time, 440).verdict, undefined);
      assert.equal(
        gate.feed(hz, 800, 440).verdict?.correct,
        Math.abs(cents) <= tolerance,
      );
      assert.equal(
        comparePitch(hz / 2, 440, "one-octave", -1, tolerance).correct,
        Math.abs(cents) <= tolerance,
      );
      assert.equal(
        comparePitch(hz / 2, 440, "one-octave", 0, tolerance).correct,
        false,
      );
    }
  assert.equal(
    comparePitch(466.163762, 440, "exact", undefined, 45).correct,
    false,
  );
});
