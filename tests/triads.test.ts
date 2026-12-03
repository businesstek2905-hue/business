import { test } from "node:test";
import assert from "node:assert/strict";
import {
  triadGroups,
  triadsForTrack,
  chooseTriad,
  triadVariantLabel,
} from "../src/engine/triads";
import { mixChord } from "../src/audio/chordMix";
import { comparePitch } from "../src/engine/exercise";
import { midiToHz } from "../src/analysis/notes";
test("11 grup ve 33 yapı kullanıcının ardışık listesiyle aynı sıradadır", () => {
  const expected = [
    [
      [2, 5],
      [5, 5],
      [5, 2],
    ],
    [
      [3, 4],
      [4, 5],
      [5, 3],
    ],
    [
      [4, 3],
      [3, 5],
      [5, 4],
    ],
    [
      [3, 3],
      [3, 6],
      [6, 3],
    ],
    [
      [3, 7],
      [7, 2],
      [2, 3],
    ],
    [
      [7, 3],
      [3, 2],
      [2, 7],
    ],
    [
      [4, 7],
      [7, 1],
      [1, 4],
    ],
    [
      [7, 4],
      [4, 1],
      [1, 7],
    ],
    [
      [4, 6],
      [6, 2],
      [2, 4],
    ],
    [
      [7, 5],
      [5, 7],
      [4, 4],
    ],
    [
      [6, 4],
      [4, 2],
      [2, 6],
    ],
  ];
  assert.equal(triadGroups.length, 11);
  for (const group of triadGroups) {
    assert.equal(group.variants.length, 3);
    group.variants.forEach((_v, i) => {
      const chord = triadsForTrack("lise", group.id, i)[0]!;
      assert.deepEqual(
        [chord.midis[1] - chord.midis[0], chord.midis[2] - chord.midis[1]],
        expected[group.id - 1]![i],
      );
      for (const track of ["lise", "ogretmenlik", "konservatuvar"] as const) {
        const choices = triadsForTrack(track, group.id, i);
        assert.ok(choices.length > 0);
        assert.ok(
          choices.every((c) =>
            c.midis.every(
              (m) =>
                m >= (track === "lise" ? 60 : 57) &&
                m <= (track === "lise" ? 72 : 76),
            ),
          ),
        );
        assert.equal(new Set(choices.map((c) => c.id)).size, choices.length);
      }
    });
  }
  assert.deepEqual(triadsForTrack("lise", 1, 0)[0]?.midis, [60, 62, 67]);
  assert.equal(triadsForTrack("lise", 10, 0).length, 1);
  assert.equal(
    chooseTriad("lise", 10, 0, "triad-10-0-60", () => 0).id,
    "triad-10-0-60",
  );
  assert.equal(triadVariantLabel(10, 2), "3. yapı");
  assert.equal(triadVariantLabel(2, 2), "2. çevrim");
  assert.throws(() => triadsForTrack("lise", 99, 0));
});
test("üç ses aynı oktav kaymasını korur; farklı ses ve oktav atlaması reddedilir", () => {
  const first = comparePitch(midiToHz(48), midiToHz(60), "one-octave");
  assert.equal(
    comparePitch(midiToHz(50), midiToHz(62), "one-octave", first.octaveShift)
      .correct,
    true,
  );
  assert.equal(
    comparePitch(midiToHz(55), midiToHz(67), "one-octave", first.octaveShift)
      .correct,
    true,
  );
  assert.equal(
    comparePitch(midiToHz(67), midiToHz(67), "one-octave", first.octaveShift)
      .correct,
    false,
  );
  assert.equal(
    comparePitch(midiToHz(50), midiToHz(67), "one-octave", first.octaveShift)
      .correct,
    false,
  );
});
test("PCM karışımı kayıtları değiştirmeden hizalar, perdeleri korur ve taşmaz", () => {
  const frequencies = [261.625565, 293.664768, 391.995436];
  const buffers = frequencies.map((hz, i) => {
    const sampleRate = [16000, 44100, 48000][i]!;
    const pad = [0.1, 0.3, 0.5][i]!;
    const pcm = new Float32Array(Math.ceil((pad + 0.65) * sampleRate));
    for (let j = Math.ceil(pad * sampleRate); j < pcm.length; j++)
      pcm[j] = 0.6 * Math.sin(2 * Math.PI * hz * (j / sampleRate - pad));
    return {
      sampleRate,
      length: pcm.length,
      numberOfChannels: 1,
      getChannelData: () => pcm,
    };
  });
  const originals = buffers.map((b) => b.getChannelData().slice());
  const mix = mixChord(buffers);
  assert.equal(mix.sampleRate, 16000);
  assert.ok(mix.samples.every((x) => Math.abs(x) <= 0.841));
  frequencies.forEach((hz) => {
    let re = 0,
      im = 0;
    const start = 1600,
      n = 6400;
    for (let i = 0; i < n; i++) {
      const sample = mix.samples[start + i]!;
      re += sample * Math.cos((2 * Math.PI * hz * i) / mix.sampleRate);
      im += sample * Math.sin((2 * Math.PI * hz * i) / mix.sampleRate);
    }
    assert.ok(Math.hypot(re, im) / n > 0.08);
  });
  buffers.forEach((b, i) => assert.deepEqual(b.getChannelData(), originals[i]));
  assert.throws(() => mixChord([]));
});
