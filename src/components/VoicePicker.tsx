import { LocalizedText as Text } from "../i18n/Language";
import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { StaffNote } from "./StaffNote";
import { createAudioService } from "../audio/service";
import type { AudioService } from "../audio/types";
import { midiToHz } from "../analysis/notes";
import { AnswerPanel } from "./AnswerPanel";
import { Button } from "./UI";
import { colors, styles as s } from "../theme/theme";
export function VoicePicker({
  midis,
  names,
  onBack,
  backLabel = "Akora dön",
}: {
  midis: readonly number[];
  names: readonly string[];
  onBack: () => void;
  backLabel?: string;
}) {
  const [selectedVoice, setSelectedVoice] = useState<number | null>(null);
  const [playingVoice, setPlayingVoice] = useState<number | null>(null);
  const [previewError, setPreviewError] = useState("");
  const preview = useRef<AudioService | null>(null);
  const previewGeneration = useRef(0);
  useEffect(
    () => () => {
      previewGeneration.current++;
      void preview.current?.dispose();
    },
    [],
  );
  const stopPreview = () => {
    previewGeneration.current++;
    setPlayingVoice(null);
    void preview.current?.stop();
  };
  const playVoice = async (index: number) => {
    const generation = ++previewGeneration.current;
    const player = (preview.current ??= createAudioService());
    setPlayingVoice(index);
    setPreviewError("");
    try {
      await player.stop();
      if (generation !== previewGeneration.current) return;
      await player.play(midiToHz(midis[index]!), undefined, {
        maxDuration: 2.5,
        onStart: () => {
          if (generation === previewGeneration.current) setSelectedVoice(index);
        },
      });
    } catch {
      if (generation === previewGeneration.current)
        setPreviewError("Ses çalınamadı. Tekrar dene.");
    } finally {
      if (generation === previewGeneration.current) setPlayingVoice(null);
    }
  };
  return (
    <AnswerPanel
      title="Sesleri tek tek dinle"
      onBack={() => {
        stopPreview();
        onBack();
      }}
      controls={
        <>
          {playingVoice !== null && (
            <Button secondary label="Durdur" onPress={stopPreview} />
          )}
          <Button
            label={backLabel}
            onPress={() => {
              stopPreview();
              onBack();
            }}
          />
          {!!previewError && (
            <Text accessibilityRole="alert" style={{ color: colors.red }}>
              {previewError}
            </Text>
          )}
        </>
      }
    >
      <View style={{ gap: 12 }}>
        {selectedVoice !== null && (
          <StaffNote
            midi={midis[selectedVoice]}
            spellings={[names[selectedVoice]!]}
          />
        )}
        <Text style={s.subtitle}>
          Dinlemek istediğin sese dokun. Her sesi istediğin kadar tekrar
          dinleyebilirsin.
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {midis.map((_, index) => (
            <View key={index} style={{ width: "47%" }}>
              <Button
                label={`${index + 1}. ses`}
                secondary={playingVoice !== index}
                onPress={() => {
                  void playVoice(index);
                }}
              />
            </View>
          ))}
        </View>
        <Text accessibilityLiveRegion="polite" style={s.subtitle}>
          {playingVoice === null
            ? "Kalından inceye sıralanmıştır."
            : `${playingVoice + 1}. ses çalıyor…`}
        </Text>
      </View>
    </AnswerPanel>
  );
}
