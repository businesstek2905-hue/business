import { PlaybackOptions } from "./types";
/** Keep a short release tail and fade smoothly to zero, without shifting pitch. */
export function playbackTiming(
  window: { offset: number; duration: number },
  bufferDuration: number,
  options?: PlaybackOptions,
) {
  const available = Math.max(0, bufferDuration - window.offset);
  const body = Math.max(
    options?.minDuration ?? 0,
    Math.min(window.duration, options?.maxDuration ?? Infinity),
  );
  const tail = options?.tailSeconds ?? Math.min(0.25, body * 0.35);
  const duration = Math.min(available, body + tail);
  const fadeSeconds = Math.min(options?.releaseSeconds ?? 0.45, duration * (options?.releaseSeconds ? 0.8 : 0.45));
  return { duration, fadeSeconds, fadeStart: duration - fadeSeconds };
}
export function releaseCurve() {
  return Float32Array.from({ length: 64 }, (_, i) =>
    i === 63 ? 0 : Math.cos(((i / 63) * Math.PI) / 2) ** 2,
  );
}
