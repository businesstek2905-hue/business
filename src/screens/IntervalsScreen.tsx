import {
  LocalizedText as Text,
  LocalizedPressable as Pressable,
} from "../i18n/Language";
import React from "react";
import { View } from "react-native";
import { ArrowLeft, AudioLines } from "lucide-react-native";
import { Track } from "../engine/exercise";
import {
  intervalPairsForTrack,
  IntervalKind,
  intervalTitles,
  intervalShortLabels,
} from "../engine/intervals";
import { Button } from "../components/UI";
import { colors, styles as s } from "../theme/theme";
export function IntervalsScreen({
  track,
  onBack,
  onStart,
  onStudy,
}: {
  track: Track;
  onBack: () => void;
  onStart: (kind: IntervalKind | "mixed", cumulative?: boolean) => void;
  onStudy: (kind: IntervalKind) => void;
}) {
  return (
    <View style={{ gap: 24 }}>
      <Pressable
        accessibilityRole="button"
        onPress={onBack}
        style={[s.row, { gap: 8, minHeight: 36 }]}
      >
        <ArrowLeft size={16} color={colors.muted} />
        <Text style={{ color: colors.muted, fontSize: 12 }}>
          Kategorilere dön
        </Text>
      </Pressable>
      <Button label="2 Ses Sınav" onPress={() => onStart("mixed")} />
      <View style={{ gap: 8 }}>
        <Text style={s.title}>2 Ses (Aralık Duyma)</Text>
        <Text style={s.subtitle}>
          Birlikte duyduğun iki sesi, önce kalın sonra ince olacak şekilde
          söyle.
        </Text>
      </View>
      {(
        [
          "k2",
          "B2",
          "k3",
          "B3",
          "T4",
          "triton",
          "T5",
          "k6",
          "B6",
          "k7",
          "B7",
          "octave",
        ] as const
      ).map((kind) => (
        <View key={kind} style={[s.card, { gap: 18 }]}>
          <AudioLines size={28} color={colors.blue} />
          <Text style={{ fontSize: 23, fontWeight: "700", color: colors.ink }}>
            {intervalTitles[kind]}
          </Text>
          <Text style={s.subtitle}>
            Aralarında{" "}
            {kind === "k2"
              ? "yarım"
              : kind === "B2"
                ? "bir tam"
                : kind === "k3"
                  ? "bir buçuk"
                  : kind === "B3"
                    ? "iki tam"
                    : kind === "T4"
                      ? "iki buçuk"
                      : kind === "triton"
                        ? "üç tam"
                        : kind === "T5"
                          ? "üç buçuk"
                          : kind === "k6"
                            ? "dört tam"
                            : kind === "B6"
                              ? "dört buçuk"
                              : kind === "k7"
                                ? "beş tam"
                                : kind === "B7"
                                  ? "beş buçuk"
                                  : "altı tam"}{" "}
            ses bulunan iki nota. Kayıt birlikte çalar; yanıtını tek tek sesinle
            verirsin.
          </Text>
          <Text style={{ color: colors.blue, fontSize: 12 }}>
            {intervalPairsForTrack(track, kind).length} iki sesli kayıt
            {track === "lise" ? " · Do4–Do5" : ""}
          </Text>
          <Button
            secondary
            label="Dinleme çalışması"
            onPress={() => onStudy(kind)}
          />
          <Button label="Egzersiz" onPress={() => onStart(kind)} />
          <Button secondary label="Karışık çalışma" onPress={() => onStart(kind, true)} />
        </View>
      ))}
    </View>
  );
}
