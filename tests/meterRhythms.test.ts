import test from "node:test";
import assert from "node:assert/strict";
import {
  meterRhythmCollections,
  meterRhythmDefinitions,
  type MeterRhythmKey,
} from "../src/engine/meterRhythms";
import {
  rhythmBeats,
  rhythmOnsets,
  assessRhythm,
  rhythmSchedule,
  rhythmAnswerWindow,
} from "../src/engine/basicRhythms";
import { engraveRhythm } from "../src/engine/engraveRhythm";
import { rhythmGlyphs } from "../src/components/rhythmGlyphs";
test("3/4 and 4/4 each have five progressive collections of 100 unique complete scores", () => {
  assert.equal(Object.keys(meterRhythmCollections).length, 10);
  for (const key of Object.keys(meterRhythmCollections) as MeterRhythmKey[]) {
    const items = meterRhythmCollections[key],
      d = meterRhythmDefinitions[key];
    assert.equal(items.length, 100);
    assert.equal(
      new Set(d.rows.map((r) => r.code + "/" + r.tied.join(","))).size,
      100,
    );
    for (const [i, r] of items.entries()) {
      assert.equal(r.id, `${key}-${i + 1}`);
      assert.equal(r.meter, d.meter);
      assert.equal(r.measures?.length, d.bars);
      assert.ok(Math.abs(rhythmBeats(r) - d.meter * d.bars) < 1e-8);
      for (const bar of r.measures!)
        assert.ok(
          Math.abs(bar.reduce((sum, n) => sum + Math.abs(n), 0) - d.meter) <
            1e-8,
        );
      for (const n of r.tied!)
        assert.ok(n > 0 && r.durations[n]! > 0 && r.durations[n - 1]! > 0);
    }
    if (d.mode === "level1")
      assert.ok(
        items.every((r) => r.durations.every((n) => n > 0) && !r.tied?.length),
      );
    if (d.mode === "level2")
      assert.ok(items.every((r) => r.durations.some((n) => n < 0)));
    if (d.mode === "level3")
      assert.ok(items.every((r) => (r.tied?.length ?? 0) > 0));
    if (d.mode === "three" || d.mode === "four")
      assert.ok(
        items
          .slice(59)
          .every(
            (r) => r.durations.some((n) => n < 0) && (r.tied?.length ?? 0) > 0,
          ),
      );
  }
});
test("all 1000 scores preserve rest/tie timings at the two tempo limits and normal tempo", () => {
  for (const items of Object.values(meterRhythmCollections))
    for (const r of items)
      for (const scale of [1 / 1.4, 1, 1 / 0.6]) {
        const onset = rhythmOnsets(r),
          taps = onset.map((at) => (at - onset[0]!) * 500 * scale);
        assert.equal(assessRhythm(r, 120, taps).score, 100, r.id);
        assert.ok(taps.at(-1)! < rhythmAnswerWindow(r, 120));
        assert.equal(
          onset.length,
          r.durations.filter((n) => n > 0).length - (r.tied?.length ?? 0),
        );
      }
});
test("vector engraving prints the actual meter and exactly the source ties without invalid coordinates", () => {
  for (const items of Object.values(meterRhythmCollections))
    for (const r of items) {
      const score = engraveRhythm(r);
      assert.ok(
        score.xml.includes(
          r.meter === 3 ? rhythmGlyphs.timeThree : rhythmGlyphs.four,
        ),
      );
      assert.equal(
        (score.xml.match(/data-tie=/g) ?? []).length,
        r.tied?.length ?? 0,
      );
      assert.ok(!/NaN|undefined|Infinity/.test(score.xml), r.id);
      assert.ok(score.width > 0);
    }
  assert.equal(
    rhythmSchedule(meterRhythmCollections.meter3Level1[0]!, 120, 3).count
      .length,
    3,
  );
});
