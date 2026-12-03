import test from "node:test";
import assert from "node:assert/strict";
import { levelTwoRhythms, levelTwoCodes } from "../src/engine/levelTwoRhythms";
import {
  rhythmBeats,
  rhythmOnsets,
  rhythmSchedule,
  assessRhythm,
  rhythmAnswerWindow,
  rhythmCompletionDelay,
} from "../src/engine/basicRhythms";
test("100 numbered scores retain source order and exactly two complete 2/4 bars including rests", () => {
  assert.equal(levelTwoRhythms.length, 100);
  assert.equal(new Set(levelTwoRhythms.map((r) => r.id)).size, 100);
  for (const [i, r] of levelTwoRhythms.entries()) {
    assert.equal(r.id, `level2-${i + 1}`);
    assert.equal(r.measures?.length, 2);
    for (const bar of r.measures!)
      assert.ok(
        Math.abs(bar.reduce((sum, d) => sum + Math.abs(d), 0) - 2) < 1e-8,
        `${r.id}: ${bar}`,
      );
    assert.ok(Math.abs(rhythmBeats(r) - 4) < 1e-8);
  }
  assert.deepEqual(levelTwoCodes.slice(0, 4), [
    "AR|AR",
    "RA|RA",
    "AB|RA",
    "RB|RB",
  ]);
  assert.equal(levelTwoCodes[75], "TT|VV");
  assert.equal(levelTwoCodes[99], "IK|MI");
});
test("rests stay silent in playback and leading rests do not force an answer countdown", () => {
  assert.deepEqual(rhythmOnsets(levelTwoRhythms[0]!), [0, 2]);
  assert.deepEqual(rhythmOnsets(levelTwoRhythms[1]!), [1, 3]);
  assert.deepEqual(
    rhythmSchedule(levelTwoRhythms[1]!, 120, 2).reference,
    [1500, 2500],
  );
  assert.deepEqual(
    rhythmOnsets(levelTwoRhythms[4]!),
    [0, 0.5, 1.5, 2, 2.5, 3.5],
  );
  assert.equal(assessRhythm(levelTwoRhythms[1]!, 60, [0, 2000]).score, 100);
});
test("all 100 rhythms score correctly at the two tempo flexibility limits, with silence gaps retained", () => {
  for (const r of levelTwoRhythms)
    for (const bpm of [60, 120])
      for (const scale of [1 / 1.4, 1, 1 / 0.6]) {
        const onsets = rhythmOnsets(r);
        const taps = onsets.map(
          (at) => (((at - onsets[0]!) * 60000) / bpm) * scale,
        );
        assert.equal(
          assessRhythm(r, bpm, taps).score,
          100,
          `${r.id}/${bpm}/${scale}`,
        );
        assert.ok(taps.at(-1)! < rhythmAnswerWindow(r, bpm));
      }
});
test("a tap during a quarter rest is extra; tapping on every beat does not replace the missing silence", () => {
  const r = levelTwoRhythms[0]!;
  assert.equal(assessRhythm(r, 60, [0, 1000, 2000]).passed, false);
  assert.equal(assessRhythm(r, 60, [0, 1000, 2000, 3000]).score, 0);
  assert.ok(rhythmCompletionDelay(r, 120, 1) >= 1000);
  assert.equal(rhythmCompletionDelay(levelTwoRhythms[1]!, 120, 1), 620);
});
test("dotted rest, sixteenth rest and tuplet rest keep distinct written durations", () => {
  assert.deepEqual(
    levelTwoRhythms[53]!.measures![1],
    [0.75, 0.25, -0.75, 0.25],
  );
  assert.deepEqual(
    levelTwoRhythms[65]!.measures![1],
    [0.25, 0.75, -0.25, 0.75],
  );
  assert.deepEqual(levelTwoRhythms[75]!.measures![1], [
    -1 / 3,
    1 / 3,
    1 / 3,
    -1 / 3,
    1 / 3,
    1 / 3,
  ]);
});
