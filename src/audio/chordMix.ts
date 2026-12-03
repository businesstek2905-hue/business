import { playbackWindow } from "./playbackWindow";
/** Mix recorded PCM offline. Normalize each voice, align its attack, and cap the sum. */
export function mixChord(
  buffers: readonly {
    sampleRate: number;
    length: number;
    numberOfChannels: number;
    getChannelData: (channel: number) => Float32Array;
  }[],
) {
  if (buffers.length !== 3 && buffers.length !== 4)
    throw Error("Akor üç veya dört nota içermeli.");
  const windows = buffers.map(playbackWindow);
  const rate = buffers[0]!.sampleRate;
  const duration = Math.max(...windows.map((w) => w.duration));
  const samples = new Float32Array(Math.ceil(duration * rate));
  buffers.forEach((buffer, index) => {
    const window = windows[index]!;
    const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) =>
      buffer.getChannelData(i),
    );
    let peak = 0;
    for (
      let i = Math.floor(window.offset * buffer.sampleRate);
      i <
      Math.min(
        buffer.length,
        Math.ceil((window.offset + window.duration) * buffer.sampleRate),
      );
      i++
    )
      for (const channel of channels)
        peak = Math.max(peak, Math.abs(channel[i] ?? 0));
    const gain = 0.84 / buffers.length / Math.max(peak, 0.0005);
    for (
      let i = 0;
      i < Math.min(samples.length, Math.ceil(window.duration * rate));
      i++
    ) {
      const p = (window.offset + i / rate) * buffer.sampleRate;
      const j = Math.floor(p),
        fraction = p - j;
      let value = 0;
      for (const channel of channels)
        value +=
          (channel[j] ?? 0) * (1 - fraction) + (channel[j + 1] ?? 0) * fraction;
      samples[i]! += (value / channels.length) * gain;
    }
  });
  return { samples, sampleRate: rate };
}
