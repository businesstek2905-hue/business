import { readMelodyCourse, MelodyCourseSection, melodyLevels, courseMeters } from "../engine/melodyCurriculum";
import { hardMajorMelodies } from "../engine/hardMajorMelodies";
import { kurdiEasyMelodies, kurdiMediumMelodies } from "../engine/kurdiMelodies";
import { hicazMelodies, hicazMediumMelodies } from "../engine/hicazMelodies";
import { PaginationBar } from "../components/PaginationBar";
import preparationMelodies from "../engine/preparationMelodies.json";
import { EasyMelodyStaff } from "../components/EasyMelodyStaff";
import { easyMelodies, laMinor24Melodies, laMinor34Melodies, mediumMelodies } from "../engine/easyMelodies";
import {
  rhythmCollections,
  type RhythmCollectionKey,
} from "../engine/rhythmCollections";
import {
  LocalizedText as Text,
  LocalizedPressable as Pressable,
} from "../i18n/Language";
import { ScaleKind, scaleTitles } from "../engine/scales";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import { ArrowLeft, AudioLines, LockKeyhole } from "lucide-react-native";
import { Track, tracks } from "../engine/exercise";
import { topics } from "../engine/topics";
import { Button } from "../components/UI";
import { colors, styles as s } from "../theme/theme";
export function CategoriesScreen({
  track,
  section,
  onSection,
  onBack,
  onStartSingle,
  onStartInterval,
  onStartTriad,
  onStartQuad,
  onStartScale,
  onStartMelody,
  melodyPage,
  onMelodyPage,
  onStartRhythm,
}: {
  track: Track;
  section:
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
    | null;
  onSection: (
    section:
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
      | null,
  ) => void;
  onBack: () => void;
  onStartSingle: () => void;
  onStartInterval: () => void;
  onStartTriad: () => void;
  onStartQuad: () => void;
  melodyPage: number;
  onMelodyPage: (page: number) => void;
  onStartMelody: (index: number) => void;
  onStartScale: (kind: ScaleKind) => void;
  onStartRhythm: (level: RhythmCollectionKey) => void;
}) {
  const course = readMelodyCourse(section);
  const minorLibrary = section === "laMinor24" || section === "laMinor34";
  const meter = course?.numerator ?? ((section === "hicazEasy" || section === "hicazMedium" || section === "kurdiEasy" || section === "kurdiMedium") ? 2 : section === "hardMelody" ? 2 : section === "laMinor24" ? 2 : section === "laMinor34" ? 3 : 4);
  const majorLibrary = section === "easyMelody" || section === "mediumMelody" || section === "hardMelody";
  const melodyLibrary = section === "kurdiMedium" || section === "kurdiMelody" || section === "kurdiEasy" || section === "hicazMelody" || section === "hicazEasy" || section === "hicazMedium" || section === "majorMelody" || section === "makamMelody" || section === "easyMelody" || section === "hardMelody" || section === "mediumMelody" || section === "preparationMelody" || section === "laMinor";
  const melodies = course?.melodies ?? (section === "kurdiMedium" ? kurdiMediumMelodies : section === "kurdiEasy" ? kurdiEasyMelodies : section === "hicazMedium" ? hicazMediumMelodies : section === "hicazEasy" ? hicazMelodies : section === "laMinor24" ? laMinor24Melodies : section === "laMinor34" ? laMinor34Melodies : section === "hardMelody" ? hardMajorMelodies : section === "mediumMelody" ? mediumMelodies : easyMelodies);
  const wide = useWindowDimensions().width >= 760;
  return (
    <View style={{ gap: 24 }}>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          course ? onSection(course.code ? course.parent : course.mode === "major" ? "majorMelody" : course.mode === "minor" ? "laMinor" : course.mode === "hicaz" ? "hicazMelody" : "kurdiMelody") :
          (section === "kurdiEasy" || section === "kurdiMedium") ? onSection("kurdiMelody") : section === "kurdiMelody" ? onSection("makamMelody") : (section === "rhythm58" || section === "rhythm78" || section === "rhythm98") ? onSection("rhythmAksak") : (section === "hicazEasy" || section === "hicazMedium") ? onSection("hicazMelody") : section === "hicazMelody" ? onSection("makamMelody") : majorLibrary ? onSection("majorMelody") : minorLibrary ? onSection("laMinor") : melodyLibrary ? onSection("melody") :
          section === "rhythm24" ||
          section === "rhythm34" ||
          section === "rhythm44" ||
          (section === "rhythm68" || section === "rhythmAksak")
            ? onSection("rhythm")
            : section
              ? onSection(null)
              : onBack()
        }
        style={[s.row, { gap: 8, alignSelf: "flex-start", minHeight: 36 }]}
      >
        <ArrowLeft size={16} color={colors.muted} />
        <Text style={{ color: colors.muted, fontSize: 12 }}>
          {course ? course.code ? "Ölçü türlerine dön" : course.mode === "major" ? "Majör ezgi çalışmalarına dön" : course.mode === "minor" ? "Minör ezgi çalışmalarına dön" : course.mode === "hicaz" ? "Hicaz çalışmalarına dön" : "Kürdi çalışmalarına dön" : (section === "kurdiEasy" || section === "kurdiMedium") ? "Kürdi çalışmalarına dön" : section === "kurdiMelody" ? "Makamsal ezgi çalışmalarına dön" : (section === "rhythm58" || section === "rhythm78" || section === "rhythm98") ? "Aksak ritim çalışmalarına dön" : (section === "hicazEasy" || section === "hicazMedium") ? "Hicaz çalışmalarına dön" : section === "hicazMelody" ? "Makamsal ezgi çalışmalarına dön" : majorLibrary ? "Majör ezgi çalışmalarına dön" : minorLibrary ? "La Minör çalışmalarına dön" : melodyLibrary ? "Ezgi çalışmalarına dön" :
          section === "rhythm24" ||
          section === "rhythm34" ||
          section === "rhythm44" ||
          (section === "rhythm68" || section === "rhythmAksak")
            ? "Ritim çalışmalarına dön"
            : section
              ? "Çalışma türlerine dön"
              : "Hazırlık alanlarına dön"}
        </Text>
      </Pressable>
      <View style={{ gap: 8 }}>
        <Text style={[s.label, { color: colors.blue }]}>
          {tracks.find((t) => t.id === track)?.short.toLocaleUpperCase("tr-TR")}
        </Text>
        <Text style={s.title}>
          {course ? `${course.title}${course.code ? ` · ${course.numerator}/${course.denominator}` : ""}` : section === "kurdiMedium" ? "Kürdi Ezgi Çalışmaları (Orta Seviye)" : section === "kurdiMelody" ? "Kürdi Ezgi Çalışmaları" : section === "kurdiEasy" ? "Kürdi Ezgi Çalışmaları (Kolay Seviye)" : section === "hicazMedium" ? "Hicaz Ezgi Çalışmaları (Orta Seviye)" : section === "majorMelody" ? "Majör Ezgi Tekrarı Çalışmaları" : section === "makamMelody" ? "Makamsal Ezgi Çalışmaları" : section === "hicazMelody" ? "Hicaz Ezgi Çalışmaları" : section === "hicazEasy" ? "Hicaz Ezgi Çalışmaları (Kolay)" : minorLibrary ? `La Minör · ${meter}/4` : section === "laMinor" ? "Minör Ezgi Tekrarı Çalışmaları" : section === "melody" ? "Ezgi Çalışmaları" : section === "preparationMelody" ? "Ezgi Tekrarı İçin Hazırlık Egzersizleri" : section === "hardMelody" ? "Zor Seviye Ezgi Tekrarı" : section === "mediumMelody" ? "Orta Seviye Ezgi Tekrarı" : section === "easyMelody" ? "Kolay Ezgi Tekrarı" : section === "sound"
            ? "Ses Çalışmaları"
            : section === "rhythm34"
              ? "3/4'lük Ritim Çalışmaları"
              : section === "rhythm98"
              ? "9/8’lik Ritim Çalışmaları"
              : section === "rhythm78"
              ? "7/8’lik Ritim Çalışmaları"
              : section === "rhythm58"
              ? "5/8’lik Ritim Çalışmaları"
              : section === "rhythmAksak"
              ? "Aksak Ritim Çalışmaları"
              : section === "rhythm68"
                ? "6/8'lik Ritim Çalışmaları"
                : section === "rhythm44"
                  ? "4/4'lük Ritim Çalışmaları"
                  : section === "rhythm24"
                    ? "2/4'lük Ritim Çalışmaları"
                    : section === "rhythm"
                      ? "Ritim Çalışmaları"
                      : section === "scale"
                        ? "Dizi Çalışmaları"
                        : "Çalışma kategorileri"}
        </Text>
        {section !== "rhythm" &&
          section !== "rhythm24" &&
          section !== "rhythm34" &&
          section !== "rhythm44" &&
          section !== "rhythm68" &&
          section !== "rhythmAksak" &&
          section !== "rhythm58" &&
          section !== "rhythm78" &&
          section !== "rhythm98" &&
          section !== "scale" && section !== "melody" && !minorLibrary && !melodyLibrary && !course && (
            <Text style={s.subtitle}>
              Çalışmak istediğin konuyu seç. Tek sesle başla, adım adım ilerle.
            </Text>
          )}
      </View>
      {!section && (
        <View style={{ gap: 14 }}>
          <Button label="Ses Çalışmaları" onPress={() => onSection("sound")} />
          <Button
            label="Ritim Çalışmaları"
            onPress={() => onSection("rhythm")}
          />
          <Button label="Ezgi Çalışmaları" onPress={() => onSection("melody")} />
          <Button label="Dizi Çalışmaları" onPress={() => onSection("scale")} />
        </View>
      )}
      {section === "melody" && (
        <View style={{ gap: 12 }}>
          <Button label="Ezgi Tekrarı İçin Hazırlık Egzersizleri" onPress={() => onSection("preparationMelody")} />
          <Button label="Majör Ezgi Tekrarı Çalışmaları" onPress={() => onSection("majorMelody")} />
          <Button label="Minör Ezgi Tekrarı Çalışmaları" onPress={() => onSection("laMinor")} />
          <Button label="Makamsal Ezgi Çalışmaları" onPress={() => onSection("makamMelody")} />
        </View>
      )}
      {section === "preparationMelody" && (
        <View style={[s.card, { gap: 10 }]}>
          <Text style={[s.subtitle, { fontSize: 13 }]}>
            {'Sesler çalarken notaları biliyorsan isimleriyle, bilmiyorsan "na" hecesiyle tekrar et.'}
          </Text>
          {preparationMelodies.map((_, index) => (
            <Button
              key={index}
              secondary
              label={`${index + 1}. Hazırlık Egzersizi`}
              onPress={() => onStartMelody(index)}
            />
          ))}
        </View>
      )}
      {section === "majorMelody" && (
        <View style={{ gap: 12 }}>
          <Button label="Kolay Ezgi Tekrarı" onPress={() => onSection("course-major-easy")} />
          <Button label="Orta Seviye Ezgi Tekrarı" onPress={() => onSection("course-major-medium")} />
          <Button label="Zor Seviye Ezgi Tekrarı" onPress={() => onSection("course-major-hard")} />
        </View>
      )}
      {course && <Text style={s.subtitle}>{course.code ? "Ezgiyi dinle; nota adlarıyla ya da “na” hecesiyle sesinle tekrar et." : "Ölçü türünü seç. Çalışmalar motif tekrarı, cevap ve karar cümleleriyle ilerler."}</Text>}
      {course && !course.code && (
        <View style={{ gap: 12 }}>
          {courseMeters(course.mode).map(code => <Button key={code} label={`${code[0]}/${code[1]}’${code[1] === "8" ? "lik" : "lük"} Ezgiler · ${readMelodyCourse(`${course.parent}-${code}`)?.melodies?.length ?? 40} Çalışma`} onPress={() => onSection(`${course.parent}-${code}` as MelodyCourseSection)} />)}
          {course.mode === "major" && <Button secondary label="Önceki çalışmalar" onPress={() => onSection(course.level === "easy" ? "easyMelody" : course.level === "medium" ? "mediumMelody" : "hardMelody")} />}
        </View>
      )}
      {section === "makamMelody" && (
        <View style={{ gap: 12 }}>
          <Button secondary label="Hicaz Ezgi Çalışmaları" onPress={() => onSection("hicazMelody")} />
          <Button secondary label="Kürdi Ezgi Çalışmaları" onPress={() => onSection("kurdiMelody")} />
        </View>
      )}
      {section === "kurdiMelody" && (
        <View style={{ gap: 12 }}>
          {(["easy", "medium", "hard"] as const).map(level => <Button key={level} label={melodyLevels[level]} onPress={() => onSection(`course-kurdi-${level}`)} />)}
        </View>
      )}
      {section === "hicazMelody" && (
        <View style={{ gap: 12 }}>
          {(["easy", "medium", "hard"] as const).map(level => <Button key={level} label={melodyLevels[level]} onPress={() => onSection(`course-hicaz-${level}`)} />)}
        </View>
      )}
      {section === "laMinor" && (
        <View style={[s.card, { gap: 10 }]}>
          {(["easy", "medium", "hard"] as const).map(level => <Button key={level} label={melodyLevels[level]} onPress={() => onSection(`course-minor-${level}`)} />)}
          <Text style={s.label}>PDF’den eklenen La Minör çalışmaları</Text>
          <Button secondary label="2/4 La Minör" onPress={() => onSection("laMinor24")} />
          <Button secondary label="3/4 La Minör" onPress={() => onSection("laMinor34")} />
        </View>
      )}
      {(course?.code || section === "kurdiMedium" || section === "kurdiEasy" || section === "hicazMedium" || section === "hicazEasy" || section === "easyMelody" || section === "hardMelody" || section === "mediumMelody" || minorLibrary) && (
        <View style={{ gap: 14, paddingBottom: 100 }}>
          <Text style={s.subtitle}>{melodies.length} çalışma · {(course?.mode === "hicaz" || course?.mode === "kurdi") && course.code === "24" && course.level !== "hard" ? "2 ve 4 ölçülük ezgiler." : `Her ezgide ${course?.bars ?? (minorLibrary || section === "hardMelody" ? 4 : 2)} ölçü.`}</Text>
          <Text style={[s.label, { textAlign: "center" }]}>
            {melodyPage * 10 + 1}–{Math.min(melodies.length, (melodyPage + 1) * 10)} / {melodies.length}
          </Text>
          <PaginationBar page={melodyPage} total={melodies.length} onPage={onMelodyPage} />
          {melodies.slice(melodyPage * 10, (melodyPage + 1) * 10).map((notes, offset) => {
            const index = melodyPage * 10 + offset;
            return (
              <View key={index} style={[s.card, { gap: 10 }]}>
                <Text style={s.label}>{`Ezgi ${index + 1} · ${meter}/${course?.denominator ?? 4}`}</Text>
                <EasyMelodyStaff notes={notes} meter={meter} denominator={course?.denominator ?? 4} measuresPerRow={course?.bars === 4 && !wide ? 2 : undefined} />
                <Button label="Bu ezgiyi çalış" onPress={() => onStartMelody(index)} />
              </View>
            );
          })}
        </View>
      )}
      {section === "scale" && (
        <View style={[s.card, { gap: 10 }]}>
          <Text style={{ fontSize: 20, fontWeight: "700", color: colors.ink }}>
            Dizi Çalışmaları
          </Text>
          <Text style={[s.subtitle, { fontSize: 13 }]}>
            Çalan her sesi nota adıyla ya da “na” hecesiyle sesinle tekrar et.
          </Text>
          {(Object.keys(scaleTitles) as ScaleKind[])
            .filter(
              (kind) =>
                kind !== "kurdi" && kind !== "hicaz" &&
                (track !== "lise" || kind === "major" || kind === "chromatic"),
            )
            .map((kind) => (
              <Button
                key={kind}
                secondary
                label={scaleTitles[kind]}
                onPress={() => onStartScale(kind)}
              />
            ))}
        </View>
      )}
      {section === "scale" &&
        (track === "ogretmenlik" || track === "konservatuvar") && (
          <View style={[s.card, { gap: 10 }]}>
            <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: "700", color: colors.ink }}>
              Makamsal Dizi Çalışmaları
            </Text>
            <Button secondary label={scaleTitles.kurdi} onPress={() => onStartScale("kurdi")} />
            <Button secondary label={scaleTitles.hicaz} onPress={() => onStartScale("hicaz")} />
          </View>
        )}
      {section === "rhythm" && (
        <View style={[s.card, { gap: 12 }]}>
          <Button
            label="Temel Tartımlar"
            onPress={() => onStartRhythm("basic")}
          />
          <Button
            label="2/4'lük Ritim Çalışmaları"
            onPress={() => onSection("rhythm24")}
          />
          <Button
            label="3/4'lük Ritim Çalışmaları"
            onPress={() => onSection("rhythm34")}
          />
          <Button
            label="4/4'lük Ritim Çalışmaları"
            onPress={() => onSection("rhythm44")}
          />
          <Button
            label="6/8'lik Ritim Çalışmaları"
            onPress={() => onSection("rhythm68")}
          />
          <Button label="Aksak Ritim Çalışmaları" onPress={() => onSection("rhythmAksak")} />
        </View>
      )}
      {section === "rhythmAksak" && (
        <View style={[s.card, { gap: 12 }]}>
          <Button label="5/8’lik Ritim Çalışmaları" onPress={() => onSection("rhythm58")} />
          <Button label="7/8’lik Ritim Çalışmaları" onPress={() => onSection("rhythm78")} />
          <Button label="9/8’lik Ritim Çalışmaları" onPress={() => onSection("rhythm98")} />
        </View>
      )}
      {section === "rhythm58" && (
        <View style={[s.card, { gap: 12 }]}>
          {(["aksakEasy", "aksakMedium", "aksakHard"] as const).map((key) => (
            <Button key={key} label={rhythmCollections[key].title} onPress={() => onStartRhythm(key)} />
          ))}
        </View>
      )}
      {section === "rhythm78" && (
        <View style={[s.card, { gap: 12 }]}>
          {(["aksakSevenEightEasy", "aksakSevenEightMedium"] as const).map((key) => (
            <Button key={key} label={rhythmCollections[key].title} onPress={() => onStartRhythm(key)} />
          ))}
        </View>
      )}
      {section === "rhythm98" && (
        <View style={[s.card, { gap: 12 }]}>
          {(["aksakNineEightEasy", "aksakNineEightMedium"] as const).map((key) => (
            <Button key={key} label={rhythmCollections[key].title} onPress={() => onStartRhythm(key)} />
          ))}
        </View>
      )}
      {section === "rhythm24" && (
        <View style={[s.card, { gap: 12 }]}>
          <Button
            label="1. Seviye · 2/4’lük Tartımlar"
            onPress={() => onStartRhythm("level1")}
          />
          <Button
            label="2. Seviye · 2/4’lük Tartımlar"
            onPress={() => onStartRhythm("level2")}
          />
          <Button
            label="3. Seviye · 2/4’lük Tartımlar"
            onPress={() => onStartRhythm("level3")}
          />
          <Button
            label="2/4’lük · 3 Ölçülü Tartımlar"
            onPress={() => onStartRhythm("threeMeasure")}
          />
          <Button
            label="2/4’lük · 4 Ölçülü Tartımlar"
            onPress={() => onStartRhythm("fourMeasure")}
          />
        </View>
      )}
      {section === "rhythm34" && (
        <View style={[s.card, { gap: 12 }]}>
          {(
            [
              "meter3Level1",
              "meter3Level2",
              "meter3Level3",
              "meter3Three",
              "meter3Four",
            ] as const
          ).map((key) => (
            <Button
              key={key}
              label={rhythmCollections[key].title}
              onPress={() => onStartRhythm(key)}
            />
          ))}
        </View>
      )}
      {section === "rhythm44" && (
        <View style={[s.card, { gap: 12 }]}>
          {(
            [
              "meter4Level1",
              "meter4Level2",
              "meter4Level3",
              "meter4Three",
              "meter4Four",
            ] as const
          ).map((key) => (
            <Button
              key={key}
              label={rhythmCollections[key].title}
              onPress={() => onStartRhythm(key)}
            />
          ))}
        </View>
      )}
      {section === "rhythm68" && (
        <View style={[s.card, { gap: 12 }]}>
          {(
            [
              "sixEightLevel1",
              "sixEightLevel2",
              "sixEightLevel3",
              "sixEightThree",
              "sixEightFour",
            ] as const
          ).map((key) => (
            <Button
              key={key}
              label={rhythmCollections[key].title}
              onPress={() => onStartRhythm(key)}
            />
          ))}
        </View>
      )}
      {section === "sound" && (
        <View
          style={{
            flexDirection: wide ? "row" : "column",
            flexWrap: "wrap",
            gap: 18,
          }}
        >
          {topics.map((topic) => {
            const Icon = AudioLines;
            return (
              <View
                key={topic.id}
                style={[s.card, { width: wide ? "48%" : "100%", gap: 16 }]}
              >
                <View
                  style={[s.row, { justifyContent: "space-between", gap: 8 }]}
                >
                  <View
                    style={{
                      padding: 12,
                      borderRadius: 14,
                      backgroundColor: topic.available
                        ? colors.pale
                        : "#F1F3F7",
                    }}
                  >
                    <Icon
                      size={23}
                      color={topic.available ? colors.blue : colors.muted}
                    />
                  </View>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "600",
                      color: topic.available ? colors.green : colors.muted,
                    }}
                  >
                    {topic.available ? "Çalışmaya hazır" : "Hazırlanıyor"}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 20,
                    fontWeight: "700",
                    color: colors.ink,
                    lineHeight: 28,
                  }}
                >
                  {topic.title}
                </Text>
                <Text style={[s.subtitle, { fontSize: 13 }]}>
                  {topic.description}
                </Text>
                {topic.available ? (
                  <>
                    <Text style={{ fontSize: 12, color: colors.blue }}>
                      {topic.id === 4
                        ? "7 grup · 23 akor yapısı"
                        : topic.id === 3
                          ? "11 grup · 33 akor yapısı"
                          : topic.id === 2
                            ? "k2’li, B2’li, k3’lü, B3’lü, T4’lü, Triton, T5’li, k6’lı, B6’lı, k7’li, B7’li ve 8’li"
                            : track === "lise"
                              ? "13 piyano kaydı · Do4–Do5"
                              : "20 piyano kaydı · La3–Mi5"}
                    </Text>
                    <View style={{ marginTop: "auto" }}>
                      <Button
                        label={
                          topic.id === 1
                            ? "1 Ses çalışmasına başla"
                            : topic.id === 2
                              ? "2 Ses çalışmasına başla"
                              : topic.id === 4
                                ? "4 Ses çalışmasına başla"
                                : "3 Ses çalışmasına başla"
                        }
                        onPress={
                          topic.id === 1
                            ? onStartSingle
                            : topic.id === 2
                              ? onStartInterval
                              : topic.id === 4
                                ? onStartQuad
                                : onStartTriad
                        }
                      />
                      {topic.id === 1 && (
                        <View style={{ marginTop: 8 }}>
                          <Button secondary label="Karışık çalışma" onPress={onStartSingle} />
                        </View>
                      )}
                    </View>
                  </>
                ) : (
                  <>
                    <View style={[s.row, { gap: 7, alignItems: "flex-start" }]}>
                      <LockKeyhole size={14} color={colors.muted} />
                      <Text style={[s.subtitle, { fontSize: 12, flex: 1 }]}>
                        Bu kategorinin egzersizleri ve sesleri henüz eklenmedi.
                      </Text>
                    </View>
                    <Button
                      secondary
                      disabled
                      label="Hazırlanıyor"
                      onPress={() => {}}
                    />
                  </>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}
