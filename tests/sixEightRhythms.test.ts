import test from "node:test";
import assert from "node:assert/strict";
import {
  compoundCells,
  sixEightCollections,
  sixEightDefinitions,
  type SixEightKey,
} from "../src/engine/sixEightRhythms";
import {
  rhythmBeats,
  rhythmOnsets,
  assessRhythm,
  rhythmLead,
  rhythmSchedule,
} from "../src/engine/basicRhythms";
import { engraveRhythm } from "../src/engine/engraveRhythm";
import { rhythmGlyphs } from "../src/components/rhythmGlyphs";
import { meterRhythmCollections } from "../src/engine/meterRhythms";
test("all 6/8 cells are one dotted-quarter pulse and each bar is six eighth notes", () => {
  for (const ds of Object.values(compoundCells))
    assert.ok(Math.abs(ds.reduce((sum, d) => sum + Math.abs(d), 0) - 1) < 1e-8);
  assert.equal(Object.keys(sixEightCollections).length, 5);
  for (const key of Object.keys(sixEightCollections) as SixEightKey[]) {
    const d = sixEightDefinitions[key],
      items = sixEightCollections[key];
    assert.equal(items.length, 100);
    assert.equal(
      new Set(d.rows.map((r) => r.code + "/" + r.tied.join(","))).size,
      100,
    );
    for (const [i, r] of items.entries()) {
      assert.equal(r.id, `${key}-${i + 1}`);
      assert.equal(r.meter, 6);
      assert.equal(r.measures?.length, d.bars);
      assert.ok(Math.abs(rhythmBeats(r) - 2 * d.bars) < 1e-8);
      for (const bar of r.measures!)
        assert.ok(
          Math.abs(bar.reduce((sum, v) => sum + Math.abs(v) * 3, 0) - 6) < 1e-8,
        );
      for (const n of r.tied!)
        assert.ok(n > 0 && r.durations[n]! > 0 && r.durations[n - 1]! > 0);
    }
    if (d.mode === "level1")
      assert.ok(
        items.every(
          (r) => r.durations.every((n) => n > 0) && r.tied?.length === 0,
        ),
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
test("3/4 and 6/8 always count three, including subsequent questions; other meters retain 4 then 2", () => {
  for (const r of [
    sixEightCollections.sixEightLevel1[0]!,
    meterRhythmCollections.meter3Level1[0]!,
  ])
    for (const first of [true, false]) {
      assert.equal(rhythmLead(r, first), 3);
      assert.equal(
        rhythmSchedule(r, 120, rhythmLead(r, first)).count.length,
        3,
      );
    }
  const r = meterRhythmCollections.meter4Level1[0]!;
  assert.equal(rhythmLead(r, true), 4);
  assert.equal(rhythmLead(r, false), 2);
  assert.equal(
    rhythmLead({ id: "legacy", title: "", durations: [1] }, true),
    4,
  );
});
test("compound eighths engrave as normal beamed eighths, never as triplets, with correct signature and ties", () => {
  for (const items of Object.values(sixEightCollections))
    for (const r of items) {
      const xml = engraveRhythm(r).xml;
      assert.ok(xml.includes('data-meter="6/8"'));
      assert.ok(xml.includes(rhythmGlyphs.six));
      assert.ok(xml.includes(rhythmGlyphs.eight));
      assert.ok(!xml.includes(rhythmGlyphs.three));
      assert.ok(!/NaN|undefined|Infinity/.test(xml));
      assert.equal((xml.match(/data-tie=/g) ?? []).length, r.tied?.length ?? 0);
    }
});
test("all 500 compound rhythms grade correct dotted-quarter timing at both tempo flexibility limits", () => {
  for (const items of Object.values(sixEightCollections))
    for (const r of items)
      for (const scale of [1 / 1.4, 1, 1 / 0.6]) {
        const onset = rhythmOnsets(r);
        assert.equal(
          onset.length,
          r.durations.filter((d) => d > 0).length - (r.tied?.length ?? 0),
        );
        assert.equal(
          assessRhythm(
            r,
            120,
            onset.map((at) => (at - onset[0]!) * 500 * scale),
          ).score,
          100,
          r.id,
        );
      }
  const r = {
    id: "6/8-triplets",
    title: "",
    meter: 6 as const,
    durations: [...compoundCells.D, ...compoundCells.D],
  };
  rhythmSchedule(r, 60, 3).reference.forEach((at, i) =>
    assert.ok(Math.abs(at - (3000 + (i * 1000) / 3)) < 1e-8),
  );
});
