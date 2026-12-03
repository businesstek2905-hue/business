import { EngravedRhythmStaff } from "./EngravedRhythmStaff";
import React from "react";
import Svg, { Line, Ellipse, Rect, Circle, Path, G } from "react-native-svg";
import { View } from "react-native";
import { BasicRhythm } from "../engine/basicRhythms";
import { useLanguage } from "../i18n/Language";
import { tupletThreePath } from "./tupletThreePath";
import { colors } from "../theme/theme";
export function BasicRhythmStaff({
  rhythm,
  active,
  compact = false,
}: {
  rhythm: BasicRhythm;
  active?: number;
  compact?: boolean;
}) {
  const { t } = useLanguage(),
    n = rhythm.durations.length,
    x = (i: number) => 96 + i * 34;
  if (rhythm.cells || rhythm.bars)
    return <EngravedRhythmStaff rhythm={rhythm} compact={compact} />;
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={t(rhythm.title)}
      style={{ width: "100%" }}
    >
      <Svg width="100%" height={120} viewBox="0 -30 360 130">
        {[20, 35, 50, 65, 80].map((y) => (
          <Line
            key={y}
            x1={8}
            x2={352}
            y1={y}
            y2={y}
            stroke={colors.ink}
            strokeWidth={1}
          />
        ))}
        {[8, 352].map((v) => (
          <Line
            key={v}
            x1={v}
            x2={v}
            y1={20}
            y2={80}
            stroke={colors.ink}
            strokeWidth={2}
          />
        ))}
        {n > 1 && (
          <Rect
            x={x(0) + 7}
            y={7}
            width={x(n - 1) - x(0)}
            height={6}
            fill={colors.ink}
          />
        )}
        {rhythm.id === "triplet" && (
          <G
            transform={`translate(${(x(0) + x(n - 1)) / 2 + 7 - 158 * 0.055}, -3) scale(.055,-.055)`}
          >
            <Path d={tupletThreePath} fill={colors.ink} />
          </G>
        )}
        {rhythm.durations.map((duration, i) => {
          const color = active === i ? colors.blue : colors.ink;
          const left = i > 0 && rhythm.durations[i - 1] === 0.25,
            right = i < n - 1 && rhythm.durations[i + 1] === 0.25;
          return (
            <React.Fragment key={i}>
              <Ellipse
                cx={x(i)}
                cy={65}
                rx={9}
                ry={6}
                rotation={-20}
                origin={`${x(i)},65`}
                fill={color}
              />
              <Line
                x1={x(i) + 7}
                x2={x(i) + 7}
                y1={64}
                y2={n === 1 ? 8 : 10}
                stroke={color}
                strokeWidth={2}
              />
              {duration === 0.75 && (
                <Circle cx={x(i) + 18} cy={59} r={2.8} fill={color} />
              )}
              {duration === 0.25 &&
                (right ? (
                  <Rect
                    x={x(i) + 7}
                    y={18}
                    width={x(i + 1) - x(i)}
                    height={5}
                    fill={colors.ink}
                  />
                ) : !left ? (
                  <Rect
                    x={i === n - 1 ? x(i) - 11 : x(i) + 7}
                    y={18}
                    width={18}
                    height={5}
                    fill={colors.ink}
                  />
                ) : null)}
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}
