import { useLanguage } from "../i18n/Language";
import { LocalizedText as Text } from "../i18n/Language";
import { parseSpelling } from "../analysis/notation";
import React, { useContext, useEffect, useRef } from "react";
import { RhythmFeedback } from "./RhythmFeedback";
import { TunerScroll } from "./TunerScroll";
import { CompactAnswer } from "./AnswerPanel";
import { View, useWindowDimensions } from "react-native";
import { Mic, MoveDown, MoveUp, Check } from "lucide-react-native";
import { noteFromHz } from "../analysis/notes";
import { colors, styles as s } from "../theme/theme";
import {
  comparePitch,
  PitchComparisonMode,
  PRACTICE_TOLERANCE_CENTS,
  HOLD_MS,
} from "../engine/exercise";
export function Tuner({
  hz,
  target,
  targetName,
  progress,
  listening,
  comparisonMode = "exact",
  requiredOctaveShift,
  completed = [],
  failed = false,
  toleranceCents = PRACTICE_TOLERANCE_CENTS,
  showHoldProgress = true,
}: {
  hz: number | null;
  target: number | null;
  targetName?: string;
  progress: number;
  listening: boolean;
  comparisonMode?: PitchComparisonMode;
  requiredOctaveShift?: number;
  completed?: readonly boolean[];
  failed?: boolean;
  toleranceCents?: number;
  showHoldProgress?: boolean;
}) {
  const { t } = useLanguage();
  const container = useRef<React.ElementRef<typeof View>>(null);
  const compact = useContext(CompactAnswer);
  const { height } = useWindowDimensions();
  const small = compact && height < 700;
  const reveal = useContext(TunerScroll);
  const revealRef = useRef(reveal);
  revealRef.current = reveal;
  useEffect(() => {
    if (!listening || compact) return;
    const timer = setTimeout(() => {
      if (container.current) revealRef.current(container.current);
    }, 100);
    return () => clearTimeout(timer);
  }, [listening, compact]);
  const comparison =
    hz && target
      ? comparePitch(
          hz,
          target,
          comparisonMode,
          requiredOctaveShift,
          toleranceCents,
        )
      : null;
  const cents = comparison?.cents ?? null;
  const direction =
    cents === null
      ? null
      : Math.abs(cents) <= toleranceCents
        ? "Doğru"
        : cents < 0
          ? "Pes"
          : "Tiz";
  const color =
    direction === "Doğru"
      ? colors.green
      : direction
        ? colors.amber
        : colors.muted;
  let note = hz ? noteFromHz(hz) : null;
  if (note && target && targetName) {
    const written = parseSpelling(targetName);
    const delta = note.midi - written.midi;
    if (delta % 12 === 0)
      note = {
        ...note,
        name: written.name,
        octave: written.octave + delta / 12,
      };
  }
  const allCorrect = completed.length > 0 && completed.every(Boolean);
  const activeStep = completed.findIndex((correct) => !correct);
  const Icon =
    direction === "Doğru"
      ? Check
      : direction === "Pes"
        ? MoveUp
        : direction === "Tiz"
          ? MoveDown
          : Mic;
  return (
    <View
      ref={container}
      testID="live-tuner"
      style={{
        alignItems: "center",
        gap: small ? 3 : compact ? 6 : 14,
        paddingVertical: compact ? 4 : 16,
      }}
    >
      {completed.length > 0 && (
        <View
          accessibilityLiveRegion="polite"
          style={{
            flexDirection: "row",
            gap: 8,
            width: "100%",
            maxWidth: 360,
            justifyContent: "center",
          }}
        >
          {completed.map((correct, i) => (
            <View
              key={i}
              accessibilityLabel={t(
                `${i + 1}. ses ${correct ? "doğru tamamlandı" : "bekleniyor"}`,
              )}
              testID={`voice-step-${i + 1}`}
              style={{
                alignItems: "center",
                gap: 5,
                flex: 1,
                maxWidth: 82,
                paddingVertical: small ? 6 : 10,
                borderRadius: 16,
                backgroundColor: correct
                  ? "#E6F6EF"
                  : listening && i === activeStep
                    ? "#EAF0FF"
                    : "#F0F3F8",
                borderWidth: 1,
                borderColor: correct
                  ? "#A7D9C0"
                  : listening && i === activeStep
                    ? "#A5BBF4"
                    : colors.line,
              }}
            >
              <View
                style={{
                  width: small ? 28 : compact ? 34 : 44,
                  height: small ? 28 : compact ? 34 : 44,
                  borderRadius: 22,
                  backgroundColor: correct ? colors.green : "white",
                  borderWidth: 2,
                  borderColor: correct
                    ? colors.green
                    : listening && i === activeStep
                      ? colors.blue
                      : colors.line,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {correct ? (
                  <Check size={small ? 24 : 30} strokeWidth={3} color="white" />
                ) : (
                  <Text
                    style={{
                      color:
                        listening && i === activeStep
                          ? colors.blue
                          : colors.muted,
                      fontWeight: "700",
                      fontSize: 17,
                    }}
                  >
                    {i + 1}
                  </Text>
                )}
              </View>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "600",
                  color: correct ? colors.green : colors.ink,
                }}
              >
                {i + 1}. ses
              </Text>
            </View>
          ))}
        </View>
      )}
      {allCorrect || failed ? (
        <View
          testID={allCorrect ? "voice-success" : "voice-retry"}
          style={{ paddingVertical: small ? 4 : 12 }}
        >
          <RhythmFeedback score={allCorrect ? 100 : 0} compact={small} retryMessage="Sesleri yeniden dinle ve tekrar dene." />
        </View>
      ) : (
        <>
          <Text style={s.label}>
            {listening ? "SESİN DİNLENİYOR" : "ALGILANAN NOTA"} · ±
            {toleranceCents} cent
          </Text>
          <View style={{ flexDirection: "row", alignItems: "baseline" }}>
            <Text
              style={{
                fontSize: small ? 34 : compact ? 48 : 64,
                fontWeight: "600",
                color: colors.ink,
                letterSpacing: -3,
              }}
            >
              {note?.name ?? "—"}
            </Text>
            {note && (
              <Text
                style={{ fontSize: 28, color: colors.muted, marginLeft: 4 }}
              >
                {note.octave}
              </Text>
            )}
          </View>
          <Text
            style={{
              color: colors.muted,
              fontSize: small ? 12 : 14,
              fontVariant: ["tabular-nums"],
            }}
          >
            {hz ? `${hz.toFixed(1)} Hz` : "Sesini duymayı bekliyoruz"}
          </Text>
          <View
            style={{
              width: "100%",
              paddingHorizontal: 8,
              marginTop: compact ? 2 : 12,
            }}
          >
            <View
              style={{
                height: small ? 30 : compact ? 40 : 55,
                position: "relative",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  position: "absolute",
                  left: `${50 - toleranceCents / 2}%`,
                  width: `${toleranceCents}%`,
                  height: 48,
                  backgroundColor: "#E6F5EE",
                  borderRadius: 9,
                }}
              />
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                {Array.from({ length: 21 }, (_, i) => (
                  <View
                    key={i}
                    style={{
                      width: 1,
                      height: i % 5 === 0 ? 23 : 12,
                      backgroundColor: i === 10 ? colors.green : "#C4CEDD",
                    }}
                  />
                ))}
              </View>
              {cents !== null && (
                <View
                  style={{
                    position: "absolute",
                    left: `${50 + Math.max(-100, Math.min(100, cents)) / 2}%`,
                    width: 3,
                    height: small ? 28 : compact ? 34 : 44,
                    backgroundColor: color,
                    borderRadius: 2,
                    transform: [{ translateX: -1.5 }],
                  }}
                />
              )}
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginTop: 5,
              }}
            >
              {["−100", "−50", "0", "+50", "+100"].map((t) => (
                <Text key={t} style={{ color: colors.muted, fontSize: 10 }}>
                  {t}
                </Text>
              ))}
            </View>
          </View>
          <View
            accessibilityLiveRegion="polite"
            style={[
              s.row,
              {
                gap: 6,
                paddingHorizontal: 15,
                paddingVertical: 8,
                backgroundColor: direction === "Doğru" ? "#E6F5EE" : "#F5F7FA",
                borderRadius: 20,
              },
            ]}
          >
            <Icon size={15} color={color} />
            <Text style={{ color, fontSize: 12, fontWeight: "600" }}>
              {direction
                ? `${direction} · ${cents! > 0 ? "+" : ""}${cents!.toFixed(0)} cent`
                : "Mikrofon ölçümü bekleniyor"}
            </Text>
          </View>
          {listening && (direction === "Pes" || direction === "Tiz") && (
            <Text
              accessibilityLiveRegion="polite"
              style={{
                color: colors.amber,
                fontSize: 22,
                fontWeight: "700",
                textAlign: "center",
              }}
            >
              {direction === "Pes" ? "Tizleştir" : "Pesleştir"}
            </Text>
          )}
          {!compact && comparison && comparison.octaveShift !== 0 && (
            <Text
              style={{
                color: colors.muted,
                fontSize: 11,
                lineHeight: 18,
                textAlign: "center",
              }}
            >
              {requiredOctaveShift !== undefined
                ? `İlk sesinle aynı oktavı koru (${comparison.octaveShift < 0 ? "1 oktav aşağı" : "1 oktav yukarı"})`
                : comparison.octaveShift < 0
                  ? "1 oktav aşağıda"
                  : "1 oktav yukarıda"}{" "}
              · Ham fark {comparison.rawCents.toFixed(0)} cent{"\n"}
              Gösterge, bir oktav esnekliğiyle nota yakınlığını gösterir.
            </Text>
          )}
          {showHoldProgress && <View style={{ width: "100%", marginTop: 4, gap: 8 }}>
            <View
              style={{
                height: 5,
                backgroundColor: colors.line,
                borderRadius: 4,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  width: `${progress * 100}%`,
                  backgroundColor: colors.blue,
                  height: "100%",
                }}
              />
            </View>
            <Text
              style={{ color: colors.muted, fontSize: 11, textAlign: "center" }}
            >
              Doğru ve kararlı ses ·{" "}
              {((progress * HOLD_MS) / 1000).toFixed(2).replace(".", ",")} /{" "}
              {(HOLD_MS / 1000).toFixed(2).replace(".", ",")} sn
            </Text>
          </View>}
        </>
      )}
    </View>
  );
}
