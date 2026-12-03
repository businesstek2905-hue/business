import {
  LocalizedText as Text,
  LocalizedPressable as Pressable,
  LocalizedSwitch as Switch,
} from "../i18n/Language";
import { StaffNote } from "../components/StaffNote";
import React, { useEffect, useRef, useState } from "react";
import { AppState, View } from "react-native";
import { StudySpeed } from "../components/StudySpeed";
import { StudyAnswer } from "../components/StudyAnswer";
import { ArrowLeft, Play, Square } from "lucide-react-native";
import { Track } from "../engine/exercise";
import {
  IntervalKind,
  intervalPairsForTrack,
  intervalTitles,
} from "../engine/intervals";
import {
  studyPlan,
  runStudy,
  StudyStep,
  studyGap,
  studyTiming,
} from "../engine/study";
import { createAudioService } from "../audio/service";
import { intervalRecording } from "../audio/intervalRecordings";
import { midiToHz } from "../analysis/notes";
import { Button } from "../components/UI";
import { colors, styles as s } from "../theme/theme";

export function IntervalStudyScreen({
  track,
  kind,
  onBack,
}: {
  track: Track;
  kind: IntervalKind;
  onBack: () => void;
}) {
  const pairs = intervalPairsForTrack(track, kind).sort(
    (a, b) => a.midis[0] - b.midis[0],
  );
  const [index, setIndex] = useState(0);
  const [speed, setSpeed] = useState(1);
  const speedRef = useRef(1);
  const [checkAnswer, setCheckAnswer] = useState(true);
  const [awaitingAnswer, setAwaitingAnswer] = useState(false);
  const [answerRound, setAnswerRound] = useState(0);
  const [step, setStep] = useState<StudyStep | null>(null);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");
  const service = useRef<ReturnType<typeof createAudioService> | null>(null);
  const controller = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  function stop() {
    controller.current?.abort();
    controller.current = null;
    void service.current?.stop().catch(() => {});
    setRunning(false);
    setStep(null);
  }
  useEffect(() => {
    mounted.current = true;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") stop();
    });
    const visibility = () => {
      if (typeof document !== "undefined" && document.hidden) stop();
    };
    if (typeof document !== "undefined")
      document.addEventListener("visibilitychange", visibility);
    return () => {
      mounted.current = false;
      controller.current?.abort();
      controller.current = null;
      subscription.remove();
      if (typeof document !== "undefined")
        document.removeEventListener("visibilitychange", visibility);
      void service.current?.dispose().catch(() => {});
    };
  }, []);
  async function start(from = index) {
    if (controller.current) return;
    const current = new AbortController();
    controller.current = current;
    const audio = (service.current ??= createAudioService());
    setAwaitingAnswer(false);
    setRunning(true);
    setError("");
    setFinished(false);
    try {
      await audio.stop();
      if (current.signal.aborted) return;
      let complete = true;
      for (let i = from; i < pairs.length; i++) {
        const currentPair = pairs[i]!;
        setIndex(i);
        await audio.playScale(
          [1, 2, 3].flatMap(() => currentPair.midis.map(midiToHz)),
          {
            speed: () => speedRef.current,
            signal: current.signal,
            sustainTogether: true,
            sustainGroupSize: 2,
            onNote: (position) => {
              const voice = position % 2;
              setStep({
                pair: currentPair,
                pairIndex: i,
                repetition: (Math.floor(position / 2) + 1) as 1 | 2 | 3,
                voice: voice === 0 ? "lower" : "upper",
                midi: currentPair.midis[voice]!,
              });
            },
          },
        );
        if (current.signal.aborted) {
          complete = false;
          break;
        }
        setStep({
          pair: currentPair,
          pairIndex: i,
          repetition: 4,
          voice: "together",
          midi: currentPair.midis[0],
        });
        // The answer screen plays the fourth, simultaneous question with its microphone active.
        if (checkAnswer) break;
        await audio.play(
          midiToHz(currentPair.midis[0]),
          intervalRecording(currentPair.id),
        );
        if (current.signal.aborted) {
          complete = false;
          break;
        }
        await studyGap(750 / speedRef.current, current.signal);
      }
      if (mounted.current && controller.current === current) {
        setFinished(complete && !checkAnswer);
        setAwaitingAnswer(complete && checkAnswer);
        setAnswerRound((r) => r + 1);
        setRunning(false);
        setStep(null);
        controller.current = null;
      }
    } catch (e) {
      if (mounted.current && controller.current === current) {
        setError(
          e instanceof Error ? e.message : "Kayıt çalınamadı. Tekrar deneyin.",
        );
        stop();
      }
    }
  }
  const pair = pairs[index]!;
  function select(next: number) {
    setAwaitingAnswer(false);
    setIndex(next);
    setStep(null);
    setFinished(false);
    setError("");
  }
  return (
    <View style={{ gap: 22 }}>
      <Pressable
        accessibilityRole="button"
        onPress={onBack}
        style={[s.row, { gap: 8, minHeight: 36 }]}
      >
        <ArrowLeft size={16} color={colors.muted} />
        <Text style={{ color: colors.muted, fontSize: 12 }}>
          Aralıklara dön
        </Text>
      </Pressable>
      <View style={{ gap: 8 }}>
        <Text style={[s.label, { color: colors.blue }]}>2 SES · ÇALIŞMA</Text>
        <Text style={s.title}>{intervalTitles[kind]}</Text>
        <Text style={s.subtitle}>
          Kulağını aralık ve akorlara alıştırmak için ilk üç tekrarda sesleri
          tek tek “na” hecesiyle söyle. Dördüncü tekrarda sesler birlikte
          çalarken oluşan tınıyı dinle.
        </Text>
      </View>
      <View style={[s.card, { gap: 18 }]}>
        <StudySpeed
          value={speed}
          onChange={(value) => {
            speedRef.current = value;
            setSpeed(value);
          }}
        />
        <View style={[s.row, { justifyContent: "space-between", gap: 12 }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: "600", color: colors.ink }}>
              Tuner ile cevap kontrolü
            </Text>
            <Text style={[s.subtitle, { fontSize: 12 }]}>
              Kapalıysa çiftler otomatik ilerler.
            </Text>
          </View>
          <Switch
            accessibilityLabel="Tuner ile cevap kontrolü"
            value={checkAnswer}
            disabled={running || awaitingAnswer}
            onValueChange={setCheckAnswer}
          />
        </View>
        <Text style={s.label}>
          KROMATİK SIRA · {index + 1} / {pairs.length}
        </Text>
        <StaffNote
          midis={pair.midis}
          spellings={pair.names}
          active={
            step?.voice === "lower"
              ? 0
              : step?.voice === "upper"
                ? 1
                : undefined
          }
        />
        <View style={{ flexDirection: "row", gap: 8 }}>
          {[1, 2, 3, 4].map((n) => (
            <View
              key={n}
              style={{
                flex: 1,
                padding: 12,
                borderRadius: 12,
                backgroundColor:
                  step?.repetition === n ? colors.pale : colors.bg,
              }}
            >
              <Text
                style={{
                  fontWeight: "700",
                  color: step?.repetition === n ? colors.blue : colors.muted,
                }}
              >
                {n}. tekrar
              </Text>
              <Text style={{ fontSize: 11, color: colors.muted, marginTop: 6 }}>
                {n === 4 ? "Birlikte" : "Tek tek"}
              </Text>
            </View>
          ))}
        </View>
        <Text
          accessibilityLiveRegion="polite"
          style={{ fontSize: 17, fontWeight: "600", color: colors.blue }}
        >
          {finished
            ? "Çalışma tamamlandı."
            : step
              ? `${step.repetition}. tekrar · ${step.voice === "lower" ? "Kalın ses" : step.voice === "upper" ? "İnce ses" : "İki ses birlikte"}`
              : "Dinlemeye hazır"}
        </Text>
        {awaitingAnswer ? (
          <StudyAnswer
            key={`${pair.id}-${answerRound}`}
            pair={pair}
            track={track}
            isLast={index === pairs.length - 1}
            onBack={() => setAwaitingAnswer(false)}
            onReplay={() => void start()}
            onNext={() => {
              setAwaitingAnswer(false);
              if (index === pairs.length - 1) setFinished(true);
              else {
                select(index + 1);
                void start(index + 1);
              }
            }}
          />
        ) : running ? (
          <Button
            label="Durdur"
            secondary
            onPress={stop}
            icon={<Square size={16} color={colors.blue} />}
          />
        ) : finished ? (
          <Button
            label="Baştan çalış"
            onPress={() => {
              select(0);
              void start(0);
            }}
          />
        ) : (
          <Button
            label="Çalışmayı başlat"
            onPress={() => void start()}
            icon={<Play size={16} color="white" />}
          />
        )}
        {!awaitingAnswer && (
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button
                secondary
                label="Önceki çift"
                disabled={running || index === 0}
                onPress={() => select(index - 1)}
              />
            </View>
          </View>
        )}
        {!!error && (
          <Text accessibilityRole="alert" style={{ color: colors.red }}>
            {error}
          </Text>
        )}
      </View>
      <Text style={s.subtitle}>
        Tek tek çalmada yüklediğin tek nota kayıtları, birlikte çalmada bu
        aralığın kaydı kullanılır. Tuner kontrolü açıksa ses bitince mikrofon
        otomatik açılır. Çalışma başarı istatistiğine eklenmez.
      </Text>
      <Text style={[s.subtitle, { fontSize: 12 }]}>
        {track === "lise" ? "Do4–Do5 sınırına uygun kayıtlar çalınır. " : ""}
        Yalnızca mevcut ve doğrulanmış çiftler sırayla çalınır.
      </Text>
    </View>
  );
}
