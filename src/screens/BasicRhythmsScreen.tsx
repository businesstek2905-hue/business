import { PaginationBar } from "../components/PaginationBar";
import {
  rhythmCollections,
  type RhythmCollectionKey,
} from "../engine/rhythmCollections";
import React, { useEffect, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react-native";
import { AppState, View } from "react-native";
import {
  LocalizedText as Text,
  LocalizedPressable as Pressable,
} from "../i18n/Language";
import {
  BasicRhythm,
  rhythmOnsets,
  rhythmAccentIndices,
  rhythmBeats,
  rhythmSchedule,
  rhythmLead,
  assessRhythm,
  rhythmAnswerWindow,
  rhythmCompletionDelay,
} from "../engine/basicRhythms";
import { RhythmTapPad } from "../components/RhythmTapPad";
import { RhythmFeedback } from "../components/RhythmFeedback";
import { RhythmCelebration } from "../components/RhythmCelebration";
import { BasicRhythmStaff } from "../components/BasicRhythmStaff";
import { createBasicRhythmAudio } from "../audio/basicRhythmAudio";
import { AnswerPanel } from "../components/AnswerPanel";
import { Button } from "../components/UI";
import { colors, styles as s } from "../theme/theme";
type Audio = ReturnType<typeof createBasicRhythmAudio>;
type Phase =
  "idle" | "loading" | "count" | "listen" | "ready" | "answer" | "result";
export function BasicRhythmsScreen({
  onBack,
  level = "basic",
}: {
  onBack: () => void;
  level?: RhythmCollectionKey;
}) {
  const {
    items,
    title: collectionTitle,
  }: { items: readonly BasicRhythm[]; title: string } =
    rhythmCollections[level];
  const [page, setPage] = useState(0);
  const [showNotation, setShowNotation] = useState(true);
  const pageSize = level !== "basic" ? 10 : items.length;
  const [selected, setSelected] = useState<number | null>(null),
    [bpm, setBpm] = useState(60),
    [auto, setAuto] = useState(false);
  const intro = useRef(true);
  const audio = useRef<Audio | null>(null);
  audio.current ??= createBasicRhythmAudio();
  useEffect(
    () => () => {
      void audio.current?.dispose();
    },
    [],
  );
  if (selected !== null)
    return (
      <RhythmPractice
        key={selected}
        rhythm={items[selected]!}
        collectionTitle={collectionTitle}
        showNotation={showNotation}
        onToggleNotation={() => setShowNotation((value) => !value)}
        intro={intro}
        audio={audio.current}
        bpm={bpm}
        setBpm={setBpm}
        auto={auto}
        onRestart={() => {
          intro.current = true;
          setAuto(true);
          setSelected(0);
        }}
        onBack={() => {
          setAuto(false);
          setPage(Math.floor(selected / pageSize));
          setSelected(null);
        }}
        onNext={
          selected < items.length - 1
            ? () => {
                setAuto(true);
                setSelected(selected + 1);
              }
            : undefined
        }
      />
    );
  return (
    <View style={{ gap: 18, paddingBottom: level === "basic" ? 0 : 100 }}>
      <Button secondary label="Ritim çalışmalarına dön" onPress={onBack} />
      <Text accessibilityRole="header" style={s.title}>
        {collectionTitle}
      </Text>
      <Text style={s.subtitle}>
        Tartımı dinle, ardından ekrana dokunarak tekrar et.
      </Text>
      <Text style={{ fontSize: 12, color: colors.muted }}>
        Vuruş sayısı tam olmalı; zamanlama başarısı en az %80 olmalı.
      </Text>
      {items[0]?.meter === 6 && (
        <Text style={s.subtitle}>
          6/8’de iki ana vuruş vardır; her ana vuruş üç sekizliktir. Hız ayarı
          noktalı dörtlük vuruşa göredir.
        </Text>
      )}
      <Text style={{ fontSize: 12, color: colors.muted }}>
        Tempo esnekliği: ±%40
      </Text>
      {level !== "basic" && (
        <View style={{ gap: 8 }}>
          <Text style={s.subtitle}>
            {items.length} çalışma{(items[0]?.meter === 5 || items[0]?.meter === 7 || items[0]?.meter === 9) ? ` · Her çalışmada ${items[0].measures?.length} adet ${items[0].meter}/8’lik ölçü.` : ""}
          </Text>
          <Text style={[s.label, { textAlign: "center" }]}>
            {page * 10 + 1}–{Math.min(items.length, (page + 1) * 10)} / {items.length}
          </Text>
          <PaginationBar page={page} total={items.length} onPage={setPage} />
        </View>
      )}
      {items
        .slice(page * pageSize, (page + 1) * pageSize)
        .map((rhythm, offset) => {
          const index = page * pageSize + offset;
          return (
            <View key={rhythm.id} style={[s.card, { gap: 10 }]}>
              <Text style={s.label}>
                {level !== "basic"
                  ? rhythm.title
                  : `${index + 1}. ${rhythm.title}`}
              </Text>
              <BasicRhythmStaff rhythm={rhythm} />
              <Button
                label="Bu tartımı çalış"
                onPress={() => {
                  setAuto(false);
                  setSelected(index);
                }}
              />
            </View>
          );
        })}
    </View>
  );
}
function RhythmPractice({
  intro,
  collectionTitle,
  showNotation,
  onToggleNotation,
  rhythm,
  audio,
  bpm,
  setBpm,
  auto,
  onNext,
  onRestart,
  onBack,
}: {
  rhythm: BasicRhythm;
  collectionTitle: string;
  showNotation: boolean;
  onToggleNotation: () => void;
  intro: React.RefObject<boolean>;
  audio: Audio;
  bpm: number;
  setBpm: (bpm: number) => void;
  auto: boolean;
  onNext?: () => void;
  onRestart: () => void;
  onBack: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle"),
    [beat, setBeat] = useState(1),
    [active, setActive] = useState<number | undefined>(),
    [tapCount, setTapCount] = useState(0),
    [error, setError] = useState(""),
    [result, setResult] = useState<ReturnType<typeof assessRhythm> | null>(
      null,
    );
  const frame = useRef(0),
    generation = useRef(0),
    answerStart = useRef<number | null>(null),
    taps = useRef<number[]>([]),
    accepting = useRef(false),
    completedAt = useRef<number | null>(null),
    tickRef = useRef<() => void>(() => {});
  const timing = rhythmSchedule(rhythm, bpm),
    busy = phase !== "idle" && phase !== "result";
  function stop() {
    generation.current++;
    cancelAnimationFrame(frame.current);
    audio.stop();
    answerStart.current = null;
    accepting.current = false;
    setPhase("idle");
    setActive(undefined);
  }
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") stop();
    });
    const hide = () => {
      if (typeof document !== "undefined" && document.hidden) stop();
    };
    if (typeof document !== "undefined")
      document.addEventListener("visibilitychange", hide);
    return () => {
      generation.current++;
      cancelAnimationFrame(frame.current);
      audio.stop();
      sub.remove();
      if (typeof document !== "undefined")
        document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  async function play() {
    if (busy) return;
    const token = ++generation.current;
    const lead = rhythmLead(rhythm, intro.current);
    const timing = rhythmSchedule(rhythm, bpm, lead);
    setPhase("loading");
    setError("");
    setResult(null);
    setTapCount(0);
    setActive(undefined);
    taps.current = [];
    completedAt.current = null;
    answerStart.current = null;
    accepting.current = false;
    try {
      const start = await audio.play(timing.count, timing.reference, rhythm.meter === 5 || rhythm.meter === 7 || rhythm.meter === 9, rhythmAccentIndices(rhythm));
      if (token !== generation.current || start === null) return;
      intro.current = false;
      const tick = () => {
        if (token !== generation.current) return;
        const elapsed = performance.now() - start;
        if (
          answerStart.current !== null &&
          (performance.now() - answerStart.current >=
            rhythmAnswerWindow(rhythm, bpm) ||
            (completedAt.current !== null &&
              performance.now() >= completedAt.current))
        ) {
          accepting.current = false;
          answerStart.current = null;
          audio.stop();
          setActive(undefined);
          setResult(assessRhythm(rhythm, bpm, taps.current));
          setPhase("result");
          return;
        }
        const next =
          elapsed < timing.listenAt
            ? "count"
            : elapsed < timing.readyAt
              ? "listen"
              : answerStart.current === null
                ? "ready"
                : "answer";
        setPhase(next);
        if (next === "count")
          setBeat(
            Math.max(1, Math.min(lead, Math.floor(elapsed / timing.countBeat) + 1)),
          );
        if (next === "ready") {
          accepting.current = true;
          setActive(undefined);
          return;
        }
        if (next === "answer") {
          setActive(
            Math.min(taps.current.length - 1, rhythmOnsets(rhythm).length - 1),
          );
        } else if (next === "listen") {
          const local =
            next === "listen"
              ? (elapsed - timing.listenAt) / timing.beat
              : (performance.now() - answerStart.current!) / timing.beat;
          const onsets = rhythmOnsets(rhythm);
          let note = -1;
          onsets.forEach((at, index) => {
            if (local >= at) note = index;
          });
          setActive(
            note >= 0 && local < rhythmBeats(rhythm) ? note : undefined,
          );
        } else setActive(undefined);
        frame.current = requestAnimationFrame(tick);
      };
      tickRef.current = tick;
      tick();
    } catch {
      if (token === generation.current) {
        stop();
        setError("Ritim sesi çalınamadı. Tekrar dene.");
      }
    }
  }
  useEffect(() => {
    if (auto) void play();
  }, []);
  useEffect(() => {
    if (phase !== "result" || !result?.passed || !onNext) return;
    const timer = setTimeout(onNext, 800);
    return () => clearTimeout(timer);
  }, [phase, result, onNext]);
  function tap() {
    if (!accepting.current) return;
    const now = performance.now();
    if (answerStart.current === null) {
      answerStart.current = now;
      setPhase("answer");
      setActive(0);
      frame.current = requestAnimationFrame(tickRef.current);
    }
    const offset = now - answerStart.current;
    if (offset >= rhythmAnswerWindow(rhythm, bpm)) return;
    audio.tap(rhythmAccentIndices(rhythm).includes(taps.current.length));
    taps.current.push(offset);
    const expected = rhythmOnsets(rhythm).length;
    if (taps.current.length >= expected) {
      const assessment = assessRhythm(rhythm, bpm, taps.current);
      if (taps.current.length > expected) completedAt.current = now + 180;
      else if (assessment.score === 100)
        completedAt.current =
          now + rhythmCompletionDelay(rhythm, bpm, assessment.tempoScale);
      else completedAt.current = null;
    }
    setTapCount(taps.current.length);
  }
  const title =
    phase === "count"
      ? "Dinlemeye hazırlan"
      : phase === "listen"
        ? "Ritmi dinle"
        : phase === "ready"
          ? "Hazır olduğunda dokun"
          : phase === "answer"
            ? "Şimdi ritme dokun"
            : phase === "result"
              ? "Ritim sonucu"
              : phase === "loading"
                ? "Ritim hazırlanıyor…"
                : "Dinle, sonra dokunarak tekrar et";
  if (phase === "result" && result?.passed && !onNext)
    return (
      <AnswerPanel
        title={collectionTitle}
        onBack={() => {
          stop();
          onBack();
        }}
        controls={
          <>
            <Button
              label="Yeniden başla"
              onPress={() => {
                stop();
                onRestart();
              }}
            />
            <Button
              secondary
              label="Tartım listesine dön"
              onPress={() => {
                stop();
                onBack();
              }}
            />
          </>
        }
      >
        <RhythmCelebration score={result.score} />
      </AnswerPanel>
    );
  return (
    <AnswerPanel
      title={rhythm.title}
      onBack={() => {
        stop();
        onBack();
      }}
      controls={
        <>
          {busy ? (
            <Button secondary label="Durdur" onPress={stop} />
          ) : (
            <>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Button
                  secondary
                  label="−"
                  disabled={bpm <= 60}
                  onPress={() => setBpm(bpm - 10)}
                />
                <Text style={s.label}>{bpm} BPM</Text>
                <Button
                  secondary
                  label="+"
                  disabled={bpm >= 120}
                  onPress={() => setBpm(bpm + 10)}
                />
              </View>
              {phase !== "result" && (
                <Button
                  label="Ritmi dinle ve başla"
                  onPress={() => void play()}
                />
              )}
            </>
          )}
          {error ? (
            <Text accessibilityRole="alert" style={{ color: colors.red }}>
              {error}
            </Text>
          ) : null}
        </>
      }
    >
      <View style={{ gap: 10, alignItems: "center" }}>
        <Text
          accessibilityLiveRegion="polite"
          style={[s.label, { fontSize: 16, textAlign: "center" }]}
        >
          {title}
          {(rhythm.bars || rhythm.measures) && phase === "count"
            ? ` · ${beat}`
            : ""}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={showNotation ? "Notayı gizle" : "Notayı göster"}
          accessibilityState={{ expanded: showNotation }}
          onPress={onToggleNotation}
          style={{
            minHeight: 36,
            flexDirection: "row",
            alignItems: "center",
            gap: 7,
            alignSelf: "flex-end",
            paddingHorizontal: 8,
          }}
        >
          {showNotation ? (
            <EyeOff size={16} color={colors.blue} />
          ) : (
            <Eye size={16} color={colors.blue} />
          )}
          <Text style={{ fontSize: 12, color: colors.blue, fontWeight: "600" }}>
            {showNotation ? "Notayı gizle" : "Notayı göster"}
          </Text>
        </Pressable>
        {showNotation && (
          <BasicRhythmStaff
            rhythm={rhythm}
            active={active}
            compact={phase === "result"}
          />
        )}
        {phase === "count" && !rhythm.bars && !rhythm.measures && (
          <Text style={{ fontSize: 28, fontWeight: "700", color: colors.blue }}>
            {beat}
          </Text>
        )}
        {phase !== "result" && (
          <RhythmTapPad
            onTap={tap}
            ready={phase === "ready"}
            answer={phase === "answer"}
            count={tapCount}
          />
        )}
        {result && phase === "result" ? (
          <View
            testID="rhythm-result"
            style={{ gap: 10, alignItems: "center", width: "100%" }}
          >
            <RhythmFeedback score={result.score} />
            <Text
              style={{
                fontSize: 28,
                fontWeight: "700",
                color: result.passed ? colors.green : colors.ink,
              }}
            >
              %{result.score}
            </Text>
            <Text style={{ fontSize: 12, color: colors.muted }}>
              Doğru: {result.correct} · Eksik: {result.missed} · Fazla veya
              hatalı: {result.extra}
            </Text>
            {result.countMismatch && (
              <Text
                style={{
                  fontSize: 13,
                  color: colors.ink,
                  textAlign: "center",
                  fontWeight: "600",
                }}
              >
                Bu tartımda {result.expected} vuruş gerekiyor; sen{" "}
                {result.tapCount} vurdun.
              </Text>
            )}
            {!result.countMismatch &&
              result.patternScore < result.onsetScore && (
                <Text
                  style={{
                    fontSize: 13,
                    color: colors.ink,
                    textAlign: "center",
                    fontWeight: "600",
                  }}
                >
                  Kısa ve uzun vuruşların oranını, susları ve bağları koru.
                </Text>
              )}
            {!result.passed && (
              <View style={{ width: "100%", marginTop: 8 }}>
                <Button
                  label="Aynı ritmi tekrar dene"
                  onPress={() => void play()}
                />
              </View>
            )}
            {result.passed && (
              <Text style={{ fontSize: 12, color: colors.green }}>
                {onNext
                  ? "Sıradaki tartım birazdan başlayacak."
                  : "Son tartımı tamamladın!"}
              </Text>
            )}
          </View>
        ) : (
          <Text
            style={{ fontSize: 12, color: colors.muted, textAlign: "center" }}
          >
            {rhythm.tied?.length
              ? "Uzatma bağıyla bağlı ikinci notaya yeniden vurma; bağlı notaları tek vuruş olarak sürdür."
              : rhythm.measures
                ? "Sus işaretlerinde dokunma. Cevap ilk sesli vuruşunla başlar; sonraki susların süresini koru."
                : "Tartımı dinledikten sonra hazır olduğunda dokun. İlk vuruşun cevabı başlatır; diğer vuruşları aynı ritimde sürdür."}
          </Text>
        )}
      </View>
    </AnswerPanel>
  );
}
