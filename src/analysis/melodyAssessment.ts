import { detectPitch } from "./yin";
export type MelodyPitchFrame = { time: number; hz: number | null; rms: number };
export type SungNote = {
  start: number;
  end: number;
  midi: number;
  separate?: boolean;
};
export type MelodyTarget = { midi: number; seconds: number };
export type MelodyNoteResult = {
  index: number;
  expected: number;
  heard: number | null;
  cents: number | null;
  pitchCorrect: boolean;
  rhythmCorrect: boolean;
  seconds: number | null;
  expectedSeconds: number;
};
export type MelodyAssessment = {
  notes: MelodyNoteResult[];
  pitchScore: number;
  rhythmScore: number;
  missing: number;
  extra: number;
  octaveShift: number;
  tempoPercent: number | null;
  passed: boolean;
  detected: number;
};
const median = (values: number[]) => {
  const a = [...values].sort((x, y) => x - y);
  return a.length ? a[Math.floor(a.length / 2)]! : 0;
};
const midi = (hz: number) => 69 + 12 * Math.log2(hz / 440);
export function* melodyPitchFrames(
  pcm: Float32Array,
  sampleRate: number,
): Generator<MelodyPitchFrame> {
  const window = Math.round(sampleRate * 0.128),
    hop = Math.max(1, Math.round(sampleRate * 0.016));
  for (let offset = 0; offset + window <= pcm.length; offset += hop) {
    const samples = pcm.subarray(offset, offset + window),
      pitch = detectPitch(samples, sampleRate);
    const center = offset + Math.floor(window / 2),
      half = Math.round(sampleRate * 0.016);
    let energy = 0;
    for (let i = center - half; i < center + half; i++) energy += pcm[i]! ** 2;
    yield {
      time: center / sampleRate,
      hz: pitch?.hz ?? null,
      rms: Math.sqrt(energy / (2 * half)),
    };
  }
}
export function segmentMelody(frames: readonly MelodyPitchFrame[]): SungNote[] {
  type Run = {
    start: number;
    last: number;
    values: number[];
    key: number;
    peak: number;
    dip: number;
    dipAt: number | null;
    articulated: boolean;
  };
  const runs: Run[] = [];
  let current: Run | undefined;
  for (const frame of frames) {
    if (!frame.hz || frame.rms < 0.008) {
      if (current && frame.rms < current.peak * 0.45) {
        current.dip = Math.min(current.dip, Math.max(0.0001, frame.rms));
        current.dipAt ??= frame.time;
      }
      continue;
    }
    const value = midi(frame.hz),
      key = Math.round(value);
    let attack = false;
    if (current && key === current.key) {
      if (frame.rms < current.peak * 0.45) {
        current.dip = Math.min(current.dip, frame.rms);
        current.dipAt ??= frame.time;
      }
      attack =
        current.dipAt !== null &&
        frame.time - current.dipAt >= 0.032 &&
        frame.rms > current.dip * 1.8 &&
        frame.rms > current.peak * 0.55 &&
        frame.time - current.start > 0.12;
    }
    if (
      !current ||
      key !== current.key ||
      frame.time - current.last > 0.09 ||
      attack
    ) {
      current = {
        start: Math.max(0, frame.time - 0.008),
        last: frame.time,
        values: [],
        key,
        peak: frame.rms,
        dip: Infinity,
        dipAt: null,
        articulated: attack,
      };
      runs.push(current);
    }
    current.values.push(value);
    current.last = frame.time;
    current.peak = Math.max(current.peak, frame.rms);
  }
  // Discard short pitch-detector transition islands, not full sung notes.
  const notes = runs
    .filter((r) => r.values.length >= 3 || r.last - r.start >= 0.07)
    .map((r) => ({
      start: r.start,
      end: r.last + 0.008,
      midi: median(r.values),
      separate: r.articulated,
    }));
  const merged: SungNote[] = [];
  for (const note of notes) {
    const previous = merged.at(-1);
    if (
      previous &&
      !note.separate &&
      Math.round(previous.midi) === Math.round(note.midi) &&
      note.start - previous.end < 0.055
    ) {
      previous.end = note.end;
      previous.midi = (previous.midi + note.midi) / 2;
    } else merged.push({ ...note });
  }
  return merged;
}
function align(
  target: readonly MelodyTarget[],
  heard: readonly SungNote[],
  shift: number,
) {
  const n = target.length,
    m = heard.length,
    width = m + 1,
    cost = new Float64Array((n + 1) * width),
    path = new Uint8Array(cost.length);
  for (let i = 1; i <= n; i++) {
    cost[i * width] = i;
    path[i * width] = 1;
  }
  for (let j = 1; j <= m; j++) {
    cost[j] = j;
    path[j] = 2;
  }
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const expected = target[i - 1]!,
        actual = heard[j - 1]!;
      const pitch = Math.min(
        1.25,
        Math.abs(actual.midi - expected.midi - shift),
      );
      const duration =
        Math.min(
          1,
          Math.abs(
            Math.log(
              Math.max(0.03, actual.end - actual.start) / expected.seconds,
            ),
          ),
        ) * 0.08;
      const diagonal = cost[(i - 1) * width + j - 1]! + pitch + duration,
        missing = cost[(i - 1) * width + j]! + 1,
        extra = cost[i * width + j - 1]! + 1;
      const index = i * width + j;
      cost[index] = Math.min(diagonal, missing, extra);
      path[index] =
        cost[index] === diagonal ? 0 : cost[index] === missing ? 1 : 2;
    }
  const matches = new Map<number, number>();
  let extra = 0,
    i = n,
    j = m;
  while (i || j) {
    const direction = path[i * width + j];
    if (i && j && direction === 0) {
      matches.set(i - 1, j - 1);
      i--;
      j--;
    } else if (i && (j === 0 || direction === 1)) i--;
    else {
      extra++;
      j--;
    }
  }
  return {
    cost: cost[n * width + m]! + (shift === 0 ? 0 : 0.001),
    matches,
    extra,
  };
}
export function assessMelody(
  target: readonly MelodyTarget[],
  heard: readonly SungNote[],
  toleranceCents = 45,
): MelodyAssessment {
  const alternatives = [0, -12, 12]
    .map((shift) => ({ shift, ...align(target, heard, shift) }))
    .sort((a, b) => a.cost - b.cost);
  const best = alternatives[0]!;
  const tempos: number[] = [];
  const notes = target.map((expected, index) => {
    const observedIndex = best.matches.get(index),
      actual = observedIndex === undefined ? undefined : heard[observedIndex];
    const cents = actual
      ? (actual.midi - expected.midi - best.shift) * 100
      : null;
    const nextIndex = best.matches.get(index + 1),
      next = nextIndex === undefined ? undefined : heard[nextIndex];
    const seconds = actual
      ? next
        ? next.start - actual.start
        : actual.end - actual.start
      : null;
    const pitchCorrect = cents !== null && Math.abs(cents) <= toleranceCents;
    if (pitchCorrect && actual && next && index < target.length - 1)
      tempos.push((next.start - actual.start) / expected.seconds);
    return {
      index,
      expected: expected.midi + best.shift,
      heard: actual?.midi ?? null,
      cents,
      pitchCorrect,
      seconds,
      expectedSeconds: expected.seconds,
      rhythmCorrect:
        seconds !== null &&
        Math.abs(seconds - expected.seconds) <=
          Math.max(0.12, expected.seconds * 0.22),
    };
  });
  const denominator = Math.max(1, target.length + best.extra),
    pitchScore = Math.round(
      (notes.filter((n) => n.pitchCorrect).length / denominator) * 100,
    ),
    rhythmScore = Math.round(
      (notes.filter((n) => n.rhythmCorrect).length / denominator) * 100,
    );
  const missing = target.length - best.matches.size;
  return {
    notes,
    pitchScore,
    rhythmScore,
    missing,
    extra: best.extra,
    octaveShift: best.shift,
    tempoPercent: tempos.length ? Math.round(100 / median(tempos)) : null,
    passed:
      target.length > 0 &&
      notes.every((n) => n.pitchCorrect) &&
      rhythmScore >= 80 &&
      !missing &&
      !best.extra,
    detected: heard.length,
  };
}
