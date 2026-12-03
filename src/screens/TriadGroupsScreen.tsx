import {
  LocalizedText as Text,
  LocalizedPressable as Pressable,
} from "../i18n/Language";
import { quadGroups, quadsForTrack } from "../engine/quads";
import React from "react";
import { View } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { Track } from "../engine/exercise";
import {
  triadGroups,
  triadsForTrack,
  triadVariantLabel,
} from "../engine/triads";
import { Button } from "../components/UI";
import { colors, styles as s } from "../theme/theme";
export function TriadGroupsScreen({
  track,
  onBack,
  onStart,
  voices = 3,
}: {
  track: Track;
  voices?: 3 | 4;
  onBack: () => void;
  onStart: (group: number, variant: number, study: boolean, cumulative?: boolean) => void;
}) {
  const groups = voices === 4 ? quadGroups : triadGroups;
  const forTrack = voices === 4 ? quadsForTrack : triadsForTrack;
  return (
    <View style={{ gap: 22 }}>
      <Pressable
        accessibilityRole="button"
        onPress={onBack}
        style={[s.row, { gap: 8, minHeight: 36 }]}
      >
        <ArrowLeft size={16} color={colors.muted} />
        <Text style={{ color: colors.muted }}>Kategorilere dön</Text>
      </Pressable>
      <Text style={s.title}>{voices} Ses (Akor Duyma)</Text>
      <Button
        label={`${voices} Ses Sınav`}
        onPress={() => onStart(0, 0, false)}
      />
      <Text style={s.subtitle}>
        {voices === 4
          ? "7 grup · 23 yapı. Dört sesi birlikte dinle, kalından inceye sırayla söyle."
          : "11 grup · 33 yapı. Üç sesi birlikte dinle, kalın–orta–ince sırayla söyle."}
      </Text>
      {groups.map((group) => (
        <View
          key={group.id}
          testID={`${voices === 4 ? "quad" : "triad"}-group-${group.id}`}
          style={[s.card, { gap: 16 }]}
        >
          <Text style={{ fontSize: 23, fontWeight: "700", color: colors.ink }}>
            {group.id}. Grup
          </Text>
          {group.id === 10 && (
            <Text style={s.subtitle}>
              Bu gruptaki üç yapı, verdiğin sırayla birlikte sunulur.
            </Text>
          )}
          {group.variants.map((variant, i) => {
            const chords = forTrack(track, group.id, i);
            return (
              <View
                key={i}
                testID={`${voices === 4 ? "quad" : "triad"}-variant-${group.id}-${i}`}
                style={{
                  gap: 10,
                  padding: 15,
                  borderRadius: 14,
                  backgroundColor: colors.bg,
                }}
              >
                <Text
                  style={{ fontWeight: "700", fontSize: 17, color: colors.ink }}
                >
                  {triadVariantLabel(group.id, i)} · {variant.join(" + ")}
                </Text>
                <Text style={s.subtitle}>
                  {chords[0]!.names.join("–")} · {chords.length} konum
                  {track === "lise" ? " · Do4–Do5" : " · La3–Mi5"}
                </Text>
                <Button
                  secondary
                  label="Dinleme çalışması"
                  onPress={() => onStart(group.id, i, true)}
                />
                <Button
                  label="Egzersiz"
                  onPress={() => onStart(group.id, i, false)}
                />
                <Button secondary label="Karışık çalışma" onPress={() => onStart(group.id, i, false, true)} />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}
