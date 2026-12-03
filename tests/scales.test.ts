import { test } from "node:test";
import assert from "node:assert/strict";
import { scaleNotes, scaleTitles, ScaleKind } from "../src/engine/scales";
import { tracks } from "../src/engine/exercise";
test("diziler bölüm sınırlarında kalır, kromatik her yarım sesi kapsar ve majör/minör iki yönlü tepeyi yineler", () => {
  for (const { id: track } of tracks) {
    const chromatic = scaleNotes(track, "chromatic", "up");
    assert.equal(chromatic[0], track === "lise" ? 60 : 57);
    assert.equal(chromatic.at(-1), track === "lise" ? 72 : 76);
    for (let i = 1; i < chromatic.length; i++)
      assert.equal(chromatic[i]! - chromatic[i - 1]!, 1);
    for (const kind of Object.keys(scaleTitles) as ScaleKind[]) {
      if (track === "lise" && (kind.endsWith("minor") || kind === "kurdi" || kind === "hicaz")) {
        assert.throws(() => scaleNotes(track, kind, "up"));
        continue;
      }
      for (const direction of ["up", "down", "both"] as const) {
        const notes = scaleNotes(track, kind, direction);
        assert.ok(
          notes.every(
            (m) =>
              m >= (track === "lise" ? 60 : 57) &&
              m <= (track === "lise" ? 72 : 76),
          ),
        );
      }
      const up = scaleNotes(track, kind, "up"),
        down = scaleNotes(track, kind, "down");
      assert.deepEqual(scaleNotes(track, kind, "both"), [
        ...up,
        ...(kind === "chromatic" ? down.slice(1) : down),
      ]);
    }
  }
});
test("La minör türleri, melodik minörün doğal inişi ve Do majör notaları doğrudur", () => {
  const track = tracks.find((t) => t.id !== "lise")!.id;
  for (const kind of [
    "natural-minor",
    "harmonic-minor",
    "melodic-minor",
  ] as const) {
    const both = scaleNotes(track, kind, "both");
    assert.equal(both.length, 16);
    assert.deepEqual(both.slice(7, 9), [69, 69]);
  }
  assert.deepEqual(
    scaleNotes(track, "natural-minor", "up"),
    [57, 59, 60, 62, 64, 65, 67, 69],
  );
  assert.deepEqual(
    scaleNotes(track, "harmonic-minor", "up"),
    [57, 59, 60, 62, 64, 65, 68, 69],
  );
  assert.deepEqual(
    scaleNotes(track, "melodic-minor", "up"),
    [57, 59, 60, 62, 64, 66, 68, 69],
  );
  assert.deepEqual(
    scaleNotes(track, "melodic-minor", "down"),
    [69, 67, 65, 64, 62, 60, 59, 57],
  );
  assert.deepEqual(
    scaleNotes("lise", "major", "both"),
    [60, 62, 64, 65, 67, 69, 71, 72, 72, 71, 69, 67, 65, 64, 62, 60],
  );
  assert.deepEqual(
    scaleNotes("lise", "major", "up"),
    [60, 62, 64, 65, 67, 69, 71, 72],
  );
});
