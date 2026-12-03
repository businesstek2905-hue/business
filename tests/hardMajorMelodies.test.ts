import assert from "node:assert/strict";
import test from "node:test";
import { hardMajorMelodies, hardMajorScores } from "../src/engine/hardMajorMelodies";
import { parseMelodyScore } from "../src/engine/melodyScore";

test("hard major library has forty distinct four-measure 2/4 phrases", () => {
  assert.equal(hardMajorScores.length, 40);
  assert.equal(new Set(hardMajorScores).size, 40);
  const dummyPitches = Object.fromEntries("cdefgabhij".split("").map(letter => [letter, { midi: 60, spelling: "Do4" }]));
  hardMajorScores.forEach((score, index) => {
    const bars = score.split("|");
    assert.equal(bars.length, 4, `Exercise ${index + 1}`);
    bars.forEach((bar, measure) => {
      const beats = parseMelodyScore(bar, dummyPitches).reduce((sum, note) => sum + note.beats, 0);
      assert.ok(Math.abs(beats - 2) < 1e-8, `Exercise ${index + 1}, measure ${measure + 1}: ${beats} beats`);
    });
    const notes = hardMajorMelodies[index]!;
    assert.ok([60, 72].includes(notes.at(-1)!.midi), `Exercise ${index + 1} resolves to tonic`);
    assert.ok(notes.every(note => note.midi >= 60 && note.midi <= 76 && [0, 2, 4, 5, 7, 9, 11].includes(note.midi % 12)));
  });
});
