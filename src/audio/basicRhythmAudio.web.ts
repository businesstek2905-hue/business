import { rhythmAudioCore } from "./basicRhythmCore";
import { basicRhythmSampleUri } from "./basicRhythmSample";
export function createBasicRhythmAudio() {
  return rhythmAudioCore(
    async () => new AudioContext({ latencyHint: "interactive" }),
    async (context) => {
      const response = await fetch(await basicRhythmSampleUri());
      if (!response.ok) throw new Error("Ritim kaydı yüklenemedi.");
      return context.decodeAudioData(await response.arrayBuffer());
    },
  );
}
