import { useMelodyResponse } from "../hooks/useMelodyResponse";
import { MelodyResponseResult } from "../components/MelodyResponseResult";
import { Tuner } from "../components/Tuner";
import { MelodyTarget } from "../analysis/melodyAssessment";
import { EasyMelodyStaff } from "../components/EasyMelodyStaff";
import { easyMelodies } from "../engine/easyMelodies";
import { LocalizedText as Text } from "../i18n/Language";
import React, { useEffect, useRef, useState } from "react";
import { AppState, View, ScrollView, useWindowDimensions } from "react-native";
import { Track } from "../engine/exercise";
import {
  scaleNotes,
  scaleTitles,
  ScaleKind,
  ScaleDirection,
} from "../engine/scales";
import { createAudioService } from "../audio/service";
import { midiToHz } from "../analysis/notes";
import { StaffNote } from "../components/StaffNote";
import { AnswerPanel } from "../components/AnswerPanel";
import { StudySpeed } from "../components/StudySpeed";
import { Button } from "../components/UI";
import { colors, styles as s } from "../theme/theme";
export function ScaleScreen({
  track,
  kind,
  onBack,
  melody,
  preparation = false,
  collection = easyMelodies,
  meter = 4,
  denominator = 4,
  playbackTranspose = 0,
  melodyBpm = 80,
  onNextMelody,
  onPreviousMelody,
  autoPlay,
  initialSpeed = 1,
  onSpeedChange,
  showNotation = true,
  onToggleNotation,
}: {
  showNotation?: boolean;
  onToggleNotation?: () => void;
  track: Track;
  kind: ScaleKind;
  melody?: number;
  preparation?: boolean;
  collection?: readonly (readonly {midi:number;beats:number;spelling?:string}[])[];
  meter?: number;
  denominator?: number;
  playbackTranspose?: number;
  melodyBpm?: number;
  autoPlay?: boolean;
  initialSpeed?: number;
  onSpeedChange?: (speed: number) => void;
  onPreviousMelody?: () => void;
  onNextMelody?: () => void;
  onBack: () => void;
}) {
  const response=useMelodyResponse();
  const responseRef=useRef(response);responseRef.current=response;
  const reference=useRef<MelodyTarget[]>([]);
  const { width } = useWindowDimensions();
  const [direction, setDirection] = useState<ScaleDirection>("both");
  const [speed, setSpeed] = useState(initialSpeed);
  const speedRef = useRef(initialSpeed);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"idle" | "playing" | "complete">("idle");
  const [error, setError] = useState("");
  const audio = useRef<ReturnType<typeof createAudioService> | null>(null);
  const controller = useRef<AbortController | null>(null);
  const score = melody === undefined ? undefined : collection[melody];
  const notes = score?.map((note) => note.midi) ?? scaleNotes(track, kind, direction);
  const currentNote = notes[phase === "complete" ? notes.length - 1 : index] ?? notes[0]!;
  function stop() {
    controller.current?.abort();
    controller.current = null;
    void responseRef.current.cancel();
    void audio.current?.stop().catch(() => {});
    setPhase("idle");
  }
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active" && !(state==="inactive" && responseRef.current.getPhase()==="requesting")) stop();
    });
    const hide = () => {
      if (typeof document !== "undefined" && document.hidden) stop();
    };
    if (typeof document !== "undefined")
      document.addEventListener("visibilitychange", hide);
    return () => {
      controller.current?.abort();
      sub.remove();
      if (typeof document !== "undefined")
        document.removeEventListener("visibilitychange", hide);
      void audio.current?.dispose().catch(() => {});
    };
  }, []);
  async function play() {
    if (controller.current) return;
    const token = new AbortController();
    controller.current=token;
    await responseRef.current.cancel();
    if(token.signal.aborted||controller.current!==token)return;
    reference.current=score?.map(n=>({midi:n.midi+playbackTranspose,seconds:n.beats*60/melodyBpm/speedRef.current}))??[];
    const service = (audio.current ??= createAudioService());
    setError("");
    setIndex(0);
    setPhase("playing");
    try {
      await service.playScale(notes.map((midi) => midiToHz(midi + playbackTranspose)), {
        speed: () => speedRef.current,
        onNote: setIndex,
        onScheduledNote: (i,seconds)=>{if(reference.current[i])reference.current[i]!.seconds=seconds;},
        signal: token.signal,
        loop: !score,
        noteDurations: score?.map((note) => note.beats * (60 / melodyBpm)),
      });
      if (token.signal.aborted) return;
      if (controller.current === token) {
        controller.current = null;
        setPhase("complete");
      }
    } catch (e) {
      if (controller.current === token) {
        stop();
        setError(e instanceof Error ? e.message : "Dizi çalınamadı.");
      }
    }
  }
  useEffect(() => {
    if (autoPlay) void play();
  }, [autoPlay]);
  return (
    <AnswerPanel
      title={melody === undefined ? scaleTitles[kind] : `${preparation ? "Hazırlık Egzersizi" : "Ezgi"} ${melody + 1}`}
      onBack={onBack}
      controls={
        <>
          {!response.busy && <StudySpeed
            value={speed}
            onChange={(v) => {
              if(score && phase==="complete"){setPhase("idle");void response.cancel();}
              speedRef.current = v;
              setSpeed(v);
              onSpeedChange?.(v);
            }}
          />}
          {!score && <View style={{ flexDirection: "row", gap: 6 }}>
            {(
              [
                { id: "up", label: "Çıkıcı" },
                { id: "down", label: "İnici" },
                { id: "both", label: "İki yönlü" },
              ] as const
            ).map((option) => (
              <View key={option.id} style={{ flex: 1 }}>
                <Button
                  secondary={direction !== option.id}
                  disabled={phase === "playing"}
                  label={option.label}
                  onPress={() => {
                    setDirection(option.id);
                    setIndex(0);
                    setPhase("idle");
                  }}
                />
              </View>
            ))}
          </View>}
          {response.phase==="requesting"||response.phase==="analysing" ? <Button secondary label="İptal et" onPress={()=>void response.cancel()} /> : response.phase==="recording" ? <Button label="Kaydı bitir ve değerlendir" onPress={()=>void response.finish()} /> : response.phase==="replaying" ? <Button secondary label="Kaydı durdur" onPress={()=>void response.stopReplay()} /> : phase === "playing" ? (
            <Button secondary label="Durdur" onPress={stop} />
          ) : (
            <Button
              label={phase === "complete" ? "Tekrar dinle" : score ? "Ezgiyi çal" : "Diziyi çal"}
              onPress={() => void play()}
            />
          )}
          {score && phase==="complete" && !response.busy && <View style={{flexDirection:"row",gap:8}}>
            <View style={{flex:1}}><Button label={response.result?"Yeniden söyle":"Mikrofonu aç ve tekrar et"} onPress={()=>{setError("");void response.start(reference.current);}} /></View>
            {response.hasRecording&&<View style={{flex:1}}><Button secondary label="Kaydımı dinle" onPress={()=>void response.replay()} /></View>}
          </View>}
          {melody !== undefined && !response.busy && (
            <View style={{ flexDirection: "row", gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Button secondary disabled={!onPreviousMelody} label="Önceki ezgi" onPress={()=>void response.cancel().then(()=>onPreviousMelody?.())} />
              </View>
              <View style={{ flex: 1 }}>
                <Button secondary disabled={!onNextMelody} label="Sonraki ezgi" onPress={()=>void response.cancel().then(()=>onNextMelody?.())} />
              </View>
            </View>
          )}
          {!!(error||response.error) && (
            <Text
              accessibilityRole="alert"
              numberOfLines={2}
              style={{ color: colors.red }}
            >
              {error||response.error}
            </Text>
          )}
        </>
      }
    >
      <ScrollView style={{flex:1,width:"100%"}} contentContainerStyle={{flexGrow:1,justifyContent:"center",alignItems:"center",gap:12,paddingVertical:8}}>
        <Text style={s.label}>
          {response.phase==="recording" ? `SESİN KAYDEDİLİYOR · ${response.elapsed.toFixed(1)} sn` : response.phase==="requesting" ? "MİKROFON AÇILIYOR" : response.phase==="analysing" ? `DEĞERLENDİRİLİYOR · %${response.analysisProgress}` : response.result ? "NOTA VE RİTİM SONUCU" : phase === "playing"
            ? `${index + 1} / ${notes.length}`
            : phase === "complete"
              ? score ? "ŞİMDİ SEN TEKRAR ET" : "ÇALIŞMA TAMAMLANDI"
              : "DİNLEMEYE HAZIR"}
        </Text>
        {score && !response.busy && <Button secondary label={showNotation ? "Notayı gizle" : "Notayı göster"} onPress={() => onToggleNotation?.()} />}
        {response.phase==="recording" ? <View style={{width:"100%"}}><Tuner hz={response.hz} target={response.targetMidi===null?null:midiToHz(response.targetMidi)} progress={0} showHoldProgress={false} listening comparisonMode="exact" targetName={score?.[response.targetIndex]?.spelling} /><Text style={[s.subtitle,{fontSize:12,textAlign:"center"}]}>{response.targetIndex+1}/{notes.length}. nota · Notayı bildiğinde adıyla, bilmiyorsan “na” hecesiyle söyle.</Text></View> : score ? showNotation && !response.busy && <EasyMelodyStaff notes={score} meter={meter} denominator={denominator} wrap={preparation} measuresPerRow={!preparation && width < 600 && score.length > 16 ? (score.reduce((sum, note) => sum + note.beats, 0) > 2 * meter * 4 / denominator + 1e-7 ? 2 : 1) : undefined} active={phase === "playing" ? index : -1} /> : <StaffNote
          midi={currentNote}
          spellings={(kind === "kurdi" || kind === "hicaz") && currentNote === 58 ? ["Si♭3"] : undefined}
        />}
        {response.result && <MelodyResponseResult result={response.result} />}
        <Text style={[s.subtitle, { textAlign: "center",fontSize:response.busy?12:14 }]}>
          {score ? response.phase==="recording" ? "Söyledikten sonra kaydı bitir. Sesin bu çalışma boyunca yalnızca cihazında tutulur." : response.phase==="analysing" ? "Kaydındaki notalar ve süreleri karşılaştırılıyor." : "Ezgiyi dinle, ardından mikrofonu açarak sesinle tekrar et." : "Durdurana kadar otomatik tekrar eder."}
        </Text>
      </ScrollView>
    </AnswerPanel>
  );
}
