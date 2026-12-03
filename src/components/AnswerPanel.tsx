import {
  LocalizedText as Text,
  LocalizedPressable as Pressable,
} from "../i18n/Language";
import React, { createContext } from "react";
import { Modal, View, TextProps, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft } from "lucide-react-native";
import { colors } from "../theme/theme";

export const CompactAnswer = createContext(false);

function separateStatus(
  node: React.ReactNode,
  small = false,
): {
  status: React.ReactNode[];
  controls: React.ReactNode[];
} {
  const status: React.ReactNode[] = [],
    controls: React.ReactNode[] = [];
  React.Children.forEach(node, (child) => {
    if (
      !React.isValidElement<{
        children?: React.ReactNode;
        style?: TextProps["style"];
      }>(child)
    ) {
      if (child) controls.push(child);
      return;
    }
    if (child.type === React.Fragment) {
      const nested = separateStatus(child.props.children, small);
      status.push(...nested.status);
      controls.push(...nested.controls);
    } else if (child.type === Text) {
      status.push(
        React.cloneElement(child, {
          style: [
            child.props.style,
            {
              fontSize: small ? 13 : 15,
              lineHeight: small ? 18 : 21,
              fontWeight: "600",
              color: colors.ink,
              textAlign: "center",
            },
          ],
        }),
      );
    } else controls.push(child);
  });
  return { status, controls };
}
export function AnswerPanel({
  title,
  onBack,
  children,
  controls,
  statusBelowTuner = false,
}: {
  title: string;
  onBack: () => void;
  children: React.ReactNode;
  controls: React.ReactNode;
  statusBelowTuner?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const small = useWindowDimensions().height < 700;
  const separated = statusBelowTuner ? separateStatus(controls, small) : null;
  return (
    <Modal
      visible
      animationType="none"
      presentationStyle="fullScreen"
      onRequestClose={onBack}
    >
      <CompactAnswer.Provider value={true}>
        <View
          testID="answer-panel"
          style={{
            flex: 1,
            backgroundColor: colors.bg,
            paddingTop: Math.max(8, insets.top),
            paddingBottom: Math.max(8, insets.bottom),
            paddingHorizontal: 14,
          }}
        >
          <View
            style={{
              flex: 1,
              width: "100%",
              maxWidth: 520,
              alignSelf: "center",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                minHeight: 44,
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Geri dön"
                onPress={onBack}
                style={{
                  width: 44,
                  height: 44,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ArrowLeft size={22} color={colors.ink} />
              </Pressable>
              <Text
                numberOfLines={1}
                style={{
                  flex: 1,
                  color: colors.ink,
                  fontWeight: "700",
                  fontSize: 17,
                }}
              >
                {title}
              </Text>
            </View>
            <View style={{ flex: 1, justifyContent: "center", minHeight: 0 }}>
              {children}
              {!!separated?.status.length && (
                <View
                  testID="answer-status"
                  accessibilityLiveRegion="polite"
                  style={{
                    marginTop: 12,
                    gap: 6,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    borderRadius: 16,
                    backgroundColor: colors.pale,
                  }}
                >
                  {separated.status}
                </View>
              )}
            </View>
            <View testID="answer-controls" style={{ gap: 6, paddingTop: 6 }}>
              {separated ? separated.controls : controls}
            </View>
          </View>
        </View>
      </CompactAnswer.Provider>
    </Modal>
  );
}
