import test from "node:test";
import assert from "node:assert/strict";
import {
  assessRhythm,
  basicRhythms,
  rhythmOnsets,
  rhythmCompletionDelay,
} from "../src/engine/basicRhythms";
import { meterRhythmCollections } from "../src/engine/meterRhythms";
import { sixEightCollections } from "../src/engine/sixEightRhythms";
import { rhythmCollections } from "../src/engine/rhythmCollections";
test("a missing or extra tap always fails, even when almost all a long phrase matches", () => {
  for (const { items } of Object.values(rhythmCollections))
    for (const r of items) {
      const onsets = rhythmOnsets(r),
        taps = onsets.map((n) => (n - onsets[0]!) * 500);
      for (const wrong of [taps.slice(0, -1), [...taps, taps.at(-1)! + 75]]) {
        const result = assessRhythm(r, 120, wrong);
        assert.equal(result.passed, false, r.id);
        assert.equal(result.countMismatch, true);
        assert.ok(result.score < 80);
      }
    }
});
test("different short/long patterns cannot hide behind many repeated equal taps", () => {
  const cases = [
    [meterRhythmCollections.meter4Level1[48]!, 500],
    [sixEightCollections.sixEightLevel1[17]!, 1000 / 3],
  ] as const;
  for (const [r, gap] of cases) {
    const taps = rhythmOnsets(r).map((_, i) => i * gap),
      result = assessRhythm(r, 60, taps);
    assert.equal(result.countMismatch, false);
    assert.equal(result.passed, false, r.id);
    assert.ok(result.patternScore < 80);
  }
});
test("a two-note short example cannot confuse eighths and dotted eighths through tempo fitting", () => {
  assert.equal(assessRhythm(basicRhythms[1], 60, [0, 750]).passed, false);
  assert.equal(assessRhythm(basicRhythms[6], 60, [0, 500]).passed, false);
  assert.equal(assessRhythm(basicRhythms[1], 60, [0, 500]).score, 100);
  assert.equal(assessRhythm(basicRhythms[6], 60, [0, 750]).score, 100);
});
test("the final sounded note remains observable instead of discarding late extra taps", () => {
  assert.equal(
    rhythmCompletionDelay({ id: "quarter", title: "", durations: [1] }, 60, 1),
    1120,
  );
  assert.equal(
    rhythmCompletionDelay(
      { id: "eighths", title: "", durations: [0.5, 0.5] },
      120,
      1,
    ),
    370,
  );
  assert.equal(
    rhythmCompletionDelay(
      { id: "sixteenths", title: "", durations: [0.25, 0.25, 0.25, 0.25] },
      120,
      1,
    ),
    245,
  );
});

test("correct touch timing with 20–30ms human jitter is not penalized twice", () => {
  for (const jitter of [20, 30])
    for (const { items } of Object.values(rhythmCollections))
      for (const index of [0, 5, 17, 48, 59, 79, 99]) {
        const r = items[index];
        if (!r) continue;
        const onset = rhythmOnsets(r);
        if (onset.length < 3) continue;
        const taps = onset.map(
          (at, i) =>
            (at - onset[0]!) * 500 + (i ? Math.sin(i * 1.71) * jitter : 0),
        );
        const result = assessRhythm(r, 120, taps);
        assert.equal(
          result.passed,
          true,
          `${r.id}/${jitter}: ${JSON.stringify(result)}`,
        );
        assert.equal(result.countMismatch, false);
      }
});
