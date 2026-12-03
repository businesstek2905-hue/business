import { test } from "node:test";
import assert from "node:assert/strict";
import {
  chooseMixedInterval,
  intervalTitles,
  intervalPairsForTrack,
  IntervalKind,
} from "../src/engine/intervals";
import { chooseMixedTriad } from "../src/engine/triads";
test("karışık sınavlar her aralığı ve 33 akor yapısını kapsar, lise sınırını ve tekrar engelini korur", () => {
  const kinds = Object.keys(intervalTitles) as IntervalKind[];
  const seen = new Set<string>();
  for (let i = 0; i < kinds.length; i++) {
    let call = 0;
    const pair = chooseMixedInterval("lise", undefined, () =>
      call++ === 0 ? (i + 0.5) / kinds.length : 0,
    );
    const kind = kinds.find((k) =>
      intervalPairsForTrack("lise", k).some((p) => p.id === pair.id),
    );
    assert.ok(kind);
    seen.add(kind!);
    assert.ok(pair.midis[0] >= 60 && pair.midis[1] <= 72);
    assert.notEqual(chooseMixedInterval("lise", pair.id, () => 0).id, pair.id);
  }
  assert.equal(seen.size, 12);
  const structures = new Set<string>();
  for (let i = 0; i < 33; i++) {
    let call = 0;
    const chord = chooseMixedTriad("lise", undefined, () =>
      call++ === 0 ? (i + 0.5) / 33 : 0,
    );
    structures.add(`${chord.groupId}-${chord.variant}`);
    assert.ok(chord.midis[0] >= 60 && chord.midis[2] <= 72);
    assert.notEqual(chooseMixedTriad("lise", chord.id, () => 0).id, chord.id);
  }
  assert.equal(structures.size, 33);
});
