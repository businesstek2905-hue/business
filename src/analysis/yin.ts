export type Pitch = { hz: number; confidence: number; rms: number };
/** YIN cumulative mean normalized difference, with parabolic lag interpolation.
 * Bounds cover singing fundamentals, not arbitrary instrument spectra.
 */
export function detectPitch(
  samples: Float32Array,
  sampleRate: number,
): Pitch | null {
  const n = samples.length;
  if (n < 512 || sampleRate <= 0) return null;
  let mean = 0;
  for (const value of samples) mean += value / n;
  let energy = 0;
  for (const value of samples) energy += (value - mean) ** 2;
  const rms = Math.sqrt(energy / n);
  if (rms < 0.012) return null;
  const maxLag = Math.min(Math.floor(sampleRate / 70), Math.floor(n / 2) - 1);
  const minLag = Math.max(2, Math.floor(sampleRate / 1000));
  const difference = new Float32Array(maxLag + 1);
  const window = n - maxLag;
  let sum = 0;
  for (let lag = 1; lag <= maxLag; lag++) {
    let d = 0;
    for (let i = 0; i < window; i++)
      d += (samples[i]! - samples[i + lag]!) ** 2;
    sum += d;
    difference[lag] = sum === 0 ? 1 : (d * lag) / sum;
  }
  for (let lag = minLag; lag < maxLag; lag++) {
    if (difference[lag]! >= 0.15) continue;
    while (lag + 1 < maxLag && difference[lag + 1]! < difference[lag]!) lag++;
    const confidence = 1 - difference[lag]!;
    const a = difference[lag - 1]!,
      b = difference[lag]!,
      c = difference[lag + 1]!;
    const denominator = 2 * (2 * b - a - c);
    const refined = lag + (denominator ? (c - a) / denominator : 0);
    const hz = sampleRate / refined;
    return hz >= 70 && hz <= 1000 && confidence >= 0.85
      ? { hz, confidence, rms }
      : null;
  }
  return null;
}
