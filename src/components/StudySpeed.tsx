import { useLanguage } from "../i18n/Language";
import {
  LocalizedText as Text,
  LocalizedPressable as Pressable,
} from "../i18n/Language";
import React, { useState } from "react";
import { View } from "react-native";
import { colors, styles as s } from "../theme/theme";
export function StudySpeed({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const { t } = useLanguage();
  const [width, setWidth] = useState(1);
  const change = (next: number) =>
    onChange(Math.max(1, Math.min(3, Math.round(next * 4) / 4)));
  const update = (x: number) => change(1 + (x / width) * 2);
  return (
    <View style={{ gap: 10 }}>
      <View style={[s.row, { justifyContent: "space-between" }]}>
        <Text style={s.label}>ÇALIŞMA HIZI</Text>
        <Text style={{ color: colors.blue, fontWeight: "700" }}>
          {value.toFixed(2).replace(/0+$/, " ").trim().replace(/\.$/, "")}×
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hızı azalt"
          disabled={value <= 1}
          onPress={() => change(value - 0.25)}
          style={{ padding: 12 }}
        >
          <Text style={{ color: colors.blue, fontSize: 22 }}>−</Text>
        </Pressable>
        <View
          accessibilityRole="adjustable"
          accessibilityLabel={t("Çalışma hızı")}
          accessibilityValue={{
            min: 1,
            max: 3,
            now: value,
            text: t(`${value} kat`),
          }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e) =>
            change(
              value + (e.nativeEvent.actionName === "increment" ? 0.25 : -0.25),
            )
          }
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={(e) => update(e.nativeEvent.locationX)}
          onResponderMove={(e) => update(e.nativeEvent.locationX)}
          style={{ flex: 1, height: 44, justifyContent: "center" }}
        >
          <View
            pointerEvents="none"
            style={{ height: 6, borderRadius: 3, backgroundColor: colors.pale }}
          >
            <View
              style={{
                width: `${((value - 1) / 2) * 100}%`,
                height: 6,
                borderRadius: 3,
                backgroundColor: colors.blue,
              }}
            />
          </View>
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: `${((value - 1) / 2) * 100}%`,
              marginLeft: -10,
              width: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: colors.blue,
            }}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hızı artır"
          disabled={value >= 3}
          onPress={() => change(value + 0.25)}
          style={{ padding: 12 }}
        >
          <Text style={{ color: colors.blue, fontSize: 22 }}>+</Text>
        </Pressable>
      </View>
      <Text style={[s.subtitle, { fontSize: 12 }]}>
        1× normal · 3× hızlı. Nota perdesi değişmez; sesler ve aralarındaki
        beklemeler kısalır.
      </Text>
    </View>
  );
}
