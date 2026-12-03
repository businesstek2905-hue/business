import { continuousCapture } from "./continuousCapture.web";
import { scaleRecordingHz, tuneScaleRecording } from "./scaleRecording";
import { createBufferCache } from "./bufferCache";
import { playbackLevel } from "./playbackLevel";
import { presentationTime } from "./presentationClock";
import { runScaleSequence } from "./scaleSequence";
import { playbackTiming, releaseCurve } from "./playbackEnvelope";
import { mixChord } from "./chordMix";
import { AudioService, MicrophoneError } from "./types";
import { recordingUri } from "./recordings";
import { playbackWindow } from "./playbackWindow";
const decoded = createBufferCache<AudioBuffer>();
/** Browser preview uses actual getUserMedia PCM; there is no simulated input. */
export function createAudioService(): AudioService {
  let context: AudioContext | undefined;
  let stream: MediaStream | undefined;
  let input: MediaStreamAudioSourceNode | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  const voices = new Set<() => void>();
  let capture: Awaited<ReturnType<typeof continuousCapture>> | undefined;
  let epoch = 0;
  function getContext() {
    if (!globalThis.AudioContext)
      throw new MicrophoneError(
        "Bu tarayıcı ses analizini desteklemiyor. Güncel Safari veya Chrome kullanın.",
      );
    context ??= new AudioContext();
    return context;
  }
  async function stop() {
    epoch++;
    const closingCapture=capture;capture=undefined;await closingCapture?.stop();
    for (const cancel of [...voices]) cancel();
    clearInterval(timer);
    timer = undefined;
    input?.disconnect();
    input = undefined;
    stream?.getTracks().forEach((t) => {
      t.onended = null;
      t.stop();
    });
    stream = undefined;
  }
  async function play(
    hz: number,
    recording?: number | string,
    options?: import("./types").PlaybackOptions,
    chord?: readonly number[],
    sequence?: { token: number; buffer: AudioBuffer; headroom?: number; onStart: (presentationTime?: number) => void },
  ) {
    if (!sequence) await stop();
    const token = sequence?.token ?? epoch;
    const ctx = getContext();
    await ctx.resume();
    if (token !== epoch) return;
    const buffers = sequence
      ? [sequence.buffer]
      : await Promise.all(
          (chord ?? [hz]).map(async (frequency) => {
            const uri = await recordingUri(
              frequency,
              chord ? undefined : recording,
            );
            return decoded.get(uri, async () => {
              const response = await fetch(uri);
              if (!response.ok) throw Error("Piyano kaydı yüklenemedi. Tekrar deneyin.");
              return ctx.decodeAudioData(await response.arrayBuffer());
            });
          }),
        );
    let buffer = buffers[0]!;
    if (chord) {
      const mixed = mixChord(buffers);
      buffer = ctx.createBuffer(1, mixed.samples.length, mixed.sampleRate);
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
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    const startAt = options?.scheduledAt === undefined
      ? ctx.currentTime
      : Math.max(ctx.currentTime, ctx.currentTime + (options.scheduledAt - performance.now()) / 1000 - window.attackDelay);
    const level = playbackLevel(buffer, window.offset) * (sequence?.headroom ?? 1);
    gain.gain.setValueAtTime(level, startAt);
    gain.gain.setValueCurveAtTime(
      releaseCurve().map((value) => value * level),
      startAt + fadeStart,
      fadeSeconds,
    );
    source.connect(gain);
    gain.connect(ctx.destination);
    await new Promise<void>((resolve) => {
      let ended = false;
      const finish = () => {
        if (ended) return;
        ended = true;
        source.disconnect();
        gain.disconnect();
        voices.delete(cancelPlayback);
        resolve();
      };
      source.onended = finish;
      const cancelPlayback = () => {
        source.stop();
        finish();
      };
      voices.add(cancelPlayback);
      source.start(startAt, window.offset, duration);
      options?.onStart?.();
      sequence?.onStart(presentationTime(ctx, startAt, window.attackDelay));
    });
  }
  return {
    async playScale(hz, options) {
      await stop();
      const token = epoch;
      const ctx = getContext();
      await ctx.resume();
      const buffers = new Map(
        await Promise.all(
          [...new Set(hz)].map(async (frequency) => {
            const uri = await recordingUri(scaleRecordingHz(frequency));
            const buffer = await decoded.get(uri, async () => {
              const response = await fetch(uri);
              if (!response.ok) throw Error("Piyano kaydı yüklenemedi. Tekrar deneyin.");
              return ctx.decodeAudioData(await response.arrayBuffer());
            });
            return [frequency, tuneScaleRecording(buffer, frequency, (channels, length, rate) => ctx.createBuffer(channels, length, rate))] as const;
          }),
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
    },
    play,
    playChord: (hz, options) => play(hz[0]!, undefined, options, hz),
    async playPCM(samples,sampleRate){
      await stop();if(!samples.length)return;const token=epoch,ctx=getContext();await ctx.resume();if(token!==epoch)return;
      const buffer=ctx.createBuffer(1,samples.length,sampleRate);buffer.copyToChannel(new Float32Array(samples),0);const source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);
      await new Promise<void>(resolve=>{let ended=false;const finish=()=>{if(ended)return;ended=true;source.disconnect();voices.delete(cancel);resolve();};const cancel=()=>{source.stop();finish();};voices.add(cancel);source.onended=finish;source.start();});
    },
    async start(onFrame, onError, options) {
      await stop();
      const token = epoch;
      if (!navigator.mediaDevices?.getUserMedia)
        throw new MicrophoneError(
          "Mikrofon için HTTPS veya localhost üzerinde açın.",
        );
      let acquired: MediaStream;
      try {
        acquired = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
            channelCount: 1,
          },
        });
      } catch (e) {
        const denied =
          e instanceof DOMException &&
          (e.name === "NotAllowedError" || e.name === "SecurityError");
        throw new MicrophoneError(
          denied
            ? "Mikrofon izni verilmedi. Tarayıcının site ayarlarından mikrofon erişimini açın."
            : "Mikrofon bulunamadı veya başka bir uygulama tarafından kullanılıyor.",
          denied,
        );
      }
      if (token !== epoch) {
        acquired.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = acquired;
      try {
        const ctx = getContext();
        await ctx.resume();
        if (token !== epoch) return;
        input = ctx.createMediaStreamSource(stream);
        if(options?.continuous){
          const active=await continuousCapture(ctx,input,onFrame);
          if(token!==epoch){await active.stop();return;}
          capture=active;
          stream.getAudioTracks().forEach(t=>{t.onended=()=>onError("Mikrofon bağlantısı kesildi. Tekrar bağlayıp deneyin.");});
          return;
        }
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 8192;
        input.connect(analyser);
        // Non-overlapping 128 ms frames at 16 kHz, resampled from actual hardware rate.
        timer = setInterval(() => {
          if (token !== epoch) return;
          const raw = new Float32Array(analyser.fftSize);
          analyser.getFloatTimeDomainData(raw);
          const length = 2048;
          const samples = new Float32Array(length);
          const offset =
            raw.length - Math.ceil((length * ctx.sampleRate) / 16000);
          for (let i = 0; i < length; i++) {
            const position = offset + (i * ctx.sampleRate) / 16000;
            const index = Math.floor(position);
            const fraction = position - index;
            samples[i] =
              raw[index]! * (1 - fraction) +
              (raw[index + 1] ?? raw[index]!) * fraction;
          }
          onFrame({ samples, sampleRate: 16000 });
        }, 128);
        stream.getAudioTracks().forEach((t) => {
          t.onended = () =>
            onError("Mikrofon bağlantısı kesildi. Tekrar bağlayıp deneyin.");
        });
      } catch (e) {
        await stop();
        throw e;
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
