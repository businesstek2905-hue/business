import { QuestionSequence } from "../engine/questionSequence";
import { LocalizedText as Text } from "../i18n/Language";
import { VoicePicker } from "../components/VoicePicker";
import { toleranceForExercise } from "../engine/exercise";
import React, { useEffect, useRef, useState } from "react";
import {} from "react-native";
import { Track, Verdict, PitchComparisonMode } from "../engine/exercise";
import {
  chooseInterval,
  chooseMixedInterval,
  IntervalPair,
  IntervalKind,
  intervalTitles,
} from "../engine/intervals";
import { midiToHz } from "../analysis/notes";
import { intervalRecording } from "../audio/intervalRecordings";
import { useExercise } from "../hooks/useExercise";
import { Button } from "../components/UI";
import { Tuner } from "../components/Tuner";
import { AnswerPanel } from "../components/AnswerPanel";
import { colors, styles as s } from "../theme/theme";
export function IntervalExerciseScreen({
  track,
  kind = "k2",
  onBack,
  onResult,
  canSave,
  examMode = false,
  autoStart = true,
  initialPair,
  questionLabel,
  through,
}: {
  track: Track;
  kind?: IntervalKind | "mixed";
  onBack: () => void;
  onResult: (
    pair: IntervalPair,
    responses: readonly [Verdict | null, Verdict | null],
  ) => void;
  canSave: boolean;
  examMode?: boolean;
  autoStart?: boolean;
  initialPair?: IntervalPair;
  through?: IntervalKind;
  questionLabel?: string;
}) {
  const mixed = kind === "mixed" || through !== undefined;
  const sequence = useRef(new QuestionSequence());
  const [pair, setPair] = useState(
    () =>
      initialPair ??
      (mixed
        ? chooseMixedInterval(track, undefined, Math.random, sequence.current, through)
        : chooseInterval(
            track,
            undefined,
            Math.random,
            kind,
            sequence.current,
          )),
  );
  const [voicePicker, setVoicePicker] = useState(false);
  const [stage, setStage] = useState<0 | 1>(0);
  const [round, setRound] = useState(0);
  const [responses, setResponses] = useState<
    [Verdict | null | undefined, Verdict | null | undefined]
  >([undefined, undefined]);
  const mode: PitchComparisonMode = "one-octave";
  const onAnswer = (_hz: number, verdict: Verdict | null) => {
    const next: [Verdict | null | undefined, Verdict | null | undefined] = [
      ...responses,
    ];
    next[stage] = verdict;
    setResponses(next);
    if (stage === 1 || (examMode && !verdict?.correct))
      onResult(pair, [next[0] ?? null, next[1] ?? null]);
    else if (verdict?.correct) setStage(1);
  };
  const e = useExercise("low", onAnswer, mode, track, {
    key: `${pair.id}-${round}`,
    autoListen: canSave,
    toleranceCents: toleranceForExercise(examMode),
    nextTargetHz: stage === 0 ? midiToHz(pair.midis[1]) : undefined,
    targetHz: midiToHz(pair.midis[stage]),
    recording: intervalRecording(pair.id),
    skipPlayback: stage === 1,
    requiredOctaveShift:
      stage === 1 && responses[0]?.correct
        ? responses[0].octaveShift
        : undefined,
  });
  const busy = ["playing", "settling", "requesting", "listening"].includes(
    e.phase,
  );
  const finished =
    e.phase === "result" &&
    (stage === 1 || (examMode && responses[0] !== undefined));
  const correct = responses.every((r) => r?.correct === true);
  const [playOnReset, setPlayOnReset] = useState(autoStart);
  const audioRef = useRef(e);
  audioRef.current = e;
  useEffect(() => {
    if (playOnReset && e.phase === "idle") {
      setPlayOnReset(false);
      void audioRef.current.play();
    }
  }, [playOnReset, e.phase, round]);
  const [advance, setAdvance] = useState(true);
  const restartRef = useRef(() => {});
  restartRef.current = () => restart(true, true);
  useEffect(() => {
    if (examMode || !finished || !correct || !advance || !canSave) return;
    const timer = setTimeout(() => restartRef.current(), 2000);
    return () => clearTimeout(timer);
  }, [examMode, finished, correct, advance, canSave]);
  function restart(next: boolean, play = false) {
    setAdvance(true);
    setVoicePicker(false);
    setPlayOnReset(play);
    e.cancel();
    setPair(
      next
        ? mixed
          ? chooseMixedInterval(track, pair.id, Math.random, sequence.current, through)
          : chooseInterval(track, pair.id, Math.random, kind, sequence.current)
        : pair,
    );
    setStage(0);
    setResponses([undefined, undefined]);
    setRound((r) => r + 1);
  }
  if (voicePicker)
    return (
      <VoicePicker
        midis={pair.midis}
        names={pair.names}
        backLabel="Aralığa dön"
        onBack={() => setVoicePicker(false)}
      />
    );
  return (
    <AnswerPanel
      statusBelowTuner
      title={
        questionLabel ?? (through ? "Karışık çalışma" : undefined) ??
        (kind === "mixed" ? "2 Ses Sınav" : `2 Ses · ${intervalTitles[kind]}`)
      }
      onBack={onBack}
      controls={
        <>
          <Text style={{ fontSize: 11, lineHeight: 16, color: colors.muted }}>
            Seslerden emin olduğunda önce kalın sesi, ardından inceye doğru
            diğer sesleri sırayla “na” hecesiyle tekrar et.
          </Text>
          <Text style={s.label}>
            {finished
              ? "ARALIK TAMAMLANDI"
              : `${stage + 1}. SES · ${stage === 0 ? "KALIN SES" : "İNCE SES"}`}
          </Text>
          {e.phase === "listening" && (
            <Text style={s.subtitle}>Kalan süre: {e.remaining} sn</Text>
          )}
          {(e.phase === "idle" || e.phase === "error") && (
            <Button
              disabled={!canSave}
              label="Dinle"
              onPress={() => void e.play()}
            />
          )}
          {e.phase === "playing" && (
            <Text style={s.subtitle}>İki ses birlikte çalıyor…</Text>
          )}
          {e.phase === "settling" && (
            <Text style={s.subtitle}>Dinleme birazdan başlayacak…</Text>
          )}
          {e.phase === "requesting" && (
            <Text style={s.subtitle}>Mikrofon hazırlanıyor…</Text>
          )}
          {e.phase === "error" && (
            <Button
              label="Mikrofonu tekrar dene"
              disabled={!canSave}
              onPress={() => void e.listen()}
            />
          )}
          {busy && (
            <Button
              secondary
              label="Durdur"
              onPress={() => {
                e.cancel();
                restart(false);
              }}
            />
          )}
          {e.phase === "result" && (
            <>
              <Text accessibilityLiveRegion="polite" style={s.subtitle}>
                {finished
                  ? correct
                    ? "Harika, iki sesi de doğru söyledin!"
                    : "Bu aralığı tekrar çalışabilirsin."
                  : "İlk sesin süresi doldu."}
              </Text>
              {!examMode && !correct ? (
                <>
                  <Button
                    label="Sesleri tek tek dinle"
                    onPress={() => setVoicePicker(true)}
                  />
                  <Button
                    label="Yeni iki sese geç"
                    disabled={!canSave}
                    onPress={() => restart(true, true)}
                  />
                </>
              ) : !examMode && correct && advance ? (
                <>
                  <Text style={s.subtitle}>
                    Yeni soru 2 saniye sonra çalacak…
                  </Text>
                  <Button
                    secondary
                    label="Otomatik geçişi durdur"
                    onPress={() => setAdvance(false)}
                  />
                </>
              ) : examMode ? (
                <Text style={s.subtitle}>Sonraki soru hazırlanıyor…</Text>
              ) : (
                <>
                  <Button
                    disabled={!canSave}
                    label="Yeni iki sese geç"
                    onPress={() => restart(true, true)}
                  />
                </>
              )}
            </>
          )}
          {!(examMode && finished) &&
            e.phase !== "playing" &&
            e.phase !== "requesting" && (
              <Button
                secondary
                disabled={!canSave}
                label="Tekrar dinle"
                onPress={() => restart(false, true)}
              />
            )}
          {!!e.error && (
            <Text
              numberOfLines={2}
              accessibilityRole="alert"
              style={{ color: colors.red }}
            >
              {e.error}
            </Text>
          )}
        </>
      }
    >
      <Tuner
        failed={e.phase === "result" && !e.verdict?.correct}
        targetName={pair.names[stage]}
        toleranceCents={toleranceForExercise(examMode)}
        completed={responses.map((answer) => !!answer?.correct)}
        hz={e.pitch?.hz ?? null}
        target={e.target?.hz ?? midiToHz(pair.midis[stage])}
        progress={e.progress}
        listening={e.phase === "listening"}
        comparisonMode={mode}
        requiredOctaveShift={
          stage === 1 && responses[0]?.correct
            ? responses[0].octaveShift
            : undefined
        }
      />
    </AnswerPanel>
  );
}
