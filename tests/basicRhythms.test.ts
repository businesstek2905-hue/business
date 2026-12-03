import test from "node:test";
import assert from "node:assert/strict";
import {
  basicRhythms,
  rhythmOnsets,
  rhythmSchedule,
  assessRhythm,
} from "../src/engine/basicRhythms";
test("nine uploaded patterns preserve their order, note values and one-beat duration", () => {
  assert.deepEqual(
    basicRhythms.map((r) => r.durations),
    [
      [1],
      [0.5, 0.5],
      [0.5, 0.25, 0.25],
      [0.25, 0.25, 0.5],
      [0.25, 0.25, 0.25, 0.25],
      [0.25, 0.5, 0.25],
      [0.75, 0.25],
      [0.25, 0.75],
      [1 / 3, 1 / 3, 1 / 3],
    ],
  );
  for (const rhythm of basicRhythms) {
    assert.equal(
      rhythm.durations.reduce((a, b) => a + b, 0),
      1,
    );
    for (const bpm of [60, 90, 120]) {
      const taps = rhythmOnsets(rhythm).map((at) => (at * 60000) / bpm);
      assert.equal(assessRhythm(rhythm, bpm, taps).score, 100);
      assert.ok(assessRhythm(rhythm, bpm, [...taps, 999]).score < 100);
      assert.equal(assessRhythm(rhythm, bpm, []).score, 0);
    }
  }
});
test("triplets remain evenly spaced; syncopation and dotted notes are not rounded to eighths", () => {
  assert.deepEqual(rhythmOnsets(basicRhythms[5]), [0, 0.25, 0.75]);
  assert.deepEqual(rhythmOnsets(basicRhythms[6]), [0, 0.75]);
  assert.deepEqual(rhythmOnsets(basicRhythms[7]), [0, 0.25]);
  assert.deepEqual(rhythmOnsets(basicRhythms[8]), [0, 1 / 3, 2 / 3]);
  const timing = rhythmSchedule(basicRhythms[8], 120);
  assert.deepEqual(timing.count, [0, 500, 1000, 1500]);
  assert.equal(timing.readyAt, 2500);
  const missed = assessRhythm(basicRhythms[4], 120, [125, 250, 375]);
  assert.equal(missed.correct, 3);
  assert.equal(missed.missed, 1);
});

test("later attempts count twice, and audio schedule contains no answer countdown or starting cue", () => {
  const t = rhythmSchedule(basicRhythms[0], 120, 2);
  assert.equal(t.listenAt, 1000);
  assert.equal(t.readyAt, 1500);
  assert.deepEqual(t.count, [0, 500]);
  assert.ok(t.count.every((at) => at < t.listenAt));
  assert.equal(
    assessRhythm(basicRhythms[8], 120, [0, 500 / 3, 1000 / 3]).score,
    100,
  );
});

test("80 percent timing is accepted with the exact tap count; incomplete answers fail", () => {
  const rhythm = {
    id: "threshold",
    title: "threshold",
    durations: [0.2, 0.2, 0.2, 0.2, 0.2],
  };
  const pass = assessRhythm(
    { id: "timing80", title: "timing80", durations: Array(10).fill(0.1) },
    60,
    [0, 100, 200, 300, 400, 500, 600, 700, 800, 2500],
  );
  assert.equal(assessRhythm(rhythm, 60, [0, 200, 400, 600]).passed, false);
  assert.equal(pass.score, 80);
  assert.equal(pass.passed, true);
  const many = {
    id: "threshold79",
    title: "threshold79",
    durations: Array(19).fill(1 / 19),
  };
  const fail = assessRhythm(
    many,
    60,
    Array.from({ length: 15 }, (_, i) => (i * 1000) / 19),
  );
  assert.equal(fail.score, 79);
  assert.equal(fail.passed, false);
  assert.equal(assessRhythm(rhythm, 60, [0]).passed, false);
});
