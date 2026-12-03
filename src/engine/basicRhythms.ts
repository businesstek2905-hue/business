export const RHYTHM_PASS_PERCENT = 80;
export const RHYTHM_TEMPO_FLEX = 0.4;
export function rhythmAnswerWindow(rhythm: BasicRhythm, bpm: number) {
  return (
    ((60000 / bpm) * (rhythmBeats(rhythm) - (rhythmOnsets(rhythm)[0] ?? 0))) /
      (1 - RHYTHM_TEMPO_FLEX) +
    120
  );
}
export function rhythmResultTier(score: number) {
  return score >= 100
    ? "perfect"
    : score >= 90
      ? "great"
      : score >= 80
        ? "good"
        : "retry";
}
export const basicRhythms = [
  { id: "quarter", durations: [1], title: "Bir dörtlük" },
  { id: "eighths", durations: [0.5, 0.5], title: "İki sekizlik" },
  {
    id: "eighth-sixteenths",
    durations: [0.5, 0.25, 0.25],
    title: "Sekizlik ve iki onaltılık",
  },
  {
    id: "sixteenths-eighth",
    durations: [0.25, 0.25, 0.5],
    title: "İki onaltılık ve sekizlik",
  },
  {
    id: "sixteenths",
    durations: [0.25, 0.25, 0.25, 0.25],
    title: "Dört onaltılık",
  },
  {
    id: "syncopation",
    durations: [0.25, 0.5, 0.25],
    title: "Onaltılık, sekizlik, onaltılık",
  },
  {
    id: "dotted-eighth",
    durations: [0.75, 0.25],
    title: "Noktalı sekizlik ve onaltılık",
  },
  {
    id: "sixteenth-dotted",
    durations: [0.25, 0.75],
    title: "Onaltılık ve noktalı sekizlik",
  },
  { id: "triplet", durations: [1 / 3, 1 / 3, 1 / 3], title: "Sekizlik üçleme" },
] as const;
export type BasicRhythm = {
  id: string;
  title: string;
  durations: readonly number[];
  tied?: readonly number[];
  meter?: 3 | 4 | 5 | 6 | 7 | 9;
  measures?: readonly (readonly number[])[];
  cells?: readonly (readonly string[])[];
  bars?: readonly (readonly import("./levelOneRhythms").RhythmCellId[])[];
};
export function rhythmBeats(rhythm: BasicRhythm) {
  return rhythm.durations.reduce((sum, value) => sum + Math.abs(value), 0);
}
export function rhythmOnsets(rhythm: BasicRhythm) {
  let beat = 0;
  const onsets: number[] = [];
  for (const [index, duration] of rhythm.durations.entries()) {
    if (duration > 0 && !rhythm.tied?.includes(index)) onsets.push(beat);
    beat += Math.abs(duration);
  }
  return onsets;
}
export function rhythmAccentIndices(rhythm: BasicRhythm): number[] {
  if (rhythm.meter !== 5 && rhythm.meter !== 7 && rhythm.meter !== 9) return [];
  let start = 0;
  const starts = (rhythm.measures ?? [rhythm.durations]).map((measure) => {
    const at = start;
    start += measure.reduce((sum, duration) => sum + Math.abs(duration), 0);
    return at;
  });
  return rhythmOnsets(rhythm).flatMap((at, index) =>
    starts.some((start) => Math.abs(start - at) < 1e-7) ? [index] : [],
  );
}

