import { test } from "node:test";
import assert from "node:assert/strict";
import { examSummary } from "../src/engine/exams";
test("10/20/25 soruluk sınavlar tam bitişte doğru, yanlış ve yüzdeyi hesaplar", () => {
  for (const total of [10, 20, 25] as const) {
    assert.deepEqual(examSummary(Array(total).fill(true), total), {
      total,
      correct: total,
      wrong: 0,
      percent: 100,
    });
    const correct = Math.floor(total * 0.6);
    assert.deepEqual(
      examSummary(
        Array.from({ length: total }, (_, i) => i < correct),
        total,
      ),
      { total, correct, wrong: total - correct, percent: 60 },
    );
    assert.equal(examSummary(Array(total).fill(false), total).percent, 0);
    assert.throws(() => examSummary(Array(total - 1).fill(true), total));
    assert.throws(() => examSummary(Array(total + 1).fill(true), total));
  }
});
