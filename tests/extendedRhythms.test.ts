import test from "node:test";
import assert from "node:assert/strict";
import { levelThreeRhythms } from "../src/engine/levelThreeRhythms";
import {
  threeMeasureRhythms,
  threeMeasureCodes,
} from "../src/engine/threeMeasureRhythms";
import {
  fourMeasureRhythms,
  fourMeasureCodes,
} from "../src/engine/fourMeasureRhythms";
import {
  rhythmBeats,
  rhythmOnsets,
  rhythmSchedule,
  assessRhythm,
  rhythmCompletionDelay,
  rhythmAnswerWindow,
} from "../src/engine/basicRhythms";
test("uploaded third level retains 100 scores, 200 complete bars and all 149 ties", () => {
  assert.equal(levelThreeRhythms.length, 100);
  assert.equal(
    levelThreeRhythms.reduce((n, r) => n + r.durations.length, 0),
    1056,
  );
  assert.equal(
    levelThreeRhythms.reduce((n, r) => n + (r.tied?.length ?? 0), 0),
    149,
  );
  assert.equal(
    levelThreeRhythms.reduce((n, r) => n + rhythmOnsets(r).length, 0),
    907,
  );
  for (const r of levelThreeRhythms) {
    assert.equal(r.measures?.length, 2);
    for (const bar of r.measures!)
      assert.ok(Math.abs(bar.reduce((a, d) => a + Math.abs(d), 0) - 2) < 1e-8);
    for (const i of r.tied!) assert.ok(i > 0 && i < r.durations.length);
  }
});
test("ties are sustained instead of reattacked, including the final beat", () => {
  const r = levelThreeRhythms[0]!;
  assert.deepEqual(rhythmOnsets(r), [0, 1, 2]);
  assert.deepEqual(rhythmSchedule(r, 120, 2).reference, [1000, 1500, 2000]);
  assert.equal(rhythmCompletionDelay(r, 120, 1), 1120);
  assert.equal(assessRhythm(r, 120, [0, 500, 1000]).score, 100);
  assert.ok(!assessRhythm(r, 120, [0, 500, 1000, 1500]).passed);
});
test("each extended collection has 100 unique ordered phrases and complete 2/4 bars", () => {
  for (const [items, codes, bars] of [
    [threeMeasureRhythms, threeMeasureCodes, 3],
    [fourMeasureRhythms, fourMeasureCodes, 4],
  ] as const) {
    assert.equal(items.length, 100);
    assert.equal(
      new Set(codes.map((c) => c.code + "/" + c.tied.join(","))).size,
      100,
    );
    for (const [i, r] of items.entries()) {
      assert.ok(r.id.endsWith("-" + (i + 1)));
      assert.equal(r.measures?.length, bars);
      assert.ok(Math.abs(rhythmBeats(r) - bars * 2) < 1e-8);
      for (const bar of r.measures!)
        assert.ok(
          Math.abs(bar.reduce((a, d) => a + Math.abs(d), 0) - 2) < 1e-8,
        );
      for (const n of r.tied!)
        assert.ok(r.durations[n]! > 0 && r.durations[n - 1]! > 0);
    }
  }
});
test("progression introduces complexity in ten blocks and retains a clear final bar", () => {
  for (const codes of [threeMeasureCodes, fourMeasureCodes]) {
    assert.ok(codes.slice(0, 10).every((r) => /^[AB|]+$/.test(r.code)));
    assert.ok(codes.slice(40, 60).some((r) => /[RIJKM]/.test(r.code)));
    assert.ok(codes.slice(60, 70).every((r) => /[TV]/.test(r.code)));
    assert.ok(codes.slice(80, 90).every((r) => r.tied.length >= 1));
  }
});
test("all 300 new rhythms accept correct timing at both global tempo flexibility limits", () => {
  for (const r of [
    ...levelThreeRhythms,
    ...threeMeasureRhythms,
    ...fourMeasureRhythms,
  ])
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

test("from exercise 60 both extended collections include rests and valid ties without changing bar lengths", () => {
  for (const items of [threeMeasureRhythms, fourMeasureRhythms])
    for (const r of items.slice(59)) {
      assert.ok(
        r.durations.some((d) => d < 0),
        r.id,
      );
      assert.ok((r.tied?.length ?? 0) >= 1, r.id);
      assert.equal(
        rhythmOnsets(r).length,
        r.durations.filter((d) => d > 0).length - r.tied!.length,
      );
      for (const i of r.tied!)
        assert.ok(r.durations[i]! > 0 && r.durations[i - 1]! > 0);
    }
});
