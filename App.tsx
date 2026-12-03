import { readMelodyCourse, MelodyCourseSection } from "./src/engine/melodyCurriculum";
import { hardMajorMelodies } from "./src/engine/hardMajorMelodies";
import { kurdiEasyMelodies, kurdiMediumMelodies } from "./src/engine/kurdiMelodies";
import { hicazMelodies, hicazMediumMelodies } from "./src/engine/hicazMelodies";
import preparationMelodies from "./src/engine/preparationMelodies.json";
import { easyMelodies, laMinor24Melodies, laMinor34Melodies, mediumMelodies } from "./src/engine/easyMelodies";
import type { RhythmCollectionKey } from "./src/engine/rhythmCollections";
import { BasicRhythmsScreen } from "./src/screens/BasicRhythmsScreen";
import { OutputModeProvider } from "./src/audio/OutputMode";
import { OutputSelector } from "./src/components/OutputSelector";
import { LanguageProvider } from "./src/i18n/Language";
import { LanguageSelector } from "./src/components/LanguageSelector";
import {
  LocalizedText as Text,
  LocalizedPressable as Pressable,
} from "./src/i18n/Language";
import { ScaleScreen } from "./src/screens/ScaleScreen";
import { ScaleKind } from "./src/engine/scales";
import { ExamScreen } from "./src/screens/ExamScreen";
import { appendExam, ExamResult } from "./src/storage/progress";
import { TriadGroupsScreen } from "./src/screens/TriadGroupsScreen";
import { TunerScroll } from "./src/components/TunerScroll";
import { TriadScreen } from "./src/screens/TriadScreen";
import { Triad } from "./src/engine/triads";
import { appendTriadAttempt } from "./src/storage/progress";
import { IntervalStudyScreen } from "./src/screens/IntervalStudyScreen";
import React, { useEffect, useRef, useState } from "react";
import { Platform, ScrollView, View, useWindowDimensions } from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
  BookOpen,
  ChartNoAxesCombined,
  House,
  Music2,
} from "lucide-react-native";
import { HomeScreen } from "./src/screens/HomeScreen";
import { ExerciseScreen } from "./src/screens/ExerciseScreen";
import { ProgressScreen } from "./src/screens/ProgressScreen";
import { LibraryScreen } from "./src/screens/LibraryScreen";
import { IntervalsScreen } from "./src/screens/IntervalsScreen";
import { IntervalExerciseScreen } from "./src/screens/IntervalExerciseScreen";
import { IntervalPair, IntervalKind } from "./src/engine/intervals";
import { CategoriesScreen } from "./src/screens/CategoriesScreen";
import { Logo } from "./src/components/UI";
import { Track, Verdict } from "./src/engine/exercise";
import {
  appendAttempt,
  appendIntervalAttempt,
  emptyProgress,
  loadProgress,
  Progress,
  saveProgress,
} from "./src/storage/progress";
import { colors, styles as s } from "./src/theme/theme";
type Tab = "home" | "library" | "progress";
function Shell() {
  const insets = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= 760;
  const [melodySpeed, setMelodySpeed] = useState(1);
  const [melodyNotationVisible, setMelodyNotationVisible] = useState(true);
  const [autoPlayMelody, setAutoPlayMelody] = useState(false);
  const [melodyPage, setMelodyPage] = useState(0);
  const [melody, setMelody] = useState<number | null>(null);
  const [scale, setScale] = useState<{ track: Track; kind: ScaleKind } | null>(
    null,
  );
  const [tab, setTab] = useState<Tab>("home");
  const [track, setTrack] = useState<Track | null>(null);
  const [chordVoices, setChordVoices] = useState<3 | 4>(3);
  const [triadTrack, setTriadTrack] = useState<Track | null>(null);
  const [triadSelection, setTriadSelection] = useState<{
    group: number;
    variant: number;
    study: boolean;
    cumulative?: boolean;
  } | null>(null);
  const [intervalTrack, setIntervalTrack] = useState<Track | null>(null);
  const [intervalCumulative, setIntervalCumulative] = useState(false);
  const [intervalPlaying, setIntervalPlaying] = useState(false);
  const [intervalStudying, setIntervalStudying] = useState(false);
  const [intervalKind, setIntervalKind] = useState<IntervalKind | "mixed">(
    "k2",
  );
  const [basicRhythmsOpen, setBasicRhythmsOpen] =
    useState<RhythmCollectionKey | null>(null);
  const [studySection, setStudySection] = useState<
    | "sound"
    | "rhythm"
    | "rhythm24"
    | "rhythm34"
    | "rhythm44"
    | "rhythm68"
    | "rhythmAksak"
    | "rhythm58"
    | "rhythm78"
    | "rhythm98"
    | "scale"
    | "melody"
    | MelodyCourseSection
    | "easyMelody"
    | "mediumMelody"
    | "hardMelody"
    | "preparationMelody"
    | "majorMelody"
    | "makamMelody"
    | "hicazMelody"
    | "hicazEasy"
    | "hicazMedium"
    | "kurdiMelody"
    | "kurdiEasy"
    | "kurdiMedium"
    | "laMinor"
    | "laMinor24"
    | "laMinor34"
    | null
  >(null);
  const melodyCourse = readMelodyCourse(studySection);
  const modalMelody = studySection === "hicazEasy" || studySection === "hicazMedium" || studySection === "kurdiEasy" || studySection === "kurdiMedium";
  const melodyMeter = melodyCourse?.numerator ?? (modalMelody ? 2 : studySection === "hardMelody" ? 2 : studySection === "laMinor24" ? 2 : studySection === "laMinor34" ? 3 : 4);
  const melodyCollection = melodyCourse?.melodies ?? (
    studySection === "kurdiMedium" ? kurdiMediumMelodies :
    studySection === "kurdiEasy" ? kurdiEasyMelodies :
    studySection === "hicazMedium" ? hicazMediumMelodies :
    studySection === "hicazEasy" ? hicazMelodies :
    studySection === "laMinor24" ? laMinor24Melodies :
    studySection === "laMinor34" ? laMinor34Melodies :
    studySection === "preparationMelody" ? preparationMelodies :
    studySection === "hardMelody" ? hardMajorMelodies : studySection === "mediumMelody" ? mediumMelodies : easyMelodies);
  const [categoryTrack, setCategoryTrack] = useState<Track | null>(null);
  const [progress, setProgress] = useState(emptyProgress);
  const current = useRef<Progress>(emptyProgress);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [storageError, setStorageError] = useState("");
  const scroll = useRef<React.ElementRef<typeof ScrollView>>(null);
  const scrollOffset = useRef(0);
  const chordListOffset = useRef(0);
  const pendingRestore = useRef<number | null>(null);
  function restoreChordList() {
    pendingRestore.current = chordListOffset.current;
    setTriadSelection(null);
  }
  function restoreScroll() {
    const y = pendingRestore.current;
    if (y === null) return;
    scroll.current?.scrollTo({ y, animated: false });
  }
  async function load() {
    try {
      const p = await loadProgress();
      current.current = p;
      setProgress(p);
      setLoaded(true);
      setStorageError("");
    } catch {
      setStorageError(
        "İlerlemen okunamadı. Mevcut verileri korumak için egzersizler bekletiliyor. Tekrar dene.",
      );
    }
  }
  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    if (pendingRestore.current !== null) {
      restoreScroll();
      const frame = requestAnimationFrame(restoreScroll);
      return () => cancelAnimationFrame(frame);
    }
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [
    tab,
    track,
    categoryTrack,
    intervalTrack,
    intervalPlaying,
    intervalStudying,
    triadTrack,
    triadSelection,
  ]);
  async function persist() {
    setSaving(true);
    try {
      await saveProgress(current.current);
      setStorageError("");
    } catch {
      setStorageError(
        "Sonucun bu cihazda saklanamadı. Uygulamayı kapatmadan kaydı tekrar dene.",
      );
    } finally {
      setSaving(false);
    }
  }
  function record(hz: number, verdict: Verdict | null) {
    if (!track || !loaded) return;
    const next = appendAttempt(current.current, track, hz, verdict);
    current.current = next;
    setProgress(next);
    void persist();
  }
  function recordInterval(
    pair: IntervalPair,
    responses: readonly [Verdict | null, Verdict | null],
  ) {
    if (!intervalTrack || !loaded) return;
    const next = appendIntervalAttempt(
      current.current,
      intervalTrack,
      pair,
      responses,
    );
    current.current = next;
    setProgress(next);
    void persist();
  }
  function recordTriad(chord: Triad, responses: readonly (Verdict | null)[]) {
    if (!triadTrack || !loaded) return;
    const next = appendTriadAttempt(
      current.current,
      triadTrack,
      chord,
      responses,
    );
    current.current = next;
    setProgress(next);
    void persist();
  }
  async function recordExam(result: ExamResult) {
    const next = appendExam(current.current, result);
    current.current = next;
    setProgress(next);
    await saveProgress(next);
  }
  function start(selected: Track) {
    setBasicRhythmsOpen(null);
    setScale(null);
    setMelody(null);
    setIntervalTrack(null);
    setTriadTrack(null);
    setTriadSelection(null);
    setIntervalStudying(false);
    setIntervalPlaying(false);
    setTrack(null);
    setStudySection(null);
    setCategoryTrack(selected);
    setTab("library");
  }
  return (
    <View
      style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <View
        style={{
          backgroundColor: "white",
          borderBottomWidth: 1,
          borderColor: colors.line,
        }}
      >
        <View
          style={[
            s.row,
            {
              width: "100%",
              maxWidth: 1120,
              alignSelf: "center",
              paddingHorizontal: wide ? 40 : 22,
              height: 82,
              justifyContent: "space-between",
            },
          ]}
        >
          <Logo />
          <View style={[s.row, { gap: 9 }]}>
            {wide && (
              <Text style={{ fontSize: 11, color: colors.muted }}>
                Müzikle geleceğine hazırlan
              </Text>
            )}
            <OutputSelector />
            <LanguageSelector />
          </View>
        </View>
      </View>
      <TunerScroll.Provider
        value={(node) => {
          scroll.current?.measureInWindow((_x, top) => {
            node.measureInWindow((_nx, y) => {
              scroll.current?.scrollTo({
                y: Math.max(0, scrollOffset.current + y - top - 8),
                animated: true,
              });
            });
          });
        }}
      >
        <ScrollView
          ref={scroll}
          onScroll={(event) => {
            scrollOffset.current = event.nativeEvent.contentOffset.y;
          }}
          onContentSizeChange={() => {
            if (pendingRestore.current === null) return;
            restoreScroll();
            requestAnimationFrame(() => {
              restoreScroll();
              pendingRestore.current = null;
            });
          }}
          scrollEventThrottle={16}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
        >
          <View
            style={{
              width: "100%",
              maxWidth: 1120,
              alignSelf: "center",
              paddingHorizontal: wide ? 40 : 20,
              paddingTop: wide ? 36 : 26,
              gap: 18,
            }}
          >
            {!!storageError && (
              <View
                accessibilityRole="alert"
                style={{
                  backgroundColor: "#FFF0E9",
                  padding: 17,
                  borderRadius: 15,
                  gap: 10,
                }}
              >
                <Text
                  style={{ fontSize: 12, lineHeight: 20, color: colors.amber }}
                >
                  {storageError}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void (loaded ? persist() : load())}
                >
                  <Text style={{ color: colors.blue, fontSize: 13 }}>
                    Tekrar dene
                  </Text>
                </Pressable>
              </View>
            )}
            {basicRhythmsOpen ? (
              <BasicRhythmsScreen
                key={basicRhythmsOpen}
                level={basicRhythmsOpen}
                onBack={() => setBasicRhythmsOpen(null)}
              />
            ) : melody !== null && categoryTrack ? (
              <ScaleScreen key={`${studySection}-${melody}`} collection={melodyCollection} playbackTranspose={modalMelody ? -12 : 0} melodyBpm={melodyCourse?.bpm ?? (studySection === "hardMelody" ? 48 : modalMelody ? 60 : 80)} meter={melodyMeter} denominator={melodyCourse?.denominator ?? 4} preparation={studySection === "preparationMelody"} track={categoryTrack} kind="major" melody={melody} autoPlay={autoPlayMelody}
                showNotation={melodyNotationVisible}
                onToggleNotation={() => setMelodyNotationVisible((visible) => !visible)}
                initialSpeed={melodySpeed}
                onSpeedChange={setMelodySpeed}
                onPreviousMelody={melody > 0 ? () => { setAutoPlayMelody(true); setMelody(melody - 1); } : undefined}
                onNextMelody={melody + 1 < melodyCollection.length ? () => { setAutoPlayMelody(true); setMelody(melody + 1); } : undefined} onBack={() => { setMelodyPage(Math.floor(melody / 10)); setMelody(null); }} />
            ) : scale ? (
              <ScaleScreen
                track={scale.track}
                kind={scale.kind}
                onBack={() => setScale(null)}
              />
            ) : track ? (
              <ExerciseScreen
                key={track}
                track={track}
                onBack={() => setTrack(null)}
                onResult={record}
                canSave={loaded && !saving && !storageError}
              />
            ) : triadTrack ? (
              triadSelection?.group === 0 ? (
                <ExamScreen
                  voices={chordVoices}
                  track={triadTrack}
                  onBack={restoreChordList}
                  onInterval={recordInterval}
                  onTriad={recordTriad}
                  onFinish={recordExam}
                  canSave={loaded && !saving && !storageError}
                />
              ) : triadSelection ? (
                <TriadScreen
                  key={`${triadTrack}-${triadSelection.group}-${triadSelection.variant}-${triadSelection.study}`}
                  track={triadTrack}
                  voices={chordVoices}
                  {...triadSelection}
                  onBack={restoreChordList}
                  onResult={recordTriad}
                  canSave={loaded && !saving && !storageError}
                />
              ) : (
                <TriadGroupsScreen
                  voices={chordVoices}
                  track={triadTrack}
                  onBack={() => setTriadTrack(null)}
                  onStart={(group, variant, study, cumulative) => {
                    chordListOffset.current = scrollOffset.current;
                    setTriadSelection({ group, variant, study, cumulative });
                  }}
                />
              )
            ) : intervalTrack ? (
              intervalStudying ? (
                <IntervalStudyScreen
                  key={`${intervalTrack}-${intervalKind}`}
                  track={intervalTrack}
                  kind={intervalKind === "mixed" ? "k2" : intervalKind}
                  onBack={() => setIntervalStudying(false)}
                />
              ) : intervalPlaying && intervalKind === "mixed" ? (
                <ExamScreen
                  voices={2}
                  track={intervalTrack}
                  onBack={() => setIntervalPlaying(false)}
                  onInterval={recordInterval}
                  onTriad={recordTriad}
                  onFinish={recordExam}
                  canSave={loaded && !saving && !storageError}
                />
              ) : intervalPlaying ? (
                <IntervalExerciseScreen
                  key={`${intervalTrack}-${intervalKind}`}
                  kind={intervalKind}
                  through={intervalCumulative && intervalKind !== "mixed" ? intervalKind : undefined}
                  track={intervalTrack}
                  onBack={() => setIntervalPlaying(false)}
                  onResult={recordInterval}
                  canSave={loaded && !saving && !storageError}
                />
              ) : (
                <IntervalsScreen
                  track={intervalTrack}
                  onBack={() => setIntervalTrack(null)}
                  onStudy={(kind) => {
                    setIntervalKind(kind);
                    setIntervalStudying(true);
                  }}
                  onStart={(kind, cumulative) => {
                    setIntervalCumulative(Boolean(cumulative));
                    setIntervalKind(kind);
                    setIntervalPlaying(true);
                  }}
                />
              )
            ) : categoryTrack ? (
              <CategoriesScreen
                track={categoryTrack}
                onStartRhythm={setBasicRhythmsOpen}
                section={studySection}
                onSection={(section) => {
                  if (readMelodyCourse(section)?.code || section === "kurdiMedium" || section === "kurdiEasy" || section === "hicazMedium" || section === "hicazEasy" || section === "easyMelody" || section === "hardMelody" || section === "mediumMelody" || section === "preparationMelody" || section === "laMinor24" || section === "laMinor34") setMelodyPage(0);
                  setStudySection(section);
                }}
                melodyPage={melodyPage}
                onMelodyPage={setMelodyPage}
                onStartMelody={(index) => { setAutoPlayMelody(false); setMelody(index); }}
                onStartScale={(kind) =>
                  setScale({ track: categoryTrack, kind })
                }
                onBack={() => setCategoryTrack(null)}
                onStartSingle={() => setTrack(categoryTrack)}
                onStartQuad={() => {
                  setChordVoices(4);
                  setTriadTrack(categoryTrack);
                  setTriadSelection(null);
                }}
                onStartTriad={() => {
                  setChordVoices(3);
                  setTriadTrack(categoryTrack);
                  setTriadSelection(null);
                }}
                onStartInterval={() => {
                  setIntervalTrack(categoryTrack);
                  setIntervalStudying(false);
                  setIntervalPlaying(false);
                }}
              />
            ) : tab === "home" ? (
              <HomeScreen progress={progress} onStart={start} />
            ) : tab === "library" ? (
              <LibraryScreen onStart={start} />
            ) : (
              <ProgressScreen progress={progress} />
            )}
            <Text
              style={{
                color: "#A4AFC0",
                fontSize: 10,
                textAlign: "center",
                marginTop: 25,
                letterSpacing: 0.7,
              }}
            >
              DUYDUY · HER SES BİR BAŞLANGIÇ
            </Text>
          </View>
        </ScrollView>
      </TunerScroll.Provider>
      <View
        style={{
          backgroundColor: "white",
          borderTopWidth: 1,
          borderColor: colors.line,
          paddingBottom: Math.max(10, insets.bottom),
        }}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 620,
            alignSelf: "center",
            flexDirection: "row",
            paddingTop: 10,
          }}
        >
          {(
            [
              { id: "home", label: "Ana Sayfa", Icon: House },
              { id: "library", label: "Eğitimler", Icon: BookOpen },
              { id: "progress", label: "Gelişimim", Icon: ChartNoAxesCombined },
            ] as const
          ).map(({ id, label, Icon }) => (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === id }}
              key={id}
              onPress={() => {
                setBasicRhythmsOpen(null);
                setTrack(null);
                setCategoryTrack(null);
                setIntervalTrack(null);
                setTriadTrack(null);
                setTriadSelection(null);
                setIntervalStudying(false);
                setIntervalPlaying(false);
                setTab(id);
              }}
              style={{
                flex: 1,
                alignItems: "center",
                gap: 5,
                minHeight: 47,
                justifyContent: "center",
              }}
            >
              <Icon
                size={21}
                strokeWidth={tab === id ? 2.2 : 1.7}
                color={tab === id ? colors.blue : "#96A2B4"}
              />
              <Text
                style={{
                  fontSize: 10,
                  color: tab === id ? colors.blue : "#96A2B4",
                  fontWeight: tab === id ? "600" : "400",
                }}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <OutputModeProvider>
          <Shell />
        </OutputModeProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
