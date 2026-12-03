import React, { useMemo, useState } from "react";
import { View, Modal, useWindowDimensions } from "react-native";
import { SvgXml } from "react-native-svg";
import { Maximize2 } from "lucide-react-native";
import {
  LocalizedPressable as Pressable,
  LocalizedText as Text,
  useLanguage,
} from "../i18n/Language";
import { Button } from "./UI";
import { colors } from "../theme/theme";
import type { BasicRhythm } from "../engine/basicRhythms";
import { engraveRhythm } from "../engine/engraveRhythm";

export function EngravedRhythmStaff({
  rhythm,
  compact = false,
}: {
  rhythm: BasicRhythm;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const { width, height } = useWindowDimensions();
  const [panelWidth, setPanelWidth] = useState(292);
  const [open, setOpen] = useState(false);
  const score = useMemo(
    () =>
      engraveRhythm(
        rhythm,
        Math.max(1, panelWidth - 18),
        height < 700 ? (compact ? 126 : 160) : 205,
      ),
    [rhythm, panelWidth, height, compact],
  );
  const full = useMemo(
    () =>
      open
        ? engraveRhythm(
            rhythm,
            Math.max(1, width - 24),
            Math.max(128, height - 140),
          )
        : null,
    [rhythm, width, height, open],
  );
  return (
    <View
      testID="engraved-rhythm-staff"
      style={{ width: "100%" }}
      onLayout={(e) => setPanelWidth(e.nativeEvent.layout.width)}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Notayı büyüt"
        onPress={() => setOpen(true)}
        style={{
          borderRadius: 14,
          borderWidth: 1,
          borderColor: "#E2E8F2",
          backgroundColor: "white",
          padding: 8,
          paddingTop: 23,
          alignItems: "center",
        }}
      >
        <View
          testID="rhythm-staff-notation"
          accessibilityRole="image"
          accessibilityLabel={t(rhythm.title)}
        >
          <SvgXml
            xml={score.xml}
            width={score.displayWidth}
            height={score.displayHeight}
          />
        </View>
        <View style={{ position: "absolute", right: 8, top: 5 }}>
          <Maximize2 size={15} color={colors.muted} />
        </View>
      </Pressable>
      <Modal
        visible={open}
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            padding: 12,
            gap: 18,
            backgroundColor: "white",
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.ink }}>
            {rhythm.title}
          </Text>
          {full && (
            <SvgXml
              xml={full.xml}
              width={full.displayWidth}
              height={full.displayHeight}
            />
          )}
          <View style={{ width: "100%", maxWidth: 520 }}>
            <Button label="Kapat" onPress={() => setOpen(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}
