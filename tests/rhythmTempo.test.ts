import test from "node:test";
import assert from "node:assert/strict";
import {
  assessRhythm,
  rhythmOnsets,
  rhythmAnswerWindow,
  rhythmResultTier,
} from "../src/engine/basicRhythms";
import { levelOneRhythms } from "../src/engine/levelOneRhythms";
test("all 100 exercises accept 40 percent faster or slower tempo with small timing jitter", () => {
  for (const r of levelOneRhythms)
    for (const bpm of [60, 120])
      for (const scale of [1 / 1.4, 1, 1 / 0.6]) {
        const taps = rhythmOnsets(r).map(
          (at, i) => ((at * 60000) / bpm) * scale + (i ? (i % 2 ? 5 : -5) : 0),
        );
        assert.equal(assessRhythm(r, bpm, taps).score, 100, r.id);
        assert.ok(taps.at(-1)! < rhythmAnswerWindow(r, bpm));
      }
});
test("tempo flexibility preserves rhythm proportions and still penalizes missing and extra taps", () => {
  const r = levelOneRhythms[93]!;
  const taps = rhythmOnsets(r).map((at) => (at * 1000) / 0.6);
  assert.equal(assessRhythm(r, 60, taps).score, 100);
  assert.ok(assessRhythm(r, 60, taps.slice(0, 3)).score < 80);
  assert.ok(assessRhythm(r, 60, [...taps, ...taps]).score < 80);
  assert.ok(
    assessRhythm(
      r,
      60,
      taps.map((_, i) => i * 500),
    ).score < 80,
  );
  assert.ok(
    assessRhythm(
      r,
      60,
      taps.map((at) => at * 1.6),
    ).score < 80,
  );
});
test("feedback tiers respect success thresholds", () => {
  assert.deepEqual([0, 79, 80, 89, 90, 99, 100].map(rhythmResultTier), [
    "retry",
    "retry",
    "good",
    "good",
    "great",
    "great",
    "perfect",
  ]);
});

test("extra and misplaced taps cannot hide behind 80 percent onset matching", () => {
  const five = {
    id: "five",
    title: "five",
    durations: [0.2, 0.2, 0.2, 0.2, 0.2],
  };
  assert.equal(assessRhythm(five, 60, [0, 200, 400, 600]).score, 79);
  assert.equal(assessRhythm(five, 60, [0, 200, 400, 600]).passed, false);
  assert.equal(assessRhythm(five, 60, [0, 200, 400, 600, 1200]).passed, false);
  const four = {
    id: "four",
    title: "four",
    durations: [0.25, 0.25, 0.25, 0.25],
  };
  assert.equal(assessRhythm(four, 120, [0, 125, 250, 375, 390]).score, 75);
  assert.equal(assessRhythm(four, 120, [0, 125, 250, 375, 390]).passed, false);
  assert.equal(
    assessRhythm(
      four,
      120,
      Array.from({ length: 12 }, (_, i) => i * 35),
    ).passed,
    false,
  );
});
