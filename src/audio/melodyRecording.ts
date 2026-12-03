export function joinRecording(chunks: readonly Float32Array[]) {
  const pcm = new Float32Array(chunks.reduce((sum, c) => sum + c.length, 0));
  let offset = 0;
  for (const chunk of chunks) {
    pcm.set(chunk, offset);
    offset += chunk.length;
  }
  return pcm;
}
export function resampleRecording(
  samples: Float32Array,
  from: number,
  to = 16000,
) {
  if (from === to) return samples;
  const result = new Float32Array(Math.floor((samples.length * to) / from));
  for (let i = 0; i < result.length; i++) {
    const position = (i * from) / to,
      index = Math.floor(position),
      fraction = position - index;
    result[i] =
      samples[index]! * (1 - fraction) +
      (samples[index + 1] ?? samples[index]!) * fraction;
  }
  return result;
}
