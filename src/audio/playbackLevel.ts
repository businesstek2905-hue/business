type PCMBuffer = {
  sampleRate: number; length: number; numberOfChannels: number;
  getChannelData(channel: number): Float32Array;
};
const levels = new WeakMap<PCMBuffer, number>();
/** Match attack loudness for notes, recorded intervals and mixed chords, with peak headroom. */
export function playbackLevel(buffer: PCMBuffer, offset: number) {
  const saved = levels.get(buffer);
  if (saved !== undefined) return saved;
  const first = Math.floor(offset * buffer.sampleRate);
  const end = Math.min(buffer.length, first + Math.round(.65 * buffer.sampleRate));
  let sum = 0, peak = 0, count = 0;
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const pcm = buffer.getChannelData(channel);
    for (let i = first; i < buffer.length; i++) {
      const value = pcm[i]!;
      peak = Math.max(peak, Math.abs(value));
      if (i < end) { sum += value * value; count++; }
    }
  }
  const rms = Math.sqrt(sum / Math.max(1, count));
  const gain = Math.min(8, .16 / Math.max(.0005, rms), .85 / Math.max(.0005, peak));
  levels.set(buffer, gain);
  return gain;
}
