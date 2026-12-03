import {
  LocalizedText as Text,
  LocalizedPressable as Pressable,
} from "../i18n/Language";
import React, { useContext } from "react";
import { CompactAnswer } from "./AnswerPanel";
import { StyleSheet, View, ViewStyle } from "react-native";
import { ArrowUpRight, AudioLines } from "lucide-react-native";
import { colors, styles as s } from "../theme/theme";
export function Button({
  label,
  onPress,
  secondary = false,
  disabled = false,
  icon,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
}) {
  const compact = useContext(CompactAnswer);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        compact && { minHeight: 42, paddingVertical: 9, paddingHorizontal: 12 },
        {
          backgroundColor: secondary ? colors.pale : colors.blue,
          opacity: disabled ? 0.45 : pressed ? 0.8 : 1,
        },
      ]}
    >
      {icon}
      <Text
        style={{
          color: secondary ? colors.blue : "white",
          fontSize: 14,
          fontWeight: "600",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Logo() {
  return (
    <View style={[s.row, { gap: 10 }]}>
      <View style={ui.logo}>
        <AudioLines size={24} color="white" strokeWidth={1.8} />
      </View>
      <Text
        style={{
          fontSize: 25,
          fontWeight: "700",
          color: colors.ink,
          letterSpacing: -1,
        }}
      >
        DuyDuy<Text style={{ color: colors.blue }}>.</Text>
      </Text>
    </View>
  );
}
export function SectionTitle({
  title,
  caption,
}: {
  title: string;
  caption?: string;
}) {
  return (
    <View style={{ gap: 5, marginBottom: 17 }}>
      <Text
        style={{
          fontSize: 19,
          fontWeight: "700",
          color: colors.ink,
          letterSpacing: -0.4,
        }}
      >
        {title}
      </Text>
      {caption && <Text style={s.subtitle}>{caption}</Text>}
    </View>
  );
}
export function Stat({
  value,
  label,
  icon,
}: {
  value: string;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <View style={{ flex: 1, gap: 10 }}>
      {icon}
      <Text style={{ fontSize: 24, fontWeight: "700", color: colors.ink }}>
        {value}
      </Text>
      <Text style={{ fontSize: 12, color: colors.muted }}>{label}</Text>
    </View>
  );
}
export function Wave({
  color = colors.blue,
  style,
}: {
  color?: string;
  style?: ViewStyle;
}) {
  return (
    <View
      accessibilityElementsHidden
      style={[s.row, { gap: 5, height: 60, justifyContent: "center" }, style]}
    >
      {[12, 23, 17, 36, 52, 31, 42, 60, 38, 24, 47, 32, 18, 26, 12].map(
        (h, i) => (
          <View
            key={i}
            style={{
              width: 4,
              height: h,
              borderRadius: 4,
              backgroundColor: color,
              opacity: 0.28 + (i % 4) * 0.17,
            }}
          />
        ),
      )}
    </View>
  );
}
export const ui = StyleSheet.create({
  button: {
    minHeight: 52,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
});
