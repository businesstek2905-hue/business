import React, { useState } from "react";
import { View } from "react-native";
import { LocalizedText as Text } from "../i18n/Language";
import { MelodyAssessment } from "../analysis/melodyAssessment";
import { midiToHz, noteLabel } from "../analysis/notes";
import { Button } from "./UI";
import { colors, styles as s } from "../theme/theme";
export function MelodyResponseResult({ result }: { result: MelodyAssessment }) {
  const [expanded, setExpanded] = useState(false);
  const problems = result.notes.filter(
    (n) => !n.pitchCorrect || !n.rhythmCorrect,
  );
  return (
    <View
      testID="melody-response-result"
      style={{
        width: "100%",
        gap: 8,
        padding: 12,
        borderRadius: 16,
        backgroundColor: colors.pale,
      }}
    >
      <Text
        accessibilityLiveRegion="polite"
        style={{
          textAlign: "center",
          color: result.passed ? colors.green : colors.ink,
          fontWeight: "700",
        }}
      >
        {result.passed ? "Ezgiyi doğru tekrar ettin" : "Tekrarının sonucu"}
      </Text>
      <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
        <Text style={{ color: colors.ink, fontWeight: "600" }}>
          Nota: %{result.pitchScore}
        </Text>
        <Text style={{ color: colors.ink, fontWeight: "600" }}>
          Ritim: %{result.rhythmScore}
        </Text>
      </View>
      <Text style={[s.subtitle, { fontSize: 12, textAlign: "center" }]}>
        {result.notes.filter((n) => n.pitchCorrect).length}/
        {result.notes.length} nota doğru · {result.missing} eksik ·{" "}
        {result.extra} fazla ses
      </Text>
      {!!result.octaveShift && (
        <Text style={[s.subtitle, { fontSize: 12 }]}>
          Ezginin tamamını bir oktav{" "}
          {result.octaveShift < 0 ? "aşağıdan" : "yukarıdan"} söyledin;
          değerlendirme o oktava göre yapıldı.
        </Text>
      )}
      {result.tempoPercent !== null &&
        (result.tempoPercent < 85 || result.tempoPercent > 115) && (
          <Text style={[s.subtitle, { fontSize: 12 }]}>
            Çalışmanın temposundan daha{" "}
            {result.tempoPercent < 85 ? "yavaş" : "hızlı"} söyledin.
          </Text>
        )}
      {problems.length > 0 && (
        <Button
          secondary
          label={
            expanded ? "Ayrıntıları kapat" : "Nota ve ritim hatalarını göster"
          }
          onPress={() => setExpanded((v) => !v)}
        />
      )}
      {expanded &&
        problems.map((note) => (
          <Text key={note.index} style={{ color: colors.ink, fontSize: 12 }}>
            {note.index + 1}. nota:{" "}
            {note.heard === null
              ? "duyulmadı"
              : !note.pitchCorrect
                ? `beklenen ${noteLabel(midiToHz(note.expected))}, duyulan ${noteLabel(midiToHz(note.heard))}${note.cents === null ? "" : ` (${Math.round(note.cents)} cent)`}`
                : `nota doğru; süre ${note.seconds! > note.expectedSeconds ? "uzun" : "kısa"}`}
          </Text>
        ))}
    </View>
  );
}
