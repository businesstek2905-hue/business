import test from "node:test";
import assert from "node:assert/strict";
import { QuestionSequence } from "../src/engine/questionSequence";
import { randomTarget, Track } from "../src/engine/exercise";
import {
  chooseInterval,
  chooseMixedInterval,
  intervalPairsForTrack,
  intervalTitles,
  IntervalKind,
} from "../src/engine/intervals";
import {
  chooseMixedTriad,
  triadGroups,
  triadsForTrack,
} from "../src/engine/triads";
import {
  chooseMixedQuad,
  quadGroups,
  quadsForTrack,
} from "../src/engine/quads";
function rng() {
  let seed = 385;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}
test("single-note sessions cover the whole prescribed range before repeating, with no consecutive duplicate", () => {
  for (const track of ["lise", "ogretmenlik", "konservatuvar"] as Track[]) {
    const seq = new QuestionSequence(),
      r = rng();
    let prev: number | undefined;
    const size = track === "lise" ? 13 : 20;
    for (let cycle = 0; cycle < 3; cycle++) {
      const seen = new Set();
      for (let i = 0; i < size; i++) {
        const q = randomTarget("low", prev, r, track, seq);
        assert.notEqual(q.midi, prev);
        assert.ok(
          q.midi >= (track === "lise" ? 60 : 57) &&
            q.midi <= (track === "lise" ? 72 : 76),
        );
        seen.add(q.midi);
        prev = q.midi;
      }
      assert.equal(seen.size, size);
    }
  }
});
test("all 12 interval kinds occur once per mixed round, only supplied recordings within track limits", () => {
  for (const track of ["lise", "ogretmenlik", "konservatuvar"] as Track[]) {
    const seq = new QuestionSequence(),
      r = rng();
    let prev: string | undefined;
    const kinds = Object.keys(intervalTitles) as IntervalKind[];
    for (let cycle = 0; cycle < 5; cycle++) {
      const seen = new Set();
      for (let i = 0; i < kinds.length; i++) {
        const q = chooseMixedInterval(track, prev, r, seq);
        assert.notEqual(q.id, prev);
        const kind = kinds.find((k) =>
          intervalPairsForTrack(track, k).some((p) => p.id === q.id),
        );
        assert.ok(kind);
        seen.add(kind);
        prev = q.id;
      }
      assert.equal(seen.size, kinds.length);
    }
  }
});
test("individual interval sessions cover every recording before repeating", () => {
  for (const kind of Object.keys(intervalTitles) as IntervalKind[]) {
    const all = intervalPairsForTrack("konservatuvar", kind),
      seq = new QuestionSequence(),
      r = rng(),
      seen = new Set();
    let prev: string | undefined;
    for (let i = 0; i < all.length; i++) {
      const q = chooseInterval("konservatuvar", prev, r, kind, seq);
      seen.add(q.id);
      prev = q.id;
    }
    assert.equal(seen.size, all.length);
  }
});
test("three- and four-note mixed sessions balance families and inversions, preserving user-defined stacks", () => {
  for (const track of ["lise", "ogretmenlik", "konservatuvar"] as Track[])
    for (const voices of [3, 4]) {
      const groups = voices === 3 ? triadGroups : quadGroups,
        choose = voices === 3 ? chooseMixedTriad : chooseMixedQuad,
        forTrack = voices === 3 ? triadsForTrack : quadsForTrack;
      const seq = new QuestionSequence(),
        r = rng();
      let prev: string | undefined;
      const variants = new Map<string, number>();
      for (let round = 0; round < 12; round++) {
        const families = new Set();
        for (let i = 0; i < groups.length; i++) {
          const q = choose(track, prev, r, seq);
          assert.notEqual(q.id, prev);
          assert.equal(q.midis.length, voices);
          assert.ok(
            forTrack(track, q.groupId, q.variant).some((c) => c.id === q.id),
          );
          families.add(q.groupId);
          const key = `${q.groupId}-${q.variant}`;
          variants.set(key, (variants.get(key) ?? 0) + 1);
          prev = q.id;
        }
        assert.equal(families.size, groups.length);
      }
      for (const g of groups) {
        const counts = g.variants.map(
          (_, i) => variants.get(`${g.id}-${i}`) ?? 0,
        );
        assert.ok(Math.max(...counts) - Math.min(...counts) <= 1);
      }
    }
});
test("separate sessions start fresh and tiny pools stay valid", () => {
  const a = new QuestionSequence(),
    b = new QuestionSequence();
  assert.deepEqual(
    randomTarget("low", undefined, () => 0, "lise", a),
    randomTarget("low", undefined, () => 0, "lise", b),
  );
  const entry = { item: 42, id: "only", family: "x", structure: "x", root: 60 };
  assert.equal(a.pick([entry], "only"), 42);
});
