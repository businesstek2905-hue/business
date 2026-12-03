import test from "node:test";
import assert from "node:assert/strict";
import {
  levelOneRhythms,
  levelOneCodes,
  rhythmCells,
} from "../src/engine/levelOneRhythms";
import {
  rhythmBeats,
  rhythmOnsets,
  rhythmSchedule,
  assessRhythm,
} from "../src/engine/basicRhythms";
test("100 numbered source images become exactly two 2/4 measures with four beats", () => {
  assert.equal(levelOneRhythms.length, 100);
  assert.equal(new Set(levelOneRhythms.map((r) => r.id)).size, 100);
  for (const [i, r] of levelOneRhythms.entries()) {
    assert.equal(r.id, `level1-${i + 1}`);
    assert.equal(r.bars?.length, 2);
    for (const bar of r.bars!)
      assert.ok(
        Math.abs(
          bar
            .flatMap((cell) => [...rhythmCells[cell]])
            .reduce((a, b) => a + b, 0) - 2,
        ) < 1e-12,
        `${i + 1}`,
      );
    assert.ok(Math.abs(rhythmBeats(r) - 4) < 1e-12);
    for (const bpm of [60, 90, 120]) {
      const timing = rhythmSchedule(r, bpm),
        beat = 60000 / bpm;
      assert.ok(Math.abs(timing.readyAt - 8 * beat) < 1e-8);
      const taps = rhythmOnsets(r).map((at) => at * beat);
      assert.equal(assessRhythm(r, bpm, taps).score, 100);
      assert.ok(assessRhythm(r, bpm, taps.slice(0, -1)).score < 100);
      assert.ok(assessRhythm(r, bpm, [...taps, 4 * beat - 1]).score < 100);
    }
  }
});
test("source examples preserve half notes, dotted rhythms and exact triplet subdivisions", () => {
  assert.deepEqual(levelOneRhythms[0]!.durations, [1, 1, 2]);
  assert.deepEqual(levelOneRhythms[1]!.durations, [1, 0.5, 0.5, 2]);
  assert.deepEqual(
    levelOneRhythms[49]!.durations,
    [1, 0.75, 0.25, 0.5, 0.5, 1],
  );
  assert.deepEqual(
    levelOneRhythms[63]!.durations,
    [1, 0.25, 0.75, 1, 0.25, 0.75],
  );
  assert.deepEqual(levelOneRhythms[80]!.durations, [
    1,
    1 / 3,
    1 / 3,
    1 / 3,
    1,
    1 / 3,
    1 / 3,
    1 / 3,
  ]);
  assert.equal(levelOneCodes[99], "FT|FT");
  const beats = rhythmOnsets(levelOneRhythms[99]!);
  assert.ok(Math.abs(beats[4]! - 4 / 3) < 1e-12);
  assert.ok(Math.abs(beats.at(-1)! - 11 / 3) < 1e-12);
});
