import { basicRhythmSampleUri } from "./basicRhythmSample";
import { rhythmAudioCore } from "./basicRhythmCore";
export function createBasicRhythmAudio() {
  return rhythmAudioCore(
    async () => {
      const api = await import("react-native-audio-api");
      await api.AudioManager.setAudioSessionOptions({
        iosCategory: "playback",
        iosMode: "default",
        iosOptions: [],
      });
      await api.AudioManager.setAudioSessionActivity(true);
      return new api.AudioContext() as unknown as AudioContext;
    },
    async (context) => {
      const native =
        context as unknown as import("react-native-audio-api").AudioContext;
      return (await native.decodeAudioData(
        await basicRhythmSampleUri(),
      )) as unknown as AudioBuffer;
    },
  );
}
