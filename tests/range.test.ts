import { test } from "node:test";
import assert from "node:assert/strict";
import { randomTarget } from "../src/engine/exercise";
test("lise için her iki kayıt seçeneğinde yalnızca Do4–Do5 ve tüm 13 nota seçilebilir", () => {
  for (const register of ["low", "high"] as const) {
    const notes = new Set<number>();
    for (let i = 0; i < 1000; i++) {
      const note = randomTarget(register, undefined, () => i / 1000, "lise");
      assert.ok(note.midi >= 60 && note.midi <= 72);
      notes.add(note.midi);
    }
    assert.equal(notes.size, 13);
    assert.notEqual(randomTarget(register, 60, () => 0, "lise").midi, 60);
    assert.notEqual(
      randomTarget(register, 72, () => 0.999999, "lise").midi,
      72,
    );
  }
});
test("diğer hazırlık alanlarının aralıkları korunur", () => {
  for (const track of ["ogretmenlik", "konservatuvar"] as const) {
    assert.equal(randomTarget("low", undefined, () => 0, track).midi, 57);
    assert.equal(
      randomTarget("high", undefined, () => 0.999999, track).midi,
      76,
    );
  }
});
