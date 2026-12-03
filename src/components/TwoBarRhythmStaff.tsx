import { threeMeasureImages } from "./threeMeasureImages";
import { fourMeasureImages } from "./fourMeasureImages";
import React, { useState } from "react";
import {
  Image,
  Modal,
  View,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import {
  useLanguage,
  LocalizedText as Text,
  LocalizedPressable as Pressable,
} from "../i18n/Language";
import { Maximize2 } from "lucide-react-native";
import type { BasicRhythm } from "../engine/basicRhythms";
import { levelThreeImages } from "./levelThreeImages";
import { levelTwoImages } from "./levelTwoImages";
import { levelOneImages } from "./levelOneImages";
import { Button } from "./UI";
import { colors } from "../theme/theme";
export function TwoBarRhythmStaff({
  rhythm,
}: {
  rhythm: BasicRhythm;
  active?: number;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const [zoom, setZoom] = useState(1);
  const [panelWidth, setPanelWidth] = useState(292);
  const [open, setOpen] = useState(false),
    { height } = useWindowDimensions();
  const number = Number(
      rhythm.id.replace(/^(?:level[123]|threeMeasure|fourMeasure)-/, ""),
    ),
    picture = (
      rhythm.id.startsWith("threeMeasure-")
        ? threeMeasureImages
        : rhythm.id.startsWith("fourMeasure-")
          ? fourMeasureImages
          : rhythm.id.startsWith("level3-")
            ? levelThreeImages
            : rhythm.measures
              ? levelTwoImages
              : levelOneImages
    )[number - 1]!;
  const staffHeight = height < 700 ? 120 : 142;
  const staffWidth = (picture.width * staffHeight) / picture.height;
  const enlargedHeight = Math.min(
    staffHeight * zoom,
    Math.max(staffHeight, height - 230),
  );
  return (
    <View
      testID="two-bar-staff"
      onLayout={(event) => setPanelWidth(event.nativeEvent.layout.width)}
      style={{ width: "100%" }}
    >
      <View
        style={{
          backgroundColor: "white",
          borderRadius: 14,
          padding: 8,
          paddingTop: height < 700 ? 20 : 30,
          borderWidth: 1,
          borderColor: "#E2E8F2",
        }}
      >
        <ScrollView
          horizontal
          testID="rhythm-staff-scroll"
          showsHorizontalScrollIndicator
          style={{ width: "100%", height: staffHeight }}
        >
          <Image
            accessibilityLabel={t(rhythm.title)}
            source={picture.source}
            resizeMode="contain"
            style={{ width: staffWidth, height: staffHeight, flexShrink: 0 }}
          />
        </ScrollView>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notayı büyüt"
          onPress={() => {
            setZoom(1);
            setOpen(true);
          }}
          style={{ position: "absolute", right: 6, top: 3, padding: 6 }}
        >
          <Maximize2 size={16} color={colors.muted} />
        </Pressable>
        {staffWidth > panelWidth - 18 && (
          <Text
            style={{
              fontSize: 11,
              color: colors.muted,
              marginTop: 8,
              textAlign: "center",
            }}
          >
            Tüm ölçüleri görmek için dizeği yatay kaydır.
          </Text>
        )}
      </View>
      <Modal
        visible={open}
        transparent={false}
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            padding: 16,
            backgroundColor: "white",
            gap: 18,
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.ink }}>
            {rhythm.title}
          </Text>
          <ScrollView
            horizontal
            contentContainerStyle={{ alignItems: "center" }}
            style={{ maxHeight: Math.max(140, height - 230) }}
          >
            <Image
              accessibilityLabel={t(rhythm.title)}
              source={picture.source}
              resizeMode="contain"
              style={{
                width: (picture.width * enlargedHeight) / picture.height,
                height: enlargedHeight,
              }}
            />
          </ScrollView>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Button
                secondary
                label="Küçült"
                disabled={zoom === 1}
                onPress={() => setZoom(1)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                secondary
                label="Büyüt"
                disabled={zoom === 2}
                onPress={() => setZoom(2)}
              />
            </View>
          </View>
          <Button label="Kapat" onPress={() => setOpen(false)} />
        </View>
      </Modal>
    </View>
  );
}
