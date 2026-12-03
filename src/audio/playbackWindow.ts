/** Skip only quiet padding; keep the recorded attack and natural decay.
 * Original bundled MP3 files remain byte-for-byte unchanged.
 */
export function playbackWindow(buffer: {
  sampleRate: number;
  length: number;
  numberOfChannels: number;
  getChannelData(channel: number): Float32Array;
}) {
  const block = Math.max(1, Math.round(buffer.sampleRate * 0.02));
  const energy = new Float32Array(Math.ceil(buffer.length / block));
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const pcm = buffer.getChannelData(channel);
    for (let i = 0; i < pcm.length; i += block) {
      let sum = 0;
      const end = Math.min(i + block, pcm.length);
      for (let j = i; j < end; j++) sum += pcm[j]! ** 2;
      energy[Math.floor(i / block)] = Math.max(
        energy[Math.floor(i / block)]!,
        Math.sqrt(sum / (end - i)),
      );
    }
  }
  let peak = 0;
  for (const rms of energy) peak = Math.max(peak, rms);
  if (peak < 0.0005) throw new Error("Ses kaydı sessiz veya okunamıyor.");
  const threshold = Math.max(0.0005, peak * 0.01);
  const first = energy.findIndex((rms) => rms >= threshold);
  let last = energy.length - 1;
  while (last > first && energy[last]! < threshold) last--;
  const offset = Math.max(0, (first * block) / buffer.sampleRate - 0.04);
  const end = Math.min(
    buffer.length / buffer.sampleRate,
    ((last + 1) * block) / buffer.sampleRate + 0.15,
  );
  return { offset, duration: end - offset, attackDelay: Math.max(0, (first * block) / buffer.sampleRate - offset) };
}
