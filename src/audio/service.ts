import { scaleRecordingHz, tuneScaleRecording } from "./scaleRecording";
import { playbackLevel } from "./playbackLevel";
import { presentationTime } from "./presentationClock";
import { runScaleSequence } from "./scaleSequence";
import { playbackTiming, releaseCurve } from "./playbackEnvelope";
import { mixChord } from "./chordMix";
import { AudioService, MicrophoneError } from "./types";
import { recordingUri } from "./recordings";
import { playbackWindow } from "./playbackWindow";
type NativeAPI = typeof import("react-native-audio-api");
export function createAudioService(): AudioService {
  let api: NativeAPI | undefined;
  let context: InstanceType<NativeAPI["AudioContext"]> | undefined;
  let recorder: InstanceType<NativeAPI["AudioRecorder"]> | undefined;
  let epoch = 0;
  const voices = new Set<() => void>();
  let interruption: { remove(): void } | undefined;
  let route: { remove(): void } | undefined;
  async function load() {
    try {
      api ??= await import("react-native-audio-api");
      return api;
    } catch {
      throw new MicrophoneError(
        "Ses altyapısı açılamadı. Expo Go yerine DuyDuy development build sürümünü açın.",
      );
    }
  }
  async function stop() {
    epoch++;
    interruption?.remove();
    interruption = undefined;
    route?.remove();
    route = undefined;
    for (const cancel of [...voices]) cancel();
    if (recorder) {
      recorder.clearOnAudioReady();
      recorder.clearOnError();
      if (recorder.isRecording()) await recorder.stop();
    }
    if (api) await api.AudioManager.setAudioSessionActivity(false);
  }
  async function play(
    hz: number,
    recording?: number | string,
    options?: import("./types").PlaybackOptions,
    chord?: readonly number[],
    sequence?: {
      token: number;
      buffer: Awaited<
        ReturnType<InstanceType<NativeAPI["AudioContext"]>["decodeAudioData"]>
      >;
      headroom?: number; onStart: (presentationTime?: number) => void;
    },
  ) {
    if (!sequence) await stop();
    const token = sequence?.token ?? epoch;
    const { AudioContext, AudioManager } = await load();
    if (token !== epoch) return;
    AudioManager.setAudioSessionOptions({
      iosCategory: "playback",
      iosMode: "default",
      iosOptions: [],
    });
    await AudioManager.setAudioSessionActivity(true);
    if (token !== epoch) {
      await AudioManager.setAudioSessionActivity(false);
      return;
    }
    context ??= new AudioContext();
    await context.resume();
    if (token !== epoch) return;
    const buffers = sequence
      ? [sequence.buffer]
      : await Promise.all(
          (chord ?? [hz]).map(async (frequency) => {
            const uri = await recordingUri(
              frequency,
              chord ? undefined : recording,
            );
            return context!.decodeAudioData(uri);
          }),
        );
    let buffer = buffers[0]!;
    if (chord) {
      const mixed = mixChord(buffers);
      buffer = context.createBuffer(1, mixed.samples.length, mixed.sampleRate);
      buffer.copyToChannel(mixed.samples, 0);
    }
    if (token !== epoch) return;
    const window = playbackWindow(buffer);
    const { duration, fadeSeconds, fadeStart } = playbackTiming(
      window,
      buffer.length / buffer.sampleRate,
      options,
    );
    options?.onDuration?.(duration);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const gain = context.createGain();
    const startAt = options?.scheduledAt === undefined
      ? context.currentTime
      : Math.max(context.currentTime, context.currentTime + (options.scheduledAt - performance.now()) / 1000 - window.attackDelay);
    const level = playbackLevel(buffer, window.offset) * (sequence?.headroom ?? 1);
    gain.gain.setValueAtTime(level, startAt);
    gain.gain.setValueCurveAtTime(
      releaseCurve().map((value) => value * level),
      startAt + fadeStart,
      fadeSeconds,
    );
    source.connect(gain);
    gain.connect(context.destination);
    await new Promise<void>((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        source.disconnect();
        gain.disconnect();
        voices.delete(cancelPlayback);
        resolve();
      };
      const timer = setTimeout(finish, duration * 1000 + 500);
      const cancelPlayback = () => {
        try {
          source.stop();
        } finally {
          finish();
        }
      };
      voices.add(cancelPlayback);
      source.onEnded = finish;
      source.start(startAt, window.offset, duration);
      options?.onStart?.();
      sequence?.onStart(presentationTime(context!, startAt, window.attackDelay));
    });
    if (!sequence && token === epoch)
      await AudioManager.setAudioSessionActivity(false);
  }
  return {
    async playScale(hz, options) {
      await stop();
      const token = epoch;
      const { AudioContext, AudioManager } = await load();
      if (token !== epoch || options.signal.aborted) return;
      AudioManager.setAudioSessionOptions({
        iosCategory: "playback",
        iosMode: "default",
        iosOptions: [],
      });
      await AudioManager.setAudioSessionActivity(true);
      if (token !== epoch || options.signal.aborted) {
        await AudioManager.setAudioSessionActivity(false);
        return;
      }
      context ??= new AudioContext();
      const ctx = context;
      await ctx.resume();
      const buffers = new Map(
        await Promise.all(
          [...new Set(hz)].map(
            async (frequency) =>
              [
                frequency,
                tuneScaleRecording(
                  await ctx.decodeAudioData(await recordingUri(scaleRecordingHz(frequency))),
                  frequency,
                  (channels, length, rate) => ctx.createBuffer(channels, length, rate),
                ),
              ] as const,
          ),
        ),
      );
      if (token !== epoch || options.signal.aborted) return;
      await runScaleSequence(
        hz,
        options,
        (frequency, timing, onStart) =>
          play(frequency, undefined, timing, undefined, {
            token,
            headroom: options.sustainTogether ? 1 / Math.sqrt(options.sustainGroupSize ?? hz.length) : 1,
            buffer: buffers.get(frequency)!,
            onStart,
          }),
        () => token === epoch,
      );
      if (token === epoch) await AudioManager.setAudioSessionActivity(false);
    },
    play,
    playChord: (hz, options) => play(hz[0]!, undefined, options, hz),
    async playPCM(samples,sampleRate){
      await stop();if(!samples.length)return;const token=epoch;const {AudioContext,AudioManager}=await load();
      AudioManager.setAudioSessionOptions({iosCategory:"playback",iosMode:"default",iosOptions:[]});await AudioManager.setAudioSessionActivity(true);if(token!==epoch)return;
      context??=new AudioContext();await context.resume();if(token!==epoch)return;
      const buffer=context.createBuffer(1,samples.length,sampleRate);buffer.copyToChannel(new Float32Array(samples),0);const source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);
      await new Promise<void>(resolve=>{let ended=false;const finish=()=>{if(ended)return;ended=true;source.disconnect();voices.delete(cancel);resolve();};const cancel=()=>{source.stop();finish();};voices.add(cancel);source.onEnded=finish;source.start();});
      if(token===epoch)await AudioManager.setAudioSessionActivity(false);
    },
    async start(onFrame, onError, options) {
      await stop();
      const token = epoch;
      const { AudioRecorder, AudioManager } = await load();
      const permission = await AudioManager.requestRecordingPermissions();
      if (token !== epoch) return;
      if (permission !== "Granted")
        throw new MicrophoneError(
          "Mikrofon izni verilmedi. Cihaz ayarlarından DuyDuy için mikrofon erişimini açın.",
          true,
        );
      AudioManager.setAudioSessionOptions({
        iosCategory: "record",
        iosMode: "measurement",
        iosOptions: [],
      });
      await AudioManager.setAudioSessionActivity(true);
      if (token !== epoch) {
        await AudioManager.setAudioSessionActivity(false);
        return;
      }
      recorder ??= new AudioRecorder();
      const configured = recorder.onAudioReady(
        { sampleRate: 16000, bufferLength: options?.continuous ? 512 : 2048, channelCount: 1 },
        ({ buffer }) => {
          if (token === epoch)
            onFrame({
              samples: buffer.getChannelData(0),
              sampleRate: buffer.sampleRate,
            });
        },
      );
      if (configured.status === "error") {
        await stop();
        throw new MicrophoneError(
          "Mikrofon analiz akışı hazırlanamadı. Tekrar deneyin.",
        );
      }
      AudioManager.observeAudioInterruptions(true);
      interruption = AudioManager.addSystemEventListener(
        "interruption",
        (event) => {
          if (event.type === "began" && token === epoch)
            onError(
              "Ses oturumu başka bir uygulama tarafından kesildi. Tekrar deneyin.",
            );
        },
      );
      route = AudioManager.addSystemEventListener("routeChange", (event) => {
        if (
          token === epoch &&
          ["OldDeviceUnavailable", "NoSuitableRouteForCategory"].includes(
            event.reason,
          )
        )
          onError("Mikrofon bağlantısı değişti. Tekrar deneyin.");
      });
      recorder.onError(() => {
        if (token === epoch)
          onError(
            "Mikrofon bağlantısı kesildi. Başka ses uygulamalarını kapatıp tekrar deneyin.",
          );
      });
      let result;
      try {
        result = await recorder.start();
      } catch (e) {
        await stop();
        throw e;
      }
      if (token !== epoch) {
        await stop();
        return;
      }
      if (result.status === "error") {
        await stop();
        throw new MicrophoneError(
          "Mikrofon başlatılamadı. Cihaz bağlantısını ve mikrofon izinlerini kontrol edin.",
        );
      }
    },
    stop,
    async dispose() {
      await stop();
      await context?.close();
      context = undefined;
    },
  };
}
