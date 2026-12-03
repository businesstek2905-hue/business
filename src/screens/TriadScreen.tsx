import { QuestionSequence } from "../engine/questionSequence";
import {
  LocalizedText as Text,
  LocalizedPressable as Pressable,
  LocalizedSwitch as Switch,
} from "../i18n/Language";
import { StaffNote } from "../components/StaffNote";
import { chooseQuad, chooseMixedQuad, quadsForTrack } from "../engine/quads";
import React, { useEffect, useRef, useState } from "react";
import { AppState, View } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { Track, Verdict } from "../engine/exercise";
import {
  Triad,
  chooseTriad,
  chooseMixedTriad,
  triadsForTrack,
  triadVariantLabel,
} from "../engine/triads";
import { createAudioService } from "../audio/service";
import { midiToHz } from "../analysis/notes";
import { studyGap, studyTiming } from "../engine/study";
import { TriadAnswer } from "../components/TriadAnswer";
import { StudySpeed } from "../components/StudySpeed";
import { Button } from "../components/UI";
import { colors, styles as s } from "../theme/theme";
export function TriadScreen({
  track,
  group,
  variant,
  study,
  onBack,
  onResult,
  canSave,
  examMode = false,
  autoStart = true,
  initialChord,
  questionLabel,
  voices = 3,
  cumulative = false,
}: {
  track: Track;
  group: number;
  variant: number;
  study: boolean;
  onBack: () => void;
  onResult: (chord: Triad, responses: readonly (Verdict | null)[]) => void;
  canSave: boolean;
  examMode?: boolean;
  autoStart?: boolean;
  initialChord?: Triad;
  questionLabel?: string;
  voices?: 3 | 4;
  cumulative?: boolean;
}) {
  const sequence = useRef(new QuestionSequence());
  const mixed = group === 0 || cumulative;
  const through = cumulative ? { group, variant } : undefined;
  const choose = voices === 4 ? chooseQuad : chooseTriad;
  const chooseMixed = voices === 4 ? chooseMixedQuad : chooseMixedTriad;
  const forTrack = voices === 4 ? quadsForTrack : triadsForTrack;
  const chords = mixed ? [] : forTrack(track, group, variant);
  const [chord, setChord] = useState(
    () =>
      initialChord ??
      (mixed
        ? chooseMixed(track, undefined, Math.random, sequence.current, through)
        : study
          ? chords[0]!
          : choose(
              track,
              group,
              variant,
              undefined,
              Math.random,
              sequence.current,
            )),
  );
  const [index, setIndex] = useState(0),
    [round, setRound] = useState(0),
    [speed, setSpeed] = useState(1),
    [running, setRunning] = useState(false),
    [awaiting, setAwaiting] = useState(false),
    [complete, setComplete] = useState(false),
    [finished, setFinished] = useState(false),
    [check, setCheck] = useState(true),
    [error, setError] = useState("");
  const [activeVoice, setActiveVoice] = useState<number | undefined>();
  const [separatedPlayback, setSeparatedPlayback] = useState(false);
  const [autoPlay, setAutoPlay] = useState(autoStart);
  const [autoNext, setAutoNext] = useState(false);
  const speedRef = useRef(1),
    controller = useRef<AbortController | null>(null),
    service = useRef<ReturnType<typeof createAudioService> | null>(null);
  const stop = () => {
    setAutoNext(false);
    controller.current?.abort();
    controller.current = null;
    void service.current?.stop().catch(() => {});
    setRunning(false);
  };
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
      controller.current?.abort();
      controller.current = null;
      sub.remove();
      if (typeof document !== "undefined")
        document.removeEventListener("visibilitychange", hide);
      void service.current?.dispose().catch(() => {});
    };
  }, []);
  function select(i: number) {
    setIndex(i);
    setChord(chords[i]!);
    setAwaiting(false);
    setComplete(false);
    setFinished(false);
    setError("");
    setRound((r) => r + 1);
  }
  async function play(from = index) {
    setSeparatedPlayback(false);
    if (controller.current) return;
    const token = new AbortController();
    controller.current = token;
    const audio = (service.current ??= createAudioService());
    setAwaiting(false);
    setComplete(false);
    setFinished(false);
    setRunning(true);
    setError("");
    try {
      await audio.stop();
      if (token.signal.aborted) return;
      for (let i = from; i < chords.length; i++) {
        if (token.signal.aborted) return;
        setIndex(i);
        setChord(chords[i]!);
        let longest = 0;
        await audio.playScale(
          [1, 2, 3].flatMap(() => chords[i]!.midis.map(midiToHz)),
          {
            speed: () => speedRef.current,
            signal: token.signal,
            sustainTogether: true,
            sustainGroupSize: voices,
            onNote: (position) => setActiveVoice(position % voices),
          },
        );
        if (token.signal.aborted) return;
        setActiveVoice(undefined);
        if (check) {
          setRound((r) => r + 1);
          setAwaiting(true);
          break;
        }
        await audio.playChord(chords[i]!.midis.map(midiToHz), {
          maxDuration: studyTiming(speedRef.current).maxDuration,
          minDuration: longest + 0.25,
        });
        if (token.signal.aborted) return;
        await studyGap(750 / speedRef.current, token.signal);
      }
      if (controller.current === token) {
        setFinished(!check);
        setRunning(false);
        controller.current = null;
      }
    } catch (e) {
      if (controller.current === token) {
        setError(e instanceof Error ? e.message : "Ses çalınamadı.");
        stop();
      }
    }
  }
  const next = () => {
    setSeparatedPlayback(false);
    setAutoNext(false);
    if (study) {
      if (index === chords.length - 1) {
        setAwaiting(false);
        setFinished(true);
      } else {
        select(index + 1);
        void play(index + 1);
      }
    } else {
      setAutoPlay(true);
      setChord(
        mixed
          ? chooseMixed(track, chord.id, Math.random, sequence.current, through)
          : choose(
              track,
              group,
              variant,
              chord.id,
              Math.random,
              sequence.current,
            ),
      );
      setRound((r) => r + 1);
      setComplete(false);
    }
  };
  const nextRef = useRef(next);
  nextRef.current = next;
  useEffect(() => {
    if (!autoNext) return;
    const timer = setTimeout(() => nextRef.current(), 2000);
    return () => clearTimeout(timer);
  }, [autoNext]);
  return (
    <View style={{ gap: 22 }}>
      <Pressable
        accessibilityRole="button"
        onPress={onBack}
        style={[s.row, { gap: 8, minHeight: 36 }]}
      >
        <ArrowLeft size={16} color={colors.muted} />
        <Text style={{ color: colors.muted }}>Akor gruplarına dön</Text>
      </Pressable>
      <Text style={s.label}>
        {voices} SES · {study ? "DİNLEME ÇALIŞMASI" : "EGZERSİZ"}
      </Text>
      <Text style={s.title}>
        {group}. Grup · {triadVariantLabel(group, variant)}
      </Text>
      <Text style={s.subtitle}>
        {chord.label}
        {!study && ` · ${chord.names.join("–")}`}
      </Text>
      <View style={[s.card, { gap: 18 }]}>
        {study && (
          <>
            <StaffNote
              midis={chord.midis}
              spellings={chord.names}
              active={activeVoice}
            />
            <StudySpeed
              value={speed}
              onChange={(v) => {
                speedRef.current = v;
                setSpeed(v);
              }}
            />
            <View style={[s.row, { justifyContent: "space-between" }]}>
              <Text style={s.subtitle}>Tuner ile cevap kontrolü</Text>
              <Switch
                accessibilityLabel="Tuner ile cevap kontrolü"
                value={check}
                onValueChange={setCheck}
                disabled={running || awaiting}
              />
            </View>
            <Text style={s.subtitle}>
              Kulağını aralık ve akorlara alıştırmak için ilk üç tekrarda
              sesleri tek tek “na” hecesiyle söyle. Dördüncü tekrarda sesler
              birlikte çalarken oluşan tınıyı dinle.
            </Text>
          </>
        )}
        {(!study || awaiting) && (
          <TriadAnswer
            key={`${chord.id}-${round}`}
            title={
              questionLabel ??
              (cumulative ? `${voices} Ses · Karışık çalışma` : mixed ? `${voices} Ses Sınav` : `${voices} Ses · ${group}. Grup`)
            }
            examMode={examMode}
            onBack={onBack}
            footer={
              <>
                {autoNext && (
                  <Text accessibilityLiveRegion="polite" style={s.subtitle}>
                    {study && index === chords.length - 1
                      ? "Çalışma 2 saniye sonra tamamlanacak."
                      : "Yeni akor 2 saniye sonra çalacak…"}
                  </Text>
                )}
                {autoNext && (
                  <Button
                    secondary
                    label="Otomatik geçişi durdur"
                    onPress={() => setAutoNext(false)}
                  />
                )}
                {!examMode && !autoNext && !study && complete && (
                  <Button
                    disabled={!study && !canSave}
                    label={
                      study
                        ? index === chords.length - 1
                          ? "Çalışmayı bitir"
                          : "Sonraki akora geç"
                        : "Yeni akor"
                    }
                    onPress={next}
                  />
                )}
              </>
            }
            chord={chord}
            track={track}
            skipPlayback={false}
            autoPlay={study || autoPlay}
            separatedPlayback={separatedPlayback}
            onSeparatedReplay={() => {
              setAutoNext(false);
              setComplete(false);
              setSeparatedPlayback(true);
              setAutoPlay(true);
              setRound((r) => r + 1);
            }}
            onNext={next}
            onReplay={() => {
              setSeparatedPlayback(false);
              setAutoNext(false);
              setComplete(false);
              if (study) void play();
              else {
                setAutoPlay(true);
                setRound((r) => r + 1);
              }
            }}
            enabled={study || canSave}
            onDone={(responses) => {
              setComplete(true);
              setAutoNext(
                !examMode &&
                  responses.length === voices &&
                  responses.every((response) => response?.correct),
              );
              if (!study) onResult(chord, responses);
            }}
          />
        )}
        {study &&
          !awaiting &&
          (finished ? (
            <>
              <Text style={s.subtitle}>Çalışma tamamlandı.</Text>
              <Button
                label="Baştan çalış"
                onPress={() => {
                  select(0);
                  void play(0);
                }}
              />
            </>
          ) : running ? (
            <>
              <Text style={s.subtitle}>Sesler çalıyor…</Text>
              <Button secondary label="Durdur" onPress={stop} />
            </>
          ) : (
            <Button label="Çalışmayı başlat" onPress={() => void play()} />
          ))}
        {study && !awaiting && !running && (
          <View style={{ gap: 8 }}>
            <Button
              secondary
              label="Önceki konum"
              disabled={index === 0}
              onPress={() => select(index - 1)}
            />
          </View>
        )}
        {!!error && (
          <Text accessibilityRole="alert" style={{ color: colors.red }}>
            {error}
          </Text>
        )}
      </View>
      <Text style={[s.subtitle, { fontSize: 12 }]}>
        {voices === 4 ? "Dört" : "Üç"} ses, yüklediğin tek nota kayıtları
        birleştirilerek çalınır. Aralıklar ardışıktır.
        {study
          ? " Dinleme çalışması başarı sayacına eklenmez."
          : " Tüm sesler tamamlandığında tek deneme kaydedilir."}
      </Text>
    </View>
  );
}
