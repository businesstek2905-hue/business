import { useLanguage } from "../i18n/Language";
import { accidentalSymbol } from "../analysis/notation";
import { trebleClefPath } from "./trebleClefPath";
import React from "react";
import { View } from "react-native";
import Svg, { Line, Ellipse, Path, G, Text as SvgText } from "react-native-svg";
import { staffPosition } from "../analysis/staff";
import { midiToHz, noteLabel } from "../analysis/notes";
import { colors } from "../theme/theme";
export function StaffNote({
  midi,
  midis,
  active,
  spellings,
}: {
  midi?: number;
  midis?: readonly number[];
  active?: number;
  spellings?: readonly string[];
}) {
  const { t } = useLanguage();
  const notes = midis ?? [midi!];
  return (
    <View
      testID="scale-staff"
      accessibilityLabel={t(
        `Sol anahtarlı dizekte ${notes.map((n, i) => spellings?.[i] ?? noteLabel(midiToHz(n))).join(" – ")}`,
      )}
      style={{ width: "100%", maxWidth: 360 }}
    >
      <Svg width="100%" height={180} viewBox="0 0 320 200">
        {[75, 90, 105, 120, 135].map((line) => (
          <Line
            key={line}
            x1={20}
            y1={line}
            x2={300}
            y2={line}
            stroke="#8494AB"
            strokeWidth={1.2}
          />
        ))}
        <Path
          d={trebleClefPath}
          fill={colors.ink}
          transform="translate(30 120) scale(0.06 -0.06)"
        />
        {notes.map((note, index) => {
          const { y, ledgers, accidental, stemUp } = staffPosition(
            note,
            spellings?.[index],
          );
          const x =
            notes.length === 1
              ? 180
              : notes.length === 4
                ? 110 + index * (175 / 3)
                : 115 + index * (150 / Math.max(1, notes.length - 1));
          return (
            <G
              key={`${index}-${note}-${spellings?.[index] ?? ""}`}
              opacity={active === undefined || active === index ? 1 : 0.35}
            >
              {ledgers.map((line) => (
                <Line
                  key={line}
                  x1={x - 17}
                  y1={line}
                  x2={x + 17}
                  y2={line}
                  stroke={colors.ink}
                  strokeWidth={1.6}
                />
              ))}
              {accidental === 2 ? (
                <Path
                  d={`M${x - 31} ${y - 6} l12 12 M${x - 31} ${y + 6} l12 -12`}
                  stroke={colors.ink}
                  strokeWidth={3}
                />
              ) : (
                accidental !== 0 && (
                  <SvgText
                    x={x - (accidental === -2 ? 45 : 33)}
                    y={y + 7}
                    fontSize={27}
                    fill={colors.ink}
                  >
                    {accidentalSymbol(accidental)}
                  </SvgText>
                )
              )}
              <G>
                <Ellipse
                  cx={x}
                  cy={y}
                  rx={10}
                  ry={6.5}
                  transform={`rotate(-20 ${x} ${y})`}
                  fill={colors.blue}
                />
                <Line
                  x1={stemUp ? x + 8 : x - 8}
                  x2={stemUp ? x + 8 : x - 8}
                  y1={y}
                  y2={stemUp ? y - 43 : y + 43}
                  stroke={colors.blue}
                  strokeWidth={2.2}
                />
              </G>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}
