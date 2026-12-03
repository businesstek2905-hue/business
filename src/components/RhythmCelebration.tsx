import React from "react";
import { RhythmFeedback } from "./RhythmFeedback";
import { View } from "react-native";
import { LocalizedText as Text } from "../i18n/Language";
import { colors } from "../theme/theme";

export function RhythmCelebration({ score }: { score: number }) {
  return (
    <View
      testID="rhythm-celebration"
      style={{ alignItems: "center", gap: 14, paddingHorizontal: 12 }}
    >
      <RhythmFeedback score={score} large />
      <Text
        accessibilityRole="header"
        accessibilityLiveRegion="polite"
        style={{
          fontSize: 30,
          fontWeight: "700",
          color: colors.ink,
          textAlign: "center",
        }}
      >
        Tebrikler!
      </Text>
      <Text
        style={{
          fontSize: 16,
          lineHeight: 24,
          color: colors.muted,
          textAlign: "center",
        }}
      >
        Çalışmanı başarıyla tamamladın. Ritmi hissetmeye devam et!
      </Text>
      <View
        testID="rhythm-result"
        style={{
          borderRadius: 20,
          backgroundColor: "#E6F6EF",
          paddingHorizontal: 20,
          paddingVertical: 8,
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: "700", color: colors.green }}>
          %{score} · Harika!
        </Text>
      </View>
    </View>
  );
}
