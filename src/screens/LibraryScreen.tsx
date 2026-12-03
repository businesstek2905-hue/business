import { LocalizedText as Text } from "../i18n/Language";
import React from "react";
import { View } from "react-native";
import { Track, tracks } from "../engine/exercise";
import { Button } from "../components/UI";
import { colors, styles as s } from "../theme/theme";
export function LibraryScreen({
  onStart,
}: {
  onStart: (track: Track) => void;
}) {
  return (
    <View style={{ gap: 22 }}>
      <View style={{ gap: 8 }}>
        <Text style={s.label}>DİNLE · TEKRAR ET · GELİŞ</Text>
        <Text style={s.title}>Eğitimler</Text>
        <Text style={s.subtitle}>
          Hazırlık alanını seç, ardından çalışmak istediğin kategoriye geç.
        </Text>
      </View>
      {tracks.map((t) => (
        <View key={t.id} style={[s.card, { gap: 16 }]}>
          <Text style={{ fontSize: 18, fontWeight: "600", color: colors.ink }}>
            {t.title}
          </Text>
          <Text style={s.subtitle}>{t.description}</Text>
          <Button
            secondary
            label="Kategorileri incele"
            onPress={() => onStart(t.id)}
          />
        </View>
      ))}
    </View>
  );
}
