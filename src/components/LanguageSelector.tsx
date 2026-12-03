import React, { useState } from "react";
import { Modal, View, ScrollView } from "react-native";
import { Languages, Check } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  LocalizedText as Text,
  LocalizedPressable as Pressable,
  useLanguage,
} from "../i18n/Language";
import { languages, languageNames } from "../i18n/translate";
import { colors } from "../theme/theme";
import { Button } from "./UI";
export function LanguageSelector() {
  const { language, setLanguage, error } = useLanguage();
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dil seç"
        onPress={() => setOpen(true)}
        style={{
          minHeight: 44,
          paddingHorizontal: 10,
          borderRadius: 13,
          backgroundColor: colors.pale,
          flexDirection: "row",
          gap: 6,
          alignItems: "center",
        }}
      >
        <Languages size={18} color={colors.blue} />
        <Text style={{ color: colors.blue, fontWeight: "700", fontSize: 12 }}>
          {language.toUpperCase()}
        </Text>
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
            paddingTop: Math.max(22, insets.top),
            paddingBottom: Math.max(22, insets.bottom),
          }}
        >
          <ScrollView
            style={{
              maxHeight: "90%",
              width: "100%",
              maxWidth: 400,
              alignSelf: "center",
              backgroundColor: "white",
              borderRadius: 24,
            }}
            contentContainerStyle={{ padding: 22, gap: 12 }}
          >
            <Text
              accessibilityRole="header"
              style={{ fontSize: 22, fontWeight: "700", color: colors.ink }}
            >
              Dil seç
            </Text>
            {languages.map((code) => (
              <Pressable
                key={code}
                accessibilityRole="radio"
                accessibilityState={{ checked: language === code }}
                accessibilityLabel={languageNames[code]}
                onPress={() => {
                  setLanguage(code);
                  setOpen(false);
                }}
                style={{
                  minHeight: 52,
                  padding: 14,
                  borderRadius: 14,
                  backgroundColor: language === code ? colors.pale : colors.bg,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ color: colors.ink, fontSize: 16 }}>
                  {languageNames[code]}
                </Text>
                {language === code && <Check size={20} color={colors.blue} />}
              </Pressable>
            ))}
            <Button secondary label="Kapat" onPress={() => setOpen(false)} />
          </ScrollView>
        </View>
      </Modal>
      {!!error && (
        <Text
          accessibilityRole="alert"
          style={{ fontSize: 11, color: colors.red, maxWidth: 180 }}
        >
          {error}
        </Text>
      )}
    </>
  );
}
