import React, { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, View } from "react-native";
import Svg, {
  Circle,
  Ellipse,
  Path,
  Rect,
  Defs,
  RadialGradient,
  Stop,
} from "react-native-svg";
import { LocalizedText as Text } from "../i18n/Language";
import { rhythmResultTier } from "../engine/basicRhythms";
import { colors } from "../theme/theme";

export function RhythmFeedback({
  score,
  large = false,
  compact = false,
  retryMessage = "Dinle, ritmi hisset ve yeniden dene.",
}: {
  score: number;
  large?: boolean;
  compact?: boolean;
  retryMessage?: string;
}) {
  const tier = rhythmResultTier(score);
  const success = tier !== "retry";
  const size = compact
    ? 82
    : large
      ? 180
      : tier === "perfect"
        ? 130
        : tier === "great"
          ? 110
          : 90;
  const motion = useRef(new Animated.Value(0)).current;
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setReduced(value);
    });
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduced,
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);
  useEffect(() => {
    motion.setValue(0);
    if (reduced) return;
    const animation = Animated.sequence([
      Animated.timing(motion, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.spring(motion, {
        toValue: 0,
        friction: 4,
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [tier, reduced, motion]);
  const label =
    tier === "perfect"
      ? "Kusursuz!"
      : tier === "great"
        ? "Muhteşem!"
        : success
          ? "Tebrikler!"
          : "Bir daha deneyelim!";
  const count =
    tier === "perfect" ? 18 : tier === "great" ? 10 : success ? 4 : 0;
  return (
    <View
      testID={`rhythm-feedback-${tier}`}
      style={{ alignItems: "center", gap: 4 }}
    >
      <Animated.View
        style={{
          transform: [
            {
              scale: motion.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.12],
              }),
            },
            {
              translateY: motion.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -8],
              }),
            },
          ],
        }}
      >
        <Svg
          width={size}
          height={size}
          viewBox="0 0 160 160"
          accessible={false}
        >
          <Defs>
            <RadialGradient id="faceGlow" cx="35%" cy="25%" r="80%">
              <Stop offset="0" stopColor={success ? "#FFF8DF" : "#F5F8FF"} />
              <Stop offset="1" stopColor={success ? "#F7D989" : "#D9E5F6"} />
            </RadialGradient>
          </Defs>
          <Ellipse cx={80} cy={139} rx={39} ry={5} fill="#243D6810" />
          <Circle
            cx={80}
            cy={80}
            r={59}
            fill={success ? "#FFF7E6" : "#F1F5FC"}
          />
          <Circle
            cx={80}
            cy={80}
            r={53}
            fill="url(#faceGlow)"
            stroke={success ? "#EECF89" : "#CBD9ED"}
            strokeWidth={1}
          />
          <Path
            d="M43 57Q51 39 71 37"
            stroke="white"
            strokeWidth={4}
            opacity={0.7}
            strokeLinecap="round"
            fill="none"
          />
          {Array.from({ length: count }, (_, i) => {
            const angle = (i * Math.PI * 2) / count;
            return (
              <Rect
                key={i}
                x={77 + Math.cos(angle) * 69}
                y={77 + Math.sin(angle) * 69}
                width={5}
                height={9}
                rx={2}
                fill={["#FFC542", colors.blue, "#51BBA0", "#F28E99"][i % 4]}
                rotation={i * 37}
              />
            );
          })}
          <Ellipse
            cx={49}
            cy={91}
            rx={10}
            ry={6}
            fill="#EAA3A0"
            opacity={0.38}
          />
          <Ellipse
            cx={111}
            cy={91}
            rx={10}
            ry={6}
            fill="#EAA3A0"
            opacity={0.38}
          />
          {tier === "great" || tier === "perfect" ? (
            <>
              <Path
                d="M53 76Q60 65 67 76M93 76Q100 65 107 76"
                stroke="#354765"
                strokeWidth={4}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M61 94Q80 99 99 94Q96 114 80 114Q64 114 61 94Z"
                fill="#5F4050"
              />
              <Path
                d="M67 97Q80 100 93 97L91 102Q80 105 69 102Z"
                fill="#FFFDFC"
              />
              <Path d="M71 111Q80 104 89 111Q80 116 71 111Z" fill="#E994A0" />
            </>
          ) : (
            <>
              <Ellipse cx={61} cy={76} rx={4} ry={6} fill="#354765" />
              <Ellipse cx={99} cy={76} rx={4} ry={6} fill="#354765" />
              <Circle cx={62} cy={74} r={1.4} fill="white" />
              <Circle cx={100} cy={74} r={1.4} fill="white" />
              <Path
                d={success ? "M64 97Q80 113 96 97" : "M69 103Q80 98 91 103"}
                stroke="#5F4D60"
                strokeWidth={3.5}
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}
          {!success && (
            <Path
              d="M53 62Q60 64 66 60M94 60Q100 64 107 62"
              stroke="#7184A1"
              strokeWidth={2.5}
              strokeLinecap="round"
              fill="none"
            />
          )}
          {tier === "perfect" && (
            <>
              <Path
                d="M53 34L49 15L67 25L80 10L93 25L111 15L107 34Z"
                fill="#E7B75A"
                stroke="#D5A449"
                strokeWidth={1.2}
                strokeLinejoin="round"
              />
              <Rect x={53} y={33} width={54} height={6} rx={3} fill="#E7B75A" />
              <Circle cx={80} cy={29} r={3} fill="#FFF7DC" />
            </>
          )}
        </Svg>
      </Animated.View>
      <Text
        accessibilityLiveRegion="polite"
        style={{
          fontSize: large ? 26 : 18,
          fontWeight: "700",
          color: success ? colors.green : colors.muted,
        }}
      >
        {label}
      </Text>
      {!success && (
        <Text style={{ fontSize: 12, color: colors.muted }}>
          {retryMessage}
        </Text>
      )}
    </View>
  );
}
