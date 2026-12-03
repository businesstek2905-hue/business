import { QuestionSequence } from "./questionSequence";
import { centsBetween, midiToHz } from "../analysis/notes";
export const TOLERANCE_CENTS = 35;
export const PRACTICE_TOLERANCE_CENTS = 45;
export const toleranceForExercise = (examMode = false) =>
  examMode ? TOLERANCE_CENTS : PRACTICE_TOLERANCE_CENTS;
export const HOLD_MS = 800;
export const ATTEMPT_MS = 12000;
export const ANSWER_DELAY_MS = 5000;
export type Track = "lise" | "ogretmenlik" | "konservatuvar";
export const tracks = [
  {
    id: "lise" as const,
    title: "Güzel Sanatlar Liselerine Hazırlık",
    short: "Güzel Sanatlar Lisesi",
    description: "Müzik yolculuğuna sağlam bir başlangıç.",
    tag: "TEMEL SEVİYE",
  },
  {
    id: "ogretmenlik" as const,
    title: "Müzik Öğretmenliğine Hazırlık",
    short: "Müzik Öğretmenliği",
    description: "İşitmeni geliştir, yeteneğini bir adım ileri taşı.",
    tag: "İLERİ SEVİYE",
  },
  {
    id: "konservatuvar" as const,
    title: "Konservatuvara Hazırlık",
    short: "Konservatuvar",
    description: "Sahneye uzanan yolda kulağını güçlendir.",
    tag: "İLERİ SEVİYE",
  },
];
// Comfortable default register; range is selectable for every preparation track.
export const registers = {
  low: { label: "Kalın ses · La3–La4", min: 57, max: 69 },
  high: { label: "İnce ses · Do4–Mi5", min: 60, max: 76 },
};
export type Register = keyof typeof registers;
export const highSchoolRange = {
  label: "Do4–Do5 · Sabit aralık",
  min: 60,
  max: 72,
};
export function randomTarget(
  register: Register,
  previous?: number,
  random = Math.random,
  track?: Track,
  sequence?: QuestionSequence,
) {
  const { min, max } =
    track === "lise"
      ? highSchoolRange
      : track
        ? { min: 57, max: 76 }
        : registers[register];
  const choices = Array.from(
    { length: max - min + 1 },
    (_, i) => min + i,
  ).filter((n) => n !== previous);
  if (sequence) {
    const all = Array.from({ length: max - min + 1 }, (_, i) => min + i);
    const midi = sequence.pick(
      all.map((item) => ({
        item,
        id: String(item),
        family: "single",
        structure: "single",
        root: item,
      })),
      previous === undefined ? undefined : String(previous),
      random,
    );
    return { midi, hz: midiToHz(midi) };
  }
  const midi =
    choices[
      Math.min(choices.length - 1, Math.floor(random() * choices.length))
    ]!;
  return { midi, hz: midiToHz(midi) };
}
export type PitchComparisonMode = "exact" | "one-octave";
export function comparePitch(
  hz: number,
  target: number,
  mode: PitchComparisonMode = "exact",
  requiredOctaveShift?: number,
  toleranceCents = TOLERANCE_CENTS,
) {
  const rawCents = centsBetween(hz, target);
  const nearestOctave = Math.round(rawCents / 1200);
  const octaveShift =
    mode === "one-octave"
      ? (requiredOctaveShift ??
        (Math.abs(nearestOctave) === 1 ? nearestOctave : 0))
      : 0;
  const cents = rawCents - octaveShift * 1200;
  return {
    correct: Math.abs(cents) <= toleranceCents,
    cents,
    rawCents,
    octaveShift,
    hz,
    mode,
  };
}
export type Verdict = ReturnType<typeof comparePitch>;
export class StabilityGate {
  private frames: { time: number; hz: number }[] = [];
  constructor(
    private mode: PitchComparisonMode = "exact",
    private toleranceCents = TOLERANCE_CENTS,
  ) {}
  reset() {
    this.frames = [];
  }
  feed(
    hz: number | null,
    time: number,
    target: number,
  ): { progress: number; verdict?: Verdict } {
    const last = this.frames[this.frames.length - 1];
    if (
      !hz ||
      (last &&
        (time - last.time > 240 ||
          time <= last.time ||
          Math.abs(centsBetween(hz, last.hz)) > 30))
    )
      this.reset();
    if (!hz) return { progress: 0 };
    this.frames.push({ time, hz });
    // Reject slow drift as well as frame-to-frame jumps.
    while (this.frames.length > 1) {
      const values = this.frames.map((f) => f.hz);
      if (centsBetween(Math.max(...values), Math.min(...values)) <= 40) break;
      this.frames.shift();
    }
    const duration = time - this.frames[0]!.time;
    const progress = Math.min(1, duration / HOLD_MS);
    if (progress < 1) return { progress };
    const values = this.frames.map((f) => f.hz).sort((a, b) => a - b);
    const median = values[Math.floor(values.length / 2)]!;
    return {
      progress: 1,
      verdict: comparePitch(
        median,
        target,
        this.mode,
        undefined,
        this.toleranceCents,
      ),
    };
  }
}
