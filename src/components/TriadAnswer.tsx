import { LocalizedText as Text } from "../i18n/Language";
import { VoicePicker } from "./VoicePicker";
import { toleranceForExercise } from "../engine/exercise";
import { AnswerPanel } from "./AnswerPanel";
import React, { useEffect, useRef, useState } from "react";
import {} from "react-native";
import { Triad } from "../engine/triads";
import { Track, Verdict } from "../engine/exercise";
import { midiToHz } from "../analysis/notes";
import { useExercise } from "../hooks/useExercise";
import { Tuner } from "./Tuner";
import { Button } from "./UI";
import { colors, styles as s } from "../theme/theme";
export function TriadAnswer({
  chord,
  track,
  skipPlayback = false,
  enabled = true,
  autoPlay = false,
  onReplay,
  onSeparatedReplay,
  separatedPlayback = false,
  onNext,
  onDone,
  title,
  onBack,
  footer,
  examMode = false,
}: {
  chord: Triad;
  track: Track;
  skipPlayback?: boolean;
  enabled?: boolean;
  autoPlay?: boolean;
  onReplay: () => void;
  onSeparatedReplay?: () => void;
  separatedPlayback?: boolean;
  onNext: () => void;
  title: string;
  onBack: () => void;
  footer?: React.ReactNode;
  examMode?: boolean;
  onDone: (responses: readonly (Verdict | null)[]) => void;
}) {
  const [voicePicker, setVoicePicker] = useState(false);
  const voices = chord.midis.length;
  const words =
    voices === 4
      ? {
          all: "DÖRT SES TAMAMLANDI",
          success: "Harika, dört sesi de doğru söyledin!",
          stages: ["KALIN", "ORTA PES", "ORTA TİZ", "İNCE"],
        }
      : {
          all: "ÜÇ SES TAMAMLANDI",
          success: "Harika, üç sesi de doğru söyledin!",
          stages: ["KALIN", "ORTA", "İNCE"],
        };
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState(false);
  const answers = useRef<(Verdict | null | undefined)[]>(
    Array(voices).fill(undefined),
  );
  const counted = useRef(false);
  const anchor = answers.current.find((v) => v?.correct)?.octaveShift;
  const e = useExercise(
    "low",
    (_hz, result) => {
      answers.current[stage] = result;
      if (stage === voices - 1 || (examMode && !result?.correct)) {
        setDone(true);
        if (!counted.current) {
          counted.current = true;
          onDone(answers.current.map((a) => a ?? null));
        }
      } else if (result?.correct) setStage((v) => v + 1);
    },
    "one-octave",
    track,
    {
      key: chord.id,
      targetHz: midiToHz(chord.midis[stage]!),
      chordHz: chord.midis.map(midiToHz),
      separatedPlayback,
      skipPlayback: skipPlayback || stage > 0,
      autoListen: enabled,
      toleranceCents: toleranceForExercise(examMode),
      followingTargetsHz: chord.midis.slice(stage + 1).map(midiToHz),
      requiredOctaveShift: anchor,
    },
  );
  const busy = ["playing", "settling", "listening", "requesting"].includes(
    e.phase,
  );
  const started = useRef(false);
  useEffect(() => {
    if (autoPlay && enabled && !skipPlayback && !started.current) {
      started.current = true;
      void e.play();
    }
  }, [autoPlay, enabled, skipPlayback, e.play]);
  if (voicePicker)
    return (
      <VoicePicker
        midis={chord.midis}
        names={chord.names}
        onBack={() => setVoicePicker(false)}
      />
    );
  return (
    <AnswerPanel
      statusBelowTuner
      title={title}
      onBack={onBack}
      controls={
        <>
          <Text style={{ fontSize: 11, lineHeight: 16, color: colors.muted }}>
            Seslerden emin olduğunda önce kalın sesi, ardından inceye doğru
            diğer sesleri sırayla “na” hecesiyle tekrar et.
          </Text>
          <Text style={s.label}>
            {done ? words.all : `${stage + 1}. SES · ${words.stages[stage]}`}
          </Text>
          {e.phase === "listening" && (
            <Text style={s.subtitle}>Kalan süre: {e.remaining} sn</Text>
          )}
          {!done && (e.phase === "idle" || e.phase === "error") && (
            <Button
              disabled={!enabled}
              label={
                e.phase === "error" || skipPlayback || stage > 0
                  ? "Mikrofonu tekrar dene"
                  : "Dinle"
              }
              onPress={() => {
                if (e.phase === "error" || skipPlayback || stage > 0)
                  void e.listen();
                else void e.play();
              }}
            />
          )}
          {e.phase === "playing" && (
            <Text style={s.subtitle}>
              {separatedPlayback ? "Sesler tek tek çalıyor…" : "Akor çalıyor…"}
            </Text>
          )}
          {e.phase === "settling" && (
            <Text style={s.subtitle}>Dinleme birazdan başlayacak…</Text>
          )}
          {e.phase === "requesting" && (
            <Text style={s.subtitle}>Mikrofon hazırlanıyor…</Text>
          )}
          {busy && <Button secondary label="Durdur" onPress={e.cancel} />}
          {!(examMode && done) &&
            e.phase !== "playing" &&
            e.phase !== "requesting" && (
              <Button
                secondary
                disabled={!enabled}
                label="Tekrar dinle"
                onPress={() => {
                  e.cancel();
                  onReplay();
                }}
              />
            )}
          {!examMode &&
            onSeparatedReplay &&
            e.phase === "result" &&
            (!done || !answers.current.every((answer) => answer?.correct)) && (
              <Button
                label="Sesleri tek tek dinle"
                disabled={!enabled}
                onPress={() => {
                  setVoicePicker(true);
                }}
              />
            )}
          {!done && e.phase === "result" && (
            <>
              <Text style={s.subtitle}>Bu sesin süresi doldu.</Text>
              {!examMode && (
                <Button
                  label="Yeni akor"
                  disabled={!enabled}
                  onPress={onNext}
                />
              )}
            </>
          )}
          {done && (
            <Text
              accessibilityLiveRegion="polite"
              style={{
                fontWeight: "700",
                color: answers.current.every((a) => a?.correct)
                  ? colors.green
                  : colors.amber,
              }}
            >
              {answers.current.every((a) => a?.correct)
                ? words.success
                : "Bu akoru tekrar çalışabilirsin."}
            </Text>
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
          {footer}
        </>
      }
    >
      <Tuner
        failed={e.phase === "result" && !e.verdict?.correct}
        targetName={chord.names[stage]}
        toleranceCents={toleranceForExercise(examMode)}
        completed={answers.current.map((answer) => !!answer?.correct)}
        hz={e.pitch?.hz ?? null}
        target={e.target?.hz ?? midiToHz(chord.midis[stage]!)}
        progress={e.progress}
        listening={e.phase === "listening"}
        comparisonMode="one-octave"
        requiredOctaveShift={anchor}
      />
    </AnswerPanel>
  );
}
