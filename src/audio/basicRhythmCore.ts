import { presentationTime } from "./presentationClock";
export function rhythmAudioCore(
  load: () => Promise<AudioContext>,
  loadSample: (context: AudioContext) => Promise<AudioBuffer>,
) {
  let disposed = false;
  let opening: Promise<AudioContext> | undefined;
  let ctx: AudioContext | undefined,
    buffer: AudioBuffer | undefined,
    hit: AudioBuffer | undefined,
    epoch = 0;
  const voices = new Set<AudioBufferSourceNode>();
  let output: GainNode | undefined;
  let preparedTap: AudioBufferSourceNode | undefined;
  let preparedAccentTap: AudioBufferSourceNode | undefined;
  let accented = false;
  function sourceFor(sample: AudioBuffer, level = 1) {
    if (!ctx) return;
    output ??= ctx.createGain();
    if (output.gain.value !== 0.5) {
      output.gain.value = 0.5;
      output.connect(ctx.destination);
    }
    const source = ctx.createBufferSource();
    source.buffer = sample;
    let gain: GainNode | undefined;
    if (level === 1) source.connect(output);
    else {
      gain = ctx.createGain();
      gain.gain.value = level;
      source.connect(gain);
      gain.connect(output);
    }
    voices.add(source);
    source.onended = () => {
      voices.delete(source);
      source.disconnect();
      gain?.disconnect();
    };
    return source;
  }
  function sound(at: number, sample: AudioBuffer | undefined, level = 1) {
    if (sample) sourceFor(sample, level)?.start(at);
  }
  function prepareTap() {
    if (hit && !disposed) {
      preparedTap = sourceFor(hit, accented ? 0.4 : 1);
      if (accented) preparedAccentTap = sourceFor(hit);
    }
  }
  function stop() {
    epoch++;
    for (const source of voices) {
      try {
        source.stop();
      } catch {}
    }
    voices.clear();
    preparedTap?.disconnect();
    preparedTap = undefined;
    preparedAccentTap?.disconnect();
    preparedAccentTap = undefined;
  }
  return {
    async play(count: readonly number[], reference: readonly number[], accentFirst = false, referenceAccents: readonly number[] = []) {
      stop();
      accented = accentFirst;
      const token = epoch;
      ctx ??= await (opening ??= load());
      if (disposed || token !== epoch) return null;
      await ctx.resume();
      if (token !== epoch) return null;
      if (!buffer) {
        buffer = ctx.createBuffer(
          1,
          Math.round(ctx.sampleRate * 0.09),
          ctx.sampleRate,
        );
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          const t = i / ctx.sampleRate;
          data[i] =
            Math.sin(2 * Math.PI * 1100 * t) *
            Math.exp(-t * 65) *
            Math.min(1, t / 0.001) *
            Math.min(1, (0.09 - t) / 0.01);
        }
      }
      hit ??= await loadSample(ctx);
      if (disposed || token !== epoch) return null;
      // Keep the mobile output awake throughout listening and answering.
      // The inaudible signal avoids restarting a sleeping output on each touch.
      const warm = ctx.createBuffer(1, 128, ctx.sampleRate);
      warm.getChannelData(0).fill(1e-7);
      const keepAlive = sourceFor(warm);
      if (keepAlive) {
        keepAlive.loop = true;
        keepAlive.start();
      }
      prepareTap();
      const start = ctx.currentTime + 0.08;
      count.forEach((at, index) => sound(start + at / 1000, buffer, accentFirst ? (index === 0 ? 1 : 0.25) : 0.5));
      reference.forEach((at, index) => sound(start + at / 1000, hit, accented && !referenceAccents.includes(index) ? 0.4 : 1));
      return presentationTime(ctx, start);
    },
    tap(accent = false) {
      if (ctx?.state !== "running") return;
      const source = accent && accented ? preparedAccentTap : preparedTap;
      const unused = accent && accented ? preparedTap : preparedAccentTap;
      unused?.disconnect();
      if (unused) voices.delete(unused);
      preparedTap = undefined;
      preparedAccentTap = undefined;
      // No decoding, gain-node allocation, or assessment before the hit starts.
      if (source) source.start(0);
      else sound(0, hit, accented && !accent ? 0.4 : 1);
      prepareTap();
    },
    stop,
    async dispose() {
      disposed = true;
      stop();
      const current = ctx ?? (await opening?.catch(() => undefined));
      await current?.close();
      ctx = undefined;
    },
  };
}
