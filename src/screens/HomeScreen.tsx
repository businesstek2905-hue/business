import {
  LocalizedText as Text,
  LocalizedPressable as Pressable,
} from "../i18n/Language";
import React from "react";
import { View, useWindowDimensions } from "react-native";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Headphones,
  Music2,
  Piano,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react-native";
import { Track, tracks } from "../engine/exercise";
import { Progress } from "../storage/progress";
import { Button, SectionTitle, Stat, Wave } from "../components/UI";
import { colors, styles as s } from "../theme/theme";
export function HomeScreen({
  progress,
  onStart,
}: {
  progress: Progress;
  onStart: (track: Track) => void;
}) {
  const wide = useWindowDimensions().width >= 760;
  return (
    <View style={{ gap: 30 }}>
      <View style={{ gap: 7 }}>
        <View style={[s.row, { gap: 6 }]}>
          <View
            style={{
              width: 6,
              height: 6,
              backgroundColor: colors.blue,
              borderRadius: 4,
            }}
          />
          <Text style={s.label}>HER BÜYÜK YOLCULUK BİR SESLE BAŞLAR</Text>
        </View>
        <Text style={[s.title, { fontSize: wide ? 32 : 28, marginTop: 7 }]}>
          Müzik kulağını keşfet.
        </Text>
        <Text style={s.subtitle}>
          Hayalindeki okula, her gün bir nota daha yaklaş.
        </Text>
      </View>
      <View
        style={[
          s.card,
          {
            backgroundColor: "#EAF1FF",
            borderColor: "#DEE8FC",
            padding: wide ? 32 : 24,
            overflow: "hidden",
            flexDirection: wide ? "row" : "column",
            gap: 24,
          },
        ]}
      >
        <View style={{ flex: 1, alignItems: "flex-start", gap: 15 }}>
          <View
            style={[
              s.row,
              {
                gap: 7,
                backgroundColor: "#FFFFFFB8",
                paddingVertical: 7,
                paddingHorizontal: 11,
                borderRadius: 20,
              },
            ]}
          >
            <Sparkles size={13} color={colors.blue} />
            <Text
              style={{
                color: colors.blue,
                fontSize: 10,
                fontWeight: "700",
                letterSpacing: 1,
              }}
            >
              BUGÜNÜN İLK ADIMI
            </Text>
          </View>
          <Text
            style={{
              color: colors.ink,
              fontSize: wide ? 29 : 26,
              fontWeight: "700",
              letterSpacing: -0.9,
              lineHeight: 36,
            }}
          >
            Bir notayı dinle.{"\n"}Kendi sesinle yakala.
          </Text>
          <Text style={[s.subtitle, { maxWidth: 365, color: "#647A9C" }]}>
            Piyanonun sesine kulak ver, aynı notayı söyle.{"\n"}Sesini anlık
            gör, işitmeni adım adım geliştir.
          </Text>
          <Button
            label="Egzersize başla"
            onPress={() => onStart("lise")}
            icon={<ArrowRight size={17} color="white" />}
          />
          <Text style={{ color: "#6E83A6", fontSize: 11 }}>
            1 Ses · Başlangıç için ideal
          </Text>
        </View>
        <View
          accessibilityElementsHidden
          style={{
            width: wide ? 280 : "100%",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 10,
          }}
        >
          <View
            style={{
              width: 194,
              height: 136,
              borderRadius: 30,
              backgroundColor: "#DCE7FD",
              alignItems: "center",
              justifyContent: "center",
              transform: [{ rotate: "-7deg" }],
            }}
          >
            <View
              style={{
                width: 206,
                height: 125,
                backgroundColor: "#FFFFFF",
                borderRadius: 17,
                padding: 15,
                boxShadow: "0px 12px 28px #4873BA1A",
              }}
            >
              <View
                style={[
                  s.row,
                  { justifyContent: "space-between", marginBottom: 11 },
                ]}
              >
                <Text
                  style={{
                    fontSize: 9,
                    letterSpacing: 2,
                    color: "#8A9BB5",
                    fontWeight: "700",
                  }}
                >
                  DUYDUY PİYANO
                </Text>
                <View
                  style={{
                    width: 5,
                    height: 5,
                    backgroundColor: "#83B69E",
                    borderRadius: 3,
                  }}
                />
              </View>
              <View style={{ flexDirection: "row", height: 70, gap: 3 }}>
                {Array.from({ length: 9 }, (_, i) => (
                  <View
                    key={i}
                    style={{
                      flex: 1,
                      backgroundColor: i === 4 ? "#D9E5FF" : "#F4F6FA",
                      borderRadius: 4,
                      borderWidth: 1,
                      borderColor: "#E1E7F0",
                    }}
                  >
                    {![2, 6, 8].includes(i) && (
                      <View
                        style={{
                          position: "absolute",
                          left: "70%",
                          zIndex: 2,
                          width: 10,
                          height: 40,
                          backgroundColor: "#314565",
                          borderRadius: 3,
                        }}
                      />
                    )}
                  </View>
                ))}
              </View>
            </View>
          </View>
          <View
            style={{
              marginTop: 19,
              backgroundColor: "#FFFFFFB3",
              paddingHorizontal: 16,
              paddingVertical: 9,
              borderRadius: 15,
              transform: [{ rotate: "4deg" }],
            }}
          >
            <Wave style={{ height: 25, transform: [{ scaleY: 0.4 }] }} />
          </View>
        </View>
      </View>
      <View
        style={[
          s.card,
          {
            flexDirection: "row",
            paddingVertical: 21,
            paddingHorizontal: wide ? 30 : 20,
          },
        ]}
      >
        <Stat
          icon={<Headphones size={19} color={colors.blue} />}
          value={String(progress.total)}
          label="Tamamlanan deneme"
        />
        <View
          style={{
            width: 1,
            backgroundColor: colors.line,
            marginHorizontal: 15,
          }}
        />
        <Stat
          icon={<CheckCircle2 size={19} color={colors.green} />}
          value={String(progress.correct)}
          label="Doğru cevap"
        />
        <View
          style={{
            width: 1,
            backgroundColor: colors.line,
            marginHorizontal: 15,
          }}
        />
        <Stat
          icon={<TrendingUp size={19} color="#9B8AC5" />}
          value={
            progress.total
              ? `%${Math.round((progress.correct / progress.total) * 100)}`
              : "—"
          }
          label="Başarı oranı"
        />
      </View>
      <View>
        <SectionTitle
          title="Hedefini seç, yolculuğuna başla"
          caption="Sana uygun hazırlık alanıyla temellerini güçlendir."
        />
        <View style={{ flexDirection: wide ? "row" : "column", gap: 14 }}>
          {tracks.map((track, i) => {
            const Icon = [GraduationCap, BookOpen, Music2][i]!;
            const tint = ["#EDF3FF", "#F0EDFA", "#EAF5F2"][i]!;
            const accent = [colors.blue, "#8870B4", "#4F9785"][i]!;
            return (
              <Pressable
                key={track.id}
                accessibilityRole="button"
                accessibilityLabel={track.title}
                onPress={() => onStart(track.id)}
                style={({ pressed }) => [
                  s.card,
                  { flex: 1, padding: 22, gap: 15, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <View style={[s.row, { justifyContent: "space-between" }]}>
                  <View
                    style={{
                      padding: 12,
                      backgroundColor: tint,
                      borderRadius: 14,
                    }}
                  >
                    <Icon size={23} color={accent} strokeWidth={1.6} />
                  </View>
                  <ArrowUpRight size={18} color="#9BA8BB" />
                </View>
                <Text style={[s.label, { color: accent, fontSize: 9 }]}>
                  {track.tag}
                </Text>
                <Text
                  style={{
                    fontSize: 19,
                    fontWeight: "600",
                    color: colors.ink,
                    lineHeight: 26,
                    minHeight: wide ? 52 : undefined,
                  }}
                >
                  {track.title}
                </Text>
                <Text
                  style={[
                    s.subtitle,
                    { fontSize: 12, minHeight: wide ? 44 : undefined },
                  ]}
                >
                  {track.description}
                </Text>
                <View style={{ height: 1, backgroundColor: colors.line }} />
                <View style={[s.row, { gap: 7 }]}>
                  <Headphones size={14} color={colors.muted} />
                  <Text style={{ fontSize: 11, color: colors.muted }}>
                    1 Ses ile başla
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View
        style={[
          s.row,
          {
            alignItems: "flex-start",
            gap: 13,
            backgroundColor: "#EFF3F9",
            padding: 20,
            borderRadius: 18,
          },
        ]}
      >
        <View
          style={{ padding: 8, backgroundColor: "white", borderRadius: 10 }}
        >
          <Target size={19} color={colors.blue} />
        </View>
        <View style={{ flex: 1, gap: 5 }}>
          <Text style={{ fontSize: 13, fontWeight: "600", color: colors.ink }}>
            Küçük tekrarlar, güçlü bir müzik kulağı.
          </Text>
          <Text style={[s.subtitle, { fontSize: 12 }]}>
            Sessiz bir ortam seç. Kulaklığını tak ve sesini zorlamadan, rahat
            bir tonda söyle.
          </Text>
        </View>
      </View>
    </View>
  );
}
