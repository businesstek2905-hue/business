import { test } from "node:test";
import assert from "node:assert/strict";
import { playbackTiming, releaseCurve } from "../src/audio/playbackEnvelope";
test("tüm kayıt türlerinde kısa uzama ve sıfıra yumuşak sönüm, dosya sınırını aşmadan uygulanır", () => {
  for (const duration of [0.3, 0.9, 1, 3, 5]) {
    const timing = playbackTiming({ offset: 0.1, duration }, 10);
    assert.ok(timing.duration > duration && timing.duration <= duration + 0.25);
    assert.ok(timing.fadeSeconds > 0 && timing.fadeSeconds <= 0.45);
    assert.ok(
      Math.abs(timing.fadeStart + timing.fadeSeconds - timing.duration) < 1e-9,
    );
  }
  const fast = playbackTiming({ offset: 0, duration: 4 }, 5, {
    maxDuration: 0.3,
  });
  assert.ok(fast.duration > 0.3 && fast.duration < 0.5);
  const end = playbackTiming({ offset: 0.2, duration: 2 }, 2.2);
  assert.equal(end.duration, 2);
  const longer = playbackTiming({ offset: 0, duration: 3 }, 10, {
    minDuration: 4,
  });
  assert.ok(longer.duration >= 4);
  const curve = releaseCurve();
  assert.equal(curve[0], 1);
  assert.equal(curve.at(-1), 0);
  for (let i = 1; i < curve.length; i++)
    assert.ok(curve[i]! <= curve[i - 1]! && curve[i]! >= 0);
});

test('dinleme tekrarlarının sonunda daha uzun, sıfırda biten sönüm uygulanır', () => {
  const timing = playbackTiming({ offset: 0, duration: 5 }, 8, {
    minDuration: .5, maxDuration: .5, releaseSeconds: .9, tailSeconds: .65,
  });
  assert.equal(timing.duration, 1.15);
  assert.equal(timing.fadeSeconds, .9);
  assert.ok(timing.fadeStart < .5);
  assert.ok(timing.duration > .5 + .6);
});
