import { test } from "node:test";
import assert from "node:assert/strict";
import { playbackWindow } from "../src/audio/playbackWindow";
test("kaydın sesli bölümünü korur, uzun sessiz kenarları atlar ve PCM verisini değiştirmez", () => {
  const samples = new Float32Array(12000);
  for (let i = 200; i < 2200; i++) samples[i] = 0.2 * Math.sin(i * 0.3);
  const original = samples.slice();
  const window = playbackWindow({
    sampleRate: 1000,
    length: samples.length,
    numberOfChannels: 1,
    getChannelData: () => samples,
  });
  assert.ok(window.offset < 0.2);
  assert.ok(window.offset + window.duration > 2.2);
  assert.ok(window.duration < 3);
  assert.deepEqual(samples, original);
});
test("tamamen sessiz kaydı geçerli nota gibi çalmaz", () => {
  const samples = new Float32Array(12000);
  assert.throws(
    () =>
      playbackWindow({
        sampleRate: 1000,
        length: samples.length,
        numberOfChannels: 1,
        getChannelData: () => samples,
      }),
    /sessiz/,
  );
});
