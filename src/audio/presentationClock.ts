/** Map the audio output clock to the screen's monotonic clock. */
export function presentationTime(
  context: {
    currentTime: number;
    baseLatency?: number;
    outputLatency?: number;
    getOutputTimestamp?: () => { contextTime?: number; performanceTime?: number };
  },
  startAt: number,
  attackDelay = 0,
) {
  const now = performance.now();
  const stamp = context.getOutputTimestamp?.();
  if (stamp?.contextTime && stamp.performanceTime &&
      Math.abs(now - stamp.performanceTime) < 1000) {
    return Math.max(now, stamp.performanceTime +
      (startAt + attackDelay - stamp.contextTime) * 1000);
  }
  return now + Math.max(0, startAt - context.currentTime + attackDelay +
    (context.baseLatency ?? 0) + (context.outputLatency ?? 0)) * 1000;
}

/** Cancel pending screen updates on Stop, navigation, or playback failure. */
export function presentAt(time: number | undefined, signal: AbortSignal, show: () => void) {
  if (signal.aborted) return;
  if (time === undefined || time <= performance.now()) { show(); return; }
  let timer: ReturnType<typeof setTimeout>;
  const cancel = () => { clearTimeout(timer); signal.removeEventListener('abort', cancel); };
  const tick = () => {
    if (signal.aborted) { cancel(); return; }
    const left = time - performance.now();
    if (left > 8) { timer = setTimeout(tick, Math.min(left, 16)); return; }
    cancel();
    show();
  };
  signal.addEventListener('abort', cancel, { once: true });
  timer = setTimeout(tick, Math.min(16, time - performance.now()));
}
