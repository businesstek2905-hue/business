import React, { useState } from "react";
import { Modal, View, ScrollView } from "react-native";
import { Headphones, Volume2, Check } from "lucide-react-native";
import {
  LocalizedText as Text,
  LocalizedPressable as Pressable,
} from "../i18n/Language";
import { useOutputMode } from "../audio/OutputMode";
import { OutputMode } from "../audio/outputRoutePolicy";
import { colors, styles as s } from "../theme/theme";
import { Button } from "./UI";
export function OutputSelector() {
  const [open, setOpen] = useState(false);
  const output = useOutputMode();
  const Icon = output.headphones ? Headphones : Volume2;
  const choices: { mode: OutputMode; label: string }[] = [
    { mode: "auto", label: "Otomatik algıla" },
    { mode: "headphones", label: "Kulaklık modu" },
    { mode: "speaker", label: "Hoparlör modu" },
  ];
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ses çıkışı"
        onPress={() => {
          void output.refresh();
          setOpen(true);
        }}
        style={{
          width: 40,
          height: 44,
          borderRadius: 13,
          backgroundColor: colors.pale,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon
          size={19}
          color={output.headphones ? colors.green : colors.blue}
        />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#10203D66",
            justifyContent: "center",
            padding: 22,
          }}
        >
          <ScrollView
            contentContainerStyle={{ padding: 20, gap: 12 }}
            style={{
              maxHeight: "100%",
              width: "100%",
              maxWidth: 420,
              alignSelf: "center",
              backgroundColor: "white",
              borderRadius: 24,
            }}
          >
            <Text
              accessibilityRole="header"
              style={{ fontSize: 22, color: colors.ink, fontWeight: "700" }}
            >
              Ses çıkışı
            </Text>
            <Text style={[s.subtitle, { fontSize: 12 }]}>
              Hoparlörle çalışırken cihazın çaldığı sesin senin cevabınla
              karışmaması için tuner, soru başladıktan 5 saniye sonra cevap
              almaya başlar. Kulaklıkla ses doğrudan kulağına ulaştığı için bu
              bekleme kalkar; hazır olduğunda hemen söyleyebilirsin. Kulaklığın
              otomatik algılanmazsa “Kulaklık modu”nu seç.
            </Text>
            {choices.map((choice) => (
              <Pressable
                key={choice.mode}
                accessibilityRole="radio"
                accessibilityLabel={choice.label}
                accessibilityState={{ checked: output.mode === choice.mode }}
                onPress={() => output.setMode(choice.mode)}
                style={{
                  minHeight: 48,
                  borderRadius: 12,
                  padding: 12,
                  backgroundColor:
                    output.mode === choice.mode ? colors.pale : colors.bg,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontWeight: "600", color: colors.ink }}>
                  {choice.label}
                </Text>
                {output.mode === choice.mode && (
                  <Check size={18} color={colors.blue} />
                )}
              </Pressable>
            ))}
            <Text style={{ fontSize: 12, color: colors.muted }}>
              {output.mode === "auto"
                ? output.route === "headphones"
                  ? "Kulaklık algılandı · bekleme yok"
                  : output.route === "speaker"
                    ? "Hoparlör algılandı · 5 saniye"
                    : "Çıkış algılanamadı · 5 saniye"
                : output.headphones
                  ? "Kulaklık modu · bekleme yok"
                  : "Hoparlör modu · 5 saniye"}
            </Text>
            <Button secondary label="Kapat" onPress={() => setOpen(false)} />
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}
