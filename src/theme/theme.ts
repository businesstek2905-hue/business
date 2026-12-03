import { StyleSheet } from "react-native";
export const colors = {
  bg: "#F6F8FC",
  white: "#FFFFFF",
  ink: "#182C49",
  muted: "#748299",
  blue: "#4776E6",
  pale: "#EDF3FF",
  line: "#E7ECF4",
  green: "#21876D",
  red: "#C45F63",
  amber: "#A46B24",
};
export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 22,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.ink,
    letterSpacing: -0.8,
  },
  subtitle: { fontSize: 14, color: colors.muted, lineHeight: 22 },
  label: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.6,
    color: colors.muted,
  },
  row: { flexDirection: "row", alignItems: "center" },
});
