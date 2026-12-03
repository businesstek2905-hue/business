import { QuestionSequence } from "../engine/questionSequence";
import { LocalizedText as Text } from "../i18n/Language";
import { chooseMixedQuad } from "../engine/quads";
import { examSummary } from "../engine/exams";
import React, { useEffect, useRef, useState } from "react";
import { AppState, View } from "react-native";
import { Track, Verdict } from "../engine/exercise";
import { chooseMixedInterval, IntervalPair } from "../engine/intervals";
import { chooseMixedTriad, Triad } from "../engine/triads";
import { ExamResult } from "../storage/progress";
import { AnswerPanel } from "../components/AnswerPanel";
import { Button } from "../components/UI";
import { IntervalExerciseScreen } from "./IntervalExerciseScreen";
import { TriadScreen } from "./TriadScreen";
import { colors, styles as s } from "../theme/theme";
export function ExamScreen({
  voices,
  track,
  onBack,
  onInterval,
  onTriad,
  onFinish,
  canSave,
}: {
  voices: 2 | 3 | 4;
  track: Track;
  onBack: () => void;
  onInterval: (
    pair: IntervalPair,
    responses: readonly [Verdict | null, Verdict | null],
  ) => void;
  onTriad: (chord: Triad, responses: readonly (Verdict | null)[]) => void;
  onFinish: (result: ExamResult) => Promise<void>;
  canSave: boolean;
}) {
  const [size, setSize] = useState<10 | 20 | 25 | null>(null);
  const [number, setNumber] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [answered, setAnswered] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) =>
      setPaused(state !== "active"),
    );
    const visibility = () => setPaused(document.hidden);
    if (typeof document !== "undefined")
      document.addEventListener("visibilitychange", visibility);
    return () => {
      sub.remove();
      if (typeof document !== "undefined")
        document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  const recorded = useRef(false);
  const id = useRef("");
  const pairSequence = useRef(new QuestionSequence());
  const chordSequence = useRef(new QuestionSequence());
  const [pair, setPair] = useState(() =>
    chooseMixedInterval(track, undefined, Math.random, pairSequence.current),
  );
  const [chord, setChord] = useState(() =>
    voices === 4
      ? chooseMixedQuad(track, undefined, Math.random, chordSequence.current)
      : chooseMixedTriad(track, undefined, Math.random, chordSequence.current),
  );
  const [result, setResult] = useState<ExamResult | null>(null);
  const [saved, setSaved] = useState<"saving" | "saved" | "error">("saving");
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  async function save(exam: ExamResult) {
    setSaved("saving");
    try {
      await finishRef.current(exam);
      if (alive.current) setSaved("saved");
    } catch {
      if (alive.current) setSaved("error");
    }
  }
  const advance = useRef(() => {});
  advance.current = () => {
    if (!size) return;
    if (number + 1 === size) {
      const exam: ExamResult = {
        id: id.current,
        date: new Date().toISOString(),
        track,
        voices,
        total: size,
        correct: examSummary(answers, size).correct,
      };
      setResult(exam);
      void save(exam);
    } else {
      setPair(
        chooseMixedInterval(track, pair.id, Math.random, pairSequence.current),
      );
      setChord(
        voices === 4
          ? chooseMixedQuad(track, chord.id, Math.random, chordSequence.current)
          : chooseMixedTriad(
              track,
              chord.id,
              Math.random,
              chordSequence.current,
            ),
      );
      recorded.current = false;
      setAnswered(false);
      setNumber((n) => n + 1);
    }
  };
  useEffect(() => {
    if (!answered || paused) return;
    const timer = setTimeout(() => advance.current(), 2000);
    return () => clearTimeout(timer);
  }, [answered, paused]);
  function record(responses: readonly (Verdict | null)[], persist: () => void) {
    if (recorded.current) return;
    recorded.current = true;
    persist();
    setAnswers((previous) => [
      ...previous,
      responses.length === voices &&
        responses.every((response) => response?.correct),
    ]);
    setAnswered(true);
  }
  if (!size)
    return (
      <AnswerPanel
        title={`${voices} Ses Sınav`}
        onBack={onBack}
        controls={
          <>
            {([10, 20, 25] as const).map((count) => (
              <Button
                key={count}
                label={`${count} soruluk sınav`}
                disabled={!canSave}
                onPress={() => {
                  id.current = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
                  pairSequence.current = new QuestionSequence();
                  chordSequence.current = new QuestionSequence();
                  setPair(
                    chooseMixedInterval(
                      track,
                      undefined,
                      Math.random,
                      pairSequence.current,
                    ),
                  );
                  setChord(
                    voices === 4
                      ? chooseMixedQuad(
                          track,
                          undefined,
                          Math.random,
                          chordSequence.current,
                        )
                      : chooseMixedTriad(
                          track,
                          undefined,
                          Math.random,
                          chordSequence.current,
                        ),
                  );
                  setNumber(0);
                  setAnswers([]);
                  setAnswered(false);
                  recorded.current = false;
                  setResult(null);
                  setSize(count);
                }}
              />
            ))}
          </>
        }
      >
        <View style={{ gap: 12 }}>
          <Text style={s.title}>Hedefini seç</Text>
          <Text style={s.subtitle}>
            Kaç soru çözmek istiyorsun? Her soruda {voices} sesi sırayla söyle.
            Tüm sesler doğruysa soru doğru sayılır.
          </Text>
          <Text style={s.subtitle}>
            Tamamlanan sınavın doğru sayısı ve başarı oranı bu cihazda
            kaydedilir.
          </Text>
        </View>
      </AnswerPanel>
    );
  if (result)
    return (
      <AnswerPanel
        title="Sınav sonucu"
        onBack={onBack}
        controls={
          <>
            <Text accessibilityLiveRegion="polite" style={s.subtitle}>
              {saved === "saved"
                ? "Sınav sonucu kaydedildi."
                : saved === "error"
                  ? "Sonuç kaydedilemedi. Tekrar deneyebilirsin."
                  : "Sonuç kaydediliyor…"}
            </Text>
            {saved === "error" && (
              <Button
                label="Kaydı tekrar dene"
                onPress={() => void save(result)}
              />
            )}
            <Button
              label="Yeni sınav"
              disabled={saved === "saving"}
              onPress={() => setSize(null)}
            />
            <Button secondary label="Sınavdan çık" onPress={onBack} />
          </>
        }
      >
        <View testID="exam-result" style={{ gap: 18, alignItems: "center" }}>
          <Text style={s.title}>Sınav tamamlandı</Text>
          <Text style={{ fontSize: 64, fontWeight: "700", color: colors.blue }}>
            %{Math.round((result.correct / result.total) * 100)}
          </Text>
          <Text style={{ fontSize: 20, color: colors.ink }}>
            {result.correct} doğru · {result.total - result.correct} yanlış
          </Text>
          <Text style={s.subtitle}>
            {voices} Ses · {result.total} soru
          </Text>
        </View>
      </AnswerPanel>
    );
  const questionLabel = `${voices} Ses Sınav · ${number + 1}/${size}`;
  return voices === 2 ? (
    <IntervalExerciseScreen
      key={number}
      kind="mixed"
      track={track}
      initialPair={pair}
      examMode
      autoStart
      questionLabel={questionLabel}
      onBack={onBack}
      canSave={canSave}
      onResult={(value, responses) =>
        record(responses, () => onInterval(value, responses))
      }
    />
  ) : (
    <TriadScreen
      voices={voices === 4 ? 4 : 3}
      key={number}
      group={0}
      variant={0}
      study={false}
      track={track}
      initialChord={chord}
      examMode
      autoStart
      questionLabel={questionLabel}
      onBack={onBack}
      canSave={canSave}
      onResult={(value, responses) =>
        record(responses, () => onTriad(value, responses))
      }
    />
  );
}
