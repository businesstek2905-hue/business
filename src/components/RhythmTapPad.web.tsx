import React from "react";
import { useLanguage } from "../i18n/Language";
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
  const { t } = useLanguage();
  return (
    <button
      type="button"
      data-testid="rhythm-tap"
      aria-label={t("Ritme dokun")}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.preventDefault();
        onTap();
      }}
      onClick={(event) => {
        if (event.detail === 0) onTap();
      }}
      onContextMenu={(event) => event.preventDefault()}
      style={{
        width: "100%",
        minHeight: 100,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 20,
        background: answer ? colors.blue : colors.pale,
        border: ready ? `3px solid ${colors.blue}` : "3px solid transparent",
        padding: 8,
        touchAction: "none",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTapHighlightColor: "transparent",
        cursor: "pointer",
        fontFamily: "inherit",
        color: answer ? "white" : colors.blue,
      }}
    >
      <span style={{ fontSize: 18, fontWeight: 700 }}>
        {t(ready ? "İlk vuruşunla başla" : "Ritme dokun")}
      </span>
      <span style={{ fontSize: 12, color: answer ? "white" : colors.muted }}>
        {t("{0} vuruş").replace("{0}", String(count))}
      </span>
    </button>
  );
}
