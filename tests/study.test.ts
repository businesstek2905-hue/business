import { test } from "node:test";
import assert from "node:assert/strict";
import { studyPlan, runStudy } from "../src/engine/study";
import { intervalPairsForTrack, IntervalKind } from "../src/engine/intervals";
const kinds: IntervalKind[] = ["k2", "B2", "k3", "B3", "T4", "triton", "T5", "k6", "B6", "k7", "B7", "octave"];
test("her aralıkta her çift üç kez kalın–ince, dördüncüde birlikte çalınır", () => {
  for (const kind of kinds) {
    const pairs = intervalPairsForTrack("lise", kind);
    const plan = studyPlan(pairs);
    assert.equal(plan.length, pairs.length * 7);
    for (let i = 0; i < pairs.length; i++) {
      const part = plan.slice(i * 7, i * 7 + 7);
      assert.deepEqual(
        part.map((s) => s.voice),
        ["lower", "upper", "lower", "upper", "lower", "upper", "together"],
      );
      assert.deepEqual(
        part.map((s) => s.repetition),
        [1, 1, 2, 2, 3, 3, 4],
      );
      assert.deepEqual(
        part.map((s) => s.midi),
        [
          pairs[i]!.midis[0],
          pairs[i]!.midis[1],
          pairs[i]!.midis[0],
          pairs[i]!.midis[1],
          pairs[i]!.midis[0],
          pairs[i]!.midis[1],
          pairs[i]!.midis[0],
        ],
      );
      assert.ok(
        part.every((s) => s.pairIndex === i && s.midi >= 60 && s.midi <= 72),
      );
      if (i) assert.ok(pairs[i]!.midis[0] > pairs[i - 1]!.midis[0]);
    }
    assert.equal(studyPlan(pairs, 1)[0]?.pair.id, pairs[1]?.id);
  }
});
test("sıradaki nota önceki bitmeden başlamaz ve iptal sonraki notayı engeller", async () => {
  const plan = studyPlan(intervalPairsForTrack("lise", "k2"));
  const controller = new AbortController();
  const calls: string[] = [];
  let resolve!: () => void;
  const run = runStudy(
    plan,
    async (step) => {
      calls.push(step.voice);
      await new Promise<void>((r) => (resolve = r));
    },
    () => {},
    controller.signal,
    async () => {},
  );
  assert.deepEqual(calls, ["lower"]);
  controller.abort();
  resolve();
  assert.equal(await run, false);
  assert.deepEqual(calls, ["lower"]);
});
test("tüm çiftler sıralı tamamlanır; çalma hatası sonraki çifti başlatmaz", async () => {
  const plan = studyPlan(intervalPairsForTrack("lise", "T5"));
  const played: string[] = [];
  assert.equal(
    await runStudy(
      plan,
      async (s) => {
        played.push(s.pair.id + ":" + s.voice);
      },
      () => {},
      new AbortController().signal,
      async () => {},
    ),
    true,
  );
  assert.equal(played.length, plan.length);
  let count = 0;
  await assert.rejects(
    runStudy(
      plan,
      async () => {
        count++;
        throw Error("Ses yok");
      },
      () => {},
      new AbortController().signal,
      async () => {},
    ),
    /Ses yok/,
  );
  assert.equal(count, 1);
});

test("hız ayarı normal kaydı korur; hızlı modda ses süresini kısaltır", async () => {
  const { studyTiming } = await import("../src/engine/study");
  assert.deepEqual(studyTiming(1), { tempo: 1, maxDuration: undefined });
  assert.equal(studyTiming(2).maxDuration, 1.5);
  assert.equal(studyTiming(3).maxDuration, 1);
  assert.equal(studyTiming(99).tempo, 3);
  assert.equal(studyTiming(0).tempo, 1);
});
