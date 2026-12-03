import React from "react";
import { Platform, View, type ViewStyle } from "react-native";
import { Button } from "./UI";
import { colors } from "../theme/theme";

export function PaginationBar({
  page,
  total,
  onPage,
}: {
  page: number;
  total: number;
  onPage: (page: number) => void;
}) {
  const floating = Platform.OS === "web";
  const bar = (
      <View
        style={[
          {
            flexDirection: "row",
            gap: 12,
            padding: 12,
            backgroundColor: colors.white,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: "#dfe6f5",
          },
          floating && ({
            position: "fixed",
            bottom: 88,
            left: "50%",
            transform: [{ translateX: "-50%" }],
            width: "94%",
            maxWidth: 620,
            zIndex: 100,
            boxShadow: "0 4px 24px rgba(21,36,59,0.14)",
          } as unknown as ViewStyle),
        ]}
      >
        <View style={{ flex: 1 }}>
          <Button secondary label="Önceki 10" disabled={page === 0} onPress={() => onPage(page - 1)} />
        </View>
        <View style={{ flex: 1 }}>
          <Button secondary label="Sonraki 10" disabled={(page + 1) * 10 >= total} onPress={() => onPage(page + 1)} />
        </View>
      </View>
  );
  if (floating && typeof document !== "undefined") {
    const { createPortal } = require("react-dom") as {
      createPortal: (children: React.ReactNode, container: Element) => React.ReactNode;
    };
    return <>{createPortal(bar, document.body)}</>;
  }
  return bar;
}
