import { LocalizedText as Text } from "../i18n/Language";
import { VoicePicker } from "./VoicePicker";
import { AnswerPanel } from "./AnswerPanel";
import React, { useState, useEffect, useRef } from "react";
import { View } from "react-native";
import { IntervalPair } from "../engine/intervals";
import { Track, Verdict } from "../engine/exercise";
import { midiToHz } from "../analysis/notes";
import { intervalRecording } from "../audio/intervalRecordings";
import { useExercise } from "../hooks/useExercise";
import { Tuner } from "./Tuner";
import { Button } from "./UI";
import { colors, styles as s } from "../theme/theme";
export function StudyAnswer({
  pair,
  track,
  onNext,
  onReplay,
  isLast,
  onBack,
}: {
  pair: IntervalPair;
  track: Track;
  onNext: () => void;
  onReplay: () => void;
  isLast: boolean;
  onBack: () => void;
}) {
  const [voicePicker, setVoicePicker] = useState(false);
  const [stage, setStage] = useState<0 | 1>(0);
  const [round, setRound] = useState(0);
  const [first, setFirst] = useState<Verdict | null>(null);
  const [done, setDone] = useState(false);
  const [correct, setCorrect] = useState(false);
  const e = useExercise(
    "low",
    (_hz, result) => {
      if (stage === 0) {
        setFirst(result);
        if (result?.correct) setStage(1);
      } else {
        setDone(true);
        setCorrect(!!first?.correct && !!result?.correct);
      }
    },
    "one-octave",
    track,
    {
      key: `study-${pair.id}-${round}`,
      targetHz: midiToHz(pair.midis[stage]),
      recording: intervalRecording(pair.id),
      skipPlayback: stage > 0,
      autoListen: true,
      nextTargetHz: stage === 0 ? midiToHz(pair.midis[1]) : undefined,
      requiredOctaveShift:
        stage === 1 && first?.correct ? first.octaveShift : undefined,
    },
  );
  const playbackStarted = useRef(false);
  useEffect(() => {
    if (!playbackStarted.current && e.phase === "idle") {
      playbackStarted.current = true;
      void e.play();
    }
  }, [e.phase]);
  const nextRef = useRef(onNext);
  nextRef.current = onNext;
  useEffect(() => {
    if (!done || !correct) return;
    const timer = setTimeout(() => nextRef.current(), 2000);
    return () => clearTimeout(timer);
  }, [done, correct]);
  const busy = ["playing", "settling", "listening", "requesting"].includes(
    e.phase,
  );
  function leave(action: () => void) {
    e.cancel();
    action();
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
      title="2 Ses · Dinleme çalışması"
      onBack={() => leave(onBack)}
      controls={
        <>
          <Text style={s.label}>
            {done
              ? correct
                ? "İki sesi de doğru söyledin!"
                : "Tekrar dinleyip çalışabilirsin."
              : `${stage + 1}. SES · ${stage === 0 ? "KALIN" : "İNCE"}`}
          </Text>
          {e.phase === "listening" && (
            <Text style={s.subtitle}>Kalan süre: {e.remaining} sn</Text>
          )}
          {!done && (e.phase === "idle" || e.phase === "error") && (
            <Button
              label="Mikrofonu tekrar dene"
              onPress={() => void e.listen()}
            />
          )}
          {e.phase === "settling" && (
            <Text style={s.subtitle}>Dinleme birazdan başlayacak…</Text>
          )}
          {e.phase === "requesting" && (
            <Text style={s.subtitle}>Mikrofon hazırlanıyor…</Text>
          )}
          {busy && (
            <Button
              secondary
              label="Cevabı durdur"
              onPress={() => leave(onBack)}
            />
          )}
          {e.phase === "result" && !correct && (
            <Button
              label="Sesleri tek tek dinle"
              onPress={() => setVoicePicker(true)}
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
          <Button
            secondary
            label="Tekrar dinle"
            onPress={() => leave(onReplay)}
          />
          {done && correct && (
            <Text style={s.subtitle}>2 saniye sonra otomatik ilerleyecek…</Text>
          )}
        </>
      }
    >
      <Tuner
        failed={e.phase === "result" && !e.verdict?.correct}
        targetName={pair.names[stage]}
        completed={[!!first?.correct, done && !!e.verdict?.correct]}
        hz={e.pitch?.hz ?? null}
        target={midiToHz(pair.midis[stage])}
        progress={e.progress}
        listening={e.phase === "listening"}
        comparisonMode="one-octave"
        requiredOctaveShift={
          stage === 1 && first?.correct ? first.octaveShift : undefined
        }
      />
    </AnswerPanel>
  );
}
