import { test } from "node:test";
import assert from "node:assert/strict";
import {
  quadGroups,
  quadsForTrack,
  chooseQuad,
  chooseMixedQuad,
} from "../src/engine/quads";
import { tracks } from "../src/engine/exercise";
import { mixChord } from "../src/audio/chordMix";
test("4 Ses listesi 7 grup 23 yapı halinde ardışık notalara dönüşür ve sınırlar korunur", () => {
  const expected = [
    [
      [3, 4, 5],
      [4, 5, 3],
      [5, 3, 4],
    ],
    [
      [4, 3, 5],
      [3, 5, 4],
      [5, 4, 3],
    ],
    [[3, 3, 3]],
    [
      [3, 3, 4],
      [3, 4, 2],
      [4, 2, 3],
      [2, 3, 3],
    ],
    [
      [3, 4, 3],
      [4, 3, 2],
      [3, 2, 3],
      [2, 3, 4],
    ],
    [
      [4, 3, 4],
      [3, 4, 1],
      [4, 1, 4],
      [1, 4, 3],
    ],
    [
      [4, 3, 3],
      [3, 3, 2],
      [3, 2, 4],
      [2, 4, 3],
    ],
  ];
  assert.equal(quadGroups.length, 7);
  assert.equal(
    quadGroups.reduce((n, g) => n + g.variants.length, 0),
    23,
  );
  for (const { id: track } of tracks)
    for (const group of quadGroups)
      for (let v = 0; v < group.variants.length; v++) {
        const chords = quadsForTrack(track, group.id, v);
        assert.ok(chords.length);
        for (const chord of chords) {
          assert.equal(chord.midis.length, 4);
          assert.deepEqual(
            chord.midis.slice(1).map((m, i) => m - chord.midis[i]!),
            expected[group.id - 1]![v],
          );
          assert.ok(
            chord.midis[0] >= (track === "lise" ? 60 : 57) &&
              chord.midis[3]! <= (track === "lise" ? 72 : 76),
          );
        }
      }
  const only = quadsForTrack("lise", 1, 0)[0]!;
  assert.equal(quadsForTrack("lise", 1, 0).length, 1);
  assert.equal(chooseQuad("lise", 1, 0, only.id).id, only.id);
  const seen = new Set<string>();
  for (let i = 0; i < 23; i++) {
    let call = 0;
    const chord = chooseMixedQuad("lise", undefined, () =>
      call++ === 0 ? (i + 0.5) / 23 : 0,
    );
    seen.add(`${chord.groupId}-${chord.variant}`);
    assert.notEqual(chooseMixedQuad("lise", chord.id, () => 0).id, chord.id);
  }
  assert.equal(seen.size, 23);
});
test("dört kayıt karışımı kırpılmadan dört sesi korur", () => {
  const size = 16000,
    rate = 16000;
  const frequencies = [261.625565, 311.126984, 391.995436, 523.251131];
  const buffers = frequencies.map((hz) => {
    const pcm = Float32Array.from({ length: size }, (_, i) =>
      Math.sin((2 * Math.PI * hz * i) / rate),
    );
    return {
      length: size,
      sampleRate: rate,
      numberOfChannels: 1,
      getChannelData: () => pcm,
    };
  });
  const { samples } = mixChord(buffers);
  assert.ok(samples.every((value) => Math.abs(value) <= 0.841));
  for (const hz of frequencies) {
    let a = 0,
      b = 0;
    for (let i = 0; i < samples.length; i++) {
      a += samples[i]! * Math.sin((2 * Math.PI * hz * i) / rate);
      b += samples[i]! * Math.cos((2 * Math.PI * hz * i) / rate);
    }
    assert.ok(Math.hypot(a, b) / samples.length > 0.09);
  }
});
