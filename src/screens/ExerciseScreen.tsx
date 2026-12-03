import { LocalizedText as Text } from "../i18n/Language";
import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import {
  Track,
  Register,
  registers,
  Verdict,
  PitchComparisonMode,
} from "../engine/exercise";
import { useExercise } from "../hooks/useExercise";
import { Button } from "../components/UI";
import { Tuner } from "../components/Tuner";
import { AnswerPanel } from "../components/AnswerPanel";
import { colors, styles as s } from "../theme/theme";
export function ExerciseScreen({
  track,
  onBack,
  onResult,
  canSave,
}: {
  track: Track;
  onBack: () => void;
  onResult: (hz: number, verdict: Verdict | null) => void;
  canSave: boolean;
}) {
  const register: Register = "low";
  const comparisonMode: PitchComparisonMode = "one-octave";
  const e = useExercise(register, onResult, comparisonMode, track);
  const current = useRef(e);
  current.current = e;
  const [automatic, setAutomatic] = useState(false);
  const [advance, setAdvance] = useState(true);
  function playNote(next = false) {
    setAutomatic(true);
    setAdvance(true);
    void current.current.play(next);
  }
  const nextNote = () => playNote(true);
  useEffect(() => {
    if (e.phase === "idle") setAutomatic(false);
    if (e.phase === "ready" && automatic && canSave)
      void current.current.listen();
  }, [e.phase, automatic, canSave]);
  useEffect(() => {
    if (e.phase !== "result" || !e.verdict?.correct || !advance || !canSave)
      return;
    const timer = setTimeout(nextNote, 2000);
    return () => clearTimeout(timer);
  }, [e.phase, e.verdict?.correct, advance, canSave]);
  const started = useRef(false);
  useEffect(() => {
    if (canSave && !started.current) {
      started.current = true;
      playNote();
    }
  }, [canSave]);
  const busy = ["playing", "settling", "listening", "requesting"].includes(
    e.phase,
  );
  return (
    <AnswerPanel
      title="1 Ses"
      onBack={onBack}
      controls={
        <>
          {(e.phase === "idle" || e.phase === "error") && (
            <Button
              disabled={!canSave}
              label={e.target ? "Notayı tekrar dinle" : "Piyano notasını dinle"}
              onPress={() => playNote()}
            />
          )}
          {e.phase === "ready" && (
            <>
              <Button
                disabled={!canSave}
                label="Mikrofonu aç ve söyle"
                onPress={() => void e.listen()}
              />
            </>
          )}
          {busy && <Button secondary label="Durdur" onPress={e.cancel} />}
          {e.phase === "result" && (
            <>
              {e.verdict?.correct && advance ? (
                <>
                  <Button
                    secondary
                    label="Otomatik geçişi durdur"
                    onPress={() => setAdvance(false)}
                  />
                </>
              ) : (
                <>
                  <Button
                    label="Yeni notaya geç"
                    disabled={!canSave}
                    onPress={nextNote}
                  />
                </>
              )}
            </>
          )}
          {e.phase !== "playing" && e.phase !== "requesting" && (
            <Button
              secondary
              disabled={!canSave}
              label="Tekrar dinle"
              onPress={() => {
                e.cancel();
                playNote();
              }}
            />
          )}
        </>
      }
    >
      <Tuner
        failed={e.phase === "result" && !e.verdict?.correct}
        completed={[e.phase === "result" && !!e.verdict?.correct]}
        hz={e.pitch?.hz ?? null}
        target={e.target?.hz ?? null}
        progress={e.progress}
        listening={e.phase === "listening"}
        comparisonMode={comparisonMode}
      />
      <View
        testID="exercise-status"
        style={{
          gap: 5,
          alignItems: "center",
          marginTop: 12,
          paddingVertical: 12,
          paddingHorizontal: 14,
          borderRadius: 16,
          backgroundColor:
            e.phase === "result"
              ? e.verdict?.correct
                ? "#E6F6EF"
                : "#FFF1E7"
              : colors.pale,
        }}
      >
        {e.phase === "listening" && (
          <Text
            style={{
              fontSize: 17,
              lineHeight: 24,
              fontWeight: "600",
              color: colors.ink,
              textAlign: "center",
            }}
          >
            Kalan süre: {e.remaining} sn
          </Text>
        )}
        {e.phase === "playing" && (
          <Text
            style={{
              fontSize: 17,
              lineHeight: 24,
              fontWeight: "600",
              color: colors.ink,
              textAlign: "center",
            }}
          >
            Piyano çalıyor…
          </Text>
        )}
        {e.phase === "settling" && (
          <Text
            style={{
              fontSize: 17,
              lineHeight: 24,
              fontWeight: "600",
              color: colors.ink,
              textAlign: "center",
            }}
          >
            Dinleme birazdan başlayacak…
          </Text>
        )}
        {e.phase === "requesting" && (
          <Text
            style={{
              fontSize: 17,
              lineHeight: 24,
              fontWeight: "600",
              color: colors.ink,
              textAlign: "center",
            }}
          >
            Mikrofon hazırlanıyor…
          </Text>
        )}
        {e.phase === "result" && (
          <>
            <Text
              accessibilityLiveRegion="polite"
              style={{
                fontSize: 17,
                lineHeight: 24,
                fontWeight: "600",
                color: colors.ink,
                textAlign: "center",
              }}
            >
              {e.verdict?.correct
                ? "Harika, doğru notayı yakaladın!"
                : "Süre doldu, yeniden deneyebilirsin."}
            </Text>
            {e.verdict?.correct && advance && (
              <>
                <Text
                  style={{
                    fontSize: 17,
                    lineHeight: 24,
                    fontWeight: "600",
                    color: colors.ink,
                    textAlign: "center",
                  }}
                >
                  Yeni nota 2 saniye sonra çalacak…
                </Text>
              </>
            )}
          </>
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
      </View>
    </AnswerPanel>
  );
}