export function rhythmSchedule(
  rhythm: BasicRhythm,
  bpm: number,
  lead: 2 | 3 | 4 | 5 | 7 | 9 = rhythm.meter === 5 || rhythm.meter === 7 || rhythm.meter === 9 ? rhythm.meter : 4,
) {
  const beat = 60000 / bpm;
  const countBeat = rhythm.meter === 5 || rhythm.meter === 7 || rhythm.meter === 9 ? beat / 2 : beat;
  const listenAt = lead * countBeat;
  return {
    beat,
    countBeat,
    listenAt,
    readyAt: listenAt + rhythmBeats(rhythm) * beat,
    reference: rhythmOnsets(rhythm).map((at) => listenAt + at * beat),
    count: Array.from({ length: lead }, (_, i) => i * countBeat),
  };
}
export function assessRhythm(
  rhythm: BasicRhythm,
  bpm: number,
  taps: readonly number[],
) {
  const beat = 60000 / bpm;
  const raw = rhythmOnsets(rhythm);
  const onsets = raw.map((at) => (at - (raw[0] ?? 0)) * beat);
  type MatchPath = { expected: number; tap: number; previous?: MatchPath };
  type Match = { correct: number; error: number; path?: MatchPath };
  let best: Match & { scale: number; tolerance: number } = {
    correct: -1,
    error: Infinity,
    scale: 1,
    tolerance: 0,
  };
  // One inter-onset interval cannot distinguish a tempo change from a different
  // note value in a one-beat beginner example. Keep those anchored to the cue.
  const tempoFlex =
    onsets.length === 2 && rhythmBeats(rhythm) <= 1 + 1e-8
      ? 0.1
      : RHYTHM_TEMPO_FLEX;
  // Fit one tempo for the whole answer, preserving the relative rhythm.
  const scales = [
    1,
    ...Array.from(
      { length: 101 },
      (_, i) =>
        1 / (1 + tempoFlex) +
        (i / 100) * (1 / (1 - tempoFlex) - 1 / (1 + tempoFlex)),
    ),
  ];
  for (const scale of scales) {
    const shortestGap =
      raw.length > 1
        ? Math.min(...raw.slice(1).map((at, i) => at - raw[i]!))
        : 1;
    // Touch timing needs a usable floor. Keep it below half the smallest actual
    // attack interval so neighboring subdivisions remain distinguishable.
    const touchFloor = Math.min(35, shortestGap * beat * scale * 0.45);
    const tolerance = Math.max(
      touchFloor,
      Math.min(
        90,
        beat * scale * 0.1,
        Math.min(...rhythm.durations.map(Math.abs)) * beat * scale * 0.25,
      ),
    );
    const dp = Array.from({ length: onsets.length + 1 }, () =>
      Array.from({ length: taps.length + 1 }, (): Match => ({
        correct: 0,
        error: 0,
      })),
    );
    const better = (a: Match, b: Match) =>
      a.correct > b.correct || (a.correct === b.correct && a.error < b.error)
        ? a
        : b;
    for (let i = 1; i <= onsets.length; i++) {
      for (let j = 1; j <= taps.length; j++) {
        let match = better(dp[i - 1]![j]!, dp[i]![j - 1]!);
        const error = Math.abs(onsets[i - 1]! * scale - taps[j - 1]!);
        if (error <= tolerance) {
          const previous = dp[i - 1]![j - 1]!;
          match = better(match, {
            correct: previous.correct + 1,
            error: previous.error + error,
            path: { expected: i - 1, tap: j - 1, previous: previous.path },
          });
        }
        dp[i]![j] = match;
      }
    }
    const candidate = dp[onsets.length]![taps.length]!;
    if (
      candidate.correct > best.correct ||
      (candidate.correct === best.correct && candidate.error < best.error)
    ) {
      best = { ...candidate, scale, tolerance };
    }
  }
  const correct = best.correct;
  // A misplaced tap is both a missed onset and an extra strike. Penalize both;
  // otherwise dense random tapping can pass by accidentally matching a subset.
  const extra = taps.length - correct;
  const onsetScore = Math.max(
    0,
    Math.round((100 * (correct - extra)) / Math.max(1, onsets.length)),
  );
  // Balance interval types, so numerous repeated short notes cannot mask a
  // missed long note, rest or tied span. A uniform pattern retains onset scoring.
  const matched = new Map<number, number>();
  for (let path = best.path; path; path = path.previous)
    matched.set(path.expected, path.tap);
  const intervalTypes = new Map<number, { total: number; correct: number }>();
  for (let i = 1; i < raw.length; i++) {
    const duration = raw[i]! - raw[i - 1]!,
      key = Math.round(duration * 1e6);
    const group = intervalTypes.get(key) ?? { total: 0, correct: 0 };
    group.total++;
    const left = matched.get(i - 1),
      right = matched.get(i),
      expected = duration * beat * best.scale;
    if (
      left !== undefined &&
      right === left + 1 &&
      Math.abs(taps[right]! - taps[left]! - expected) <=
        Math.min(best.tolerance * 2, expected * 0.2)
    )
      group.correct++;
    intervalTypes.set(key, group);
  }
  const patternScore =
    intervalTypes.size > 1 && onsetScore < 100
      ? Math.round(
          (100 *
            [...intervalTypes.values()].reduce(
              (sum, g) => sum + g.correct / g.total,
              0,
            )) /
            intervalTypes.size,
        )
      : onsetScore;
  const countMismatch = taps.length !== onsets.length;
  const score = Math.min(
    onsetScore,
    patternScore,
    countMismatch ? RHYTHM_PASS_PERCENT - 1 : 100,
  );
  return {
    score,
    countMismatch,
    expected: onsets.length,
    tapCount: taps.length,
    onsetScore,
    patternScore,
    tempoFlex,
    passed: score >= RHYTHM_PASS_PERCENT,
    correct,
    missed: onsets.length - correct,
    extra,
    tolerance: best.tolerance,
    tempoScale: best.scale,
    performedBpm: bpm / best.scale,
  };
}

/** Observe the full final note/rest/tied tail so later extra taps still count. */
export function rhythmCompletionDelay(
  rhythm: BasicRhythm,
  bpm: number,
  scale: number,
) {
  const last = rhythmOnsets(rhythm).at(-1) ?? 0;
  return Math.max(
    180,
    (((rhythmBeats(rhythm) - last) * 60000) / bpm) * scale + 120,
  );
}

export function rhythmLead(rhythm: BasicRhythm, first: boolean): 2 | 3 | 4 | 5 | 7 | 9 {
  if (rhythm.meter === 5 || rhythm.meter === 7 || rhythm.meter === 9) return rhythm.meter;
  return rhythm.meter === 3 || rhythm.meter === 6 ? 3 : first ? 4 : 2;
}
