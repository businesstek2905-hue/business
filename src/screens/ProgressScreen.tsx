import { useLanguage } from "../i18n/Language";
import { LocalizedText as Text } from "../i18n/Language";
import { intervalLabelForId } from "../engine/intervals";
import React from "react";
import { View } from "react-native";
import {
  CheckCircle2,
  Clock3,
  Headphones,
  TrendingUp,
} from "lucide-react-native";
import { Progress } from "../storage/progress";
import { tracks } from "../engine/exercise";
import { noteLabel } from "../analysis/notes";
import { SectionTitle, Stat } from "../components/UI";
import { colors, styles as s } from "../theme/theme";
export function ProgressScreen({ progress }: { progress: Progress }) {
  const { locale } = useLanguage();
  return (
    <View style={{ gap: 25 }}>
      <View style={{ gap: 8 }}>
        <Text style={s.label}>HER NOTADA BİR ADIM İLERİ</Text>
        <Text style={s.title}>Gelişimim</Text>
        <Text style={s.subtitle}>
          Kendi ilerlemeni takip et. Başarı, düzenli tekrarlarla gelir.
        </Text>
      </View>
      <View style={[s.card, { flexDirection: "row" }]}>
        <Stat
          value={String(progress.total)}
          label="Toplam deneme"
          icon={<Headphones size={20} color={colors.blue} />}
        />
        <Stat
          value={String(progress.correct)}
          label="Doğru cevap"
          icon={<CheckCircle2 size={20} color={colors.green} />}
        />
        <Stat
          value={
            progress.total
              ? `%${Math.round((progress.correct / progress.total) * 100)}`
              : "—"
          }
          label="Başarı oranı"
          icon={<TrendingUp size={20} color={colors.blue} />}
        />
      </View>
      <View style={s.card}>
        <SectionTitle
          title="Sınav sonuçların"
          caption="Tamamlanan son 100 sınav bu cihazda saklanır."
        />
        {!progress.exams?.length && (
          <Text style={s.subtitle}>Henüz tamamlanmış sınav yok.</Text>
        )}
        {progress.exams?.map((exam) => (
          <View
            key={exam.id}
            style={{
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderColor: colors.line,
              gap: 5,
            }}
          >
            <Text style={{ color: colors.ink, fontWeight: "700" }}>
              {exam.voices} Ses Sınav · {exam.total} soru · %
              {Math.round((exam.correct / exam.total) * 100)}
            </Text>
            <Text style={s.subtitle}>
              {exam.correct} doğru · {exam.total - exam.correct} yanlış
            </Text>
            <Text style={s.subtitle}>
              {tracks.find((track) => track.id === exam.track)?.short} ·{" "}
              {new Date(exam.date).toLocaleDateString(locale)}{" "}
              {new Date(exam.date).toLocaleTimeString(locale, {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Text>
          </View>
        ))}
      </View>
      <View style={s.card}>
        <SectionTitle
          title="Son denemelerin"
          caption="Son 100 denemen bu cihazda saklanır. Toplam sayacın korunur."
        />
        {!progress.history.length ? (
          <View style={{ alignItems: "center", padding: 40, gap: 15 }}>
            <Clock3 size={32} color="#A7B7D1" />
            <Text
              style={{
                color: colors.ink,
                fontWeight: "600",
                flex: 1,
                marginRight: 8,
              }}
            >
              İlk notanı bekliyoruz.
            </Text>
            <Text style={[s.subtitle, { textAlign: "center" }]}>
              Bir egzersiz tamamladığında{"\n"}sonucunu burada göreceksin.
            </Text>
          </View>
        ) : (
          progress.history.map((a) => (
            <View
              key={a.id}
              style={{
                paddingVertical: 17,
                borderBottomWidth: 1,
                borderColor: colors.line,
                gap: 7,
              }}
            >
              <View style={[s.row, { justifyContent: "space-between" }]}>
                <Text
                  style={{
                    color: colors.ink,
                    fontWeight: "600",
                    flex: 1,
                    marginRight: 8,
                  }}
                >
                  {a.category === "triad" || a.category === "quad"
                    ? `${a.category === "quad" ? 4 : 3} Ses · ${a.triadLabel} · ${a.targetNames?.join("–")}`
                    : a.category === "interval"
                      ? `2 Ses · ${intervalLabelForId(a.intervalId)} · ${a.targetNames?.join("–")}`
                      : `1 Ses · ${noteLabel(a.targetHz)}`}
                </Text>
                <Text
                  style={{
                    color: a.correct ? colors.green : colors.amber,
                    fontSize: 12,
                  }}
                >
                  {a.correct ? "Doğru" : "Tekrar çalış"}
                </Text>
              </View>
              <Text style={{ color: colors.muted, fontSize: 11 }}>
                {tracks.find((t) => t.id === a.track)?.short} ·{" "}
                {new Date(a.date).toLocaleDateString(locale)}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 12 }}>
                {a.category === "interval" ||
                a.category === "triad" ||
                a.category === "quad"
                  ? `Hedef: ${a.targetNames?.join("–")}`
                  : a.heardHz
                    ? `${noteLabel(a.heardHz)} · ${a.heardHz.toFixed(1)} Hz · ${a.cents! > 0 ? "+" : ""}${a.cents!.toFixed(0)} cent`
                    : "Kararlı ses alınamadı"}
              </Text>
              {a.responses?.map((response, index) => (
                <Text key={index} style={{ color: colors.muted, fontSize: 11 }}>
                  {index + 1}. ses:{" "}
                  {response
                    ? `${response.correct ? "Doğru" : "Tekrar çalış"} · ${noteLabel(response.hz)} · ${response.hz.toFixed(1)} Hz`
                    : "Süre doldu"}
                </Text>
              ))}
              {!!a.octaveShift && (
                <Text style={{ color: colors.muted, fontSize: 11 }}>
                  Bir oktav esnekliği · Ham fark {a.rawCents?.toFixed(0)} cent
                </Text>
              )}
            </View>
          ))
        )}
      </View>
    </View>
  );
}
