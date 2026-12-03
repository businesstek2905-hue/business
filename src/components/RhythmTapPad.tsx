import React, { useRef } from "react";
import { Pressable } from "react-native";
import { LocalizedText as Text } from "../i18n/Language";
import { colors } from "../theme/theme";
export function RhythmTapPad({
  onTap,
  ready,
  answer,
  count,
}: {
  onTap: () => void;
  ready: boolean;
  answer: boolean;
  count: number;
}) {
  const physical = useRef(false);
  return (
    <Pressable
      testID="rhythm-tap"
      accessibilityRole="button"
      accessibilityLabel="Ritme dokun"
      unstable_pressDelay={0}
      onPressIn={() => {
        physical.current = true;
        onTap();
      }}
      onPress={() => {
        if (physical.current) {
          physical.current = false;
          return;
        }
        onTap();
      }}
      style={{
        width: "100%",
        minHeight: 100,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 20,
        backgroundColor: answer ? colors.blue : colors.pale,
        borderWidth: ready ? 3 : 0,
        borderColor: colors.blue,
      }}
    >
      <Text
        style={{
          fontSize: 18,
          fontWeight: "700",
          color: answer ? "white" : colors.blue,
        }}
      >
        {ready ? "İlk vuruşunla başla" : "Ritme dokun"}
      </Text>
      <Text style={{ fontSize: 12, color: answer ? "white" : colors.muted }}>
        {count} vuruş
      </Text>
    </Pressable>
  );
}
