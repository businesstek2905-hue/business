import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { createAudioService } from "../audio/service";
import { detectPitch } from "../analysis/yin";
import {
  assessMelody,
  melodyPitchFrames,
  segmentMelody,
  MelodyAssessment,
  MelodyTarget,
  MelodyPitchFrame,
} from "../analysis/melodyAssessment";
import { joinRecording, resampleRecording } from "../audio/melodyRecording";
type Phase =
  | "idle"
  | "requesting"
  | "recording"
  | "analysing"
  | "result"
  | "replaying"
  | "error";
const initial = {
  phase: "idle" as Phase,
  hz: null as number | null,
  targetIndex: 0,
  targetMidi: null as number | null,
  elapsed: 0,
  analysisProgress: 0,
  result: null as MelodyAssessment | null,
  error: "",
};
export function useMelodyResponse() {
  const [state, setState] = useState(initial);
  const phaseRef=useRef<Phase>("idle");
  const audio = useRef<ReturnType<typeof createAudioService> | null>(null),
    generation = useRef(0),
    mounted = useRef(true);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const chunks = useRef<Float32Array[]>([]),
    rate = useRef(16000),
    recording = useRef(false),
    finishing = useRef(false),
    saved = useRef<Float32Array | null>(null),
    targets = useRef<readonly MelodyTarget[]>([]);
  const update = (partial: Partial<typeof initial>) => {
    if(partial.phase)phaseRef.current=partial.phase;
    if (mounted.current) setState((s) => ({ ...s, ...partial }));
  };
  const clearTimer = () => {
    clearInterval(timer.current);
    timer.current = undefined;
  };
  async function cancel() {
    generation.current++;
    recording.current = false;
    finishing.current = false;
    clearTimer();
    chunks.current = [];
    saved.current = null;
    const service = audio.current;
    audio.current = null;
    await service?.dispose().catch(() => {});
    update(initial);
  }
  async function fail(message: string, token: number) {
    if (token !== generation.current) return;
    generation.current++;
    recording.current = false;
    finishing.current = false;
    clearTimer();
    chunks.current = [];
    saved.current = null;
    const service = audio.current;
    audio.current = null;
    await service?.dispose().catch(() => {});
    update({ phase: "error", error: message, hz: null });
  }
  async function finish() {
    if (!recording.current || finishing.current) return;
    finishing.current = true;
    const token = generation.current;
    clearTimer();
    update({ phase: "analysing", hz: null, analysisProgress: 0 });
    // Worklet stop flushes its final small packet before capture is marked closed.
    try {
      await audio.current?.stop();
    } catch {
      await fail("Kayıt durdurulamadı. Yeniden deneyin.", token);
      return;
    }
    if (token !== generation.current) return;
    recording.current = false;
    update({ phase: "analysing" });
    const pcm = resampleRecording(joinRecording(chunks.current), rate.current);
    chunks.current = [];
    saved.current = pcm;
    const frames: MelodyPitchFrame[] = [];
    let count = 0;
    for (const frame of melodyPitchFrames(pcm, 16000)) {
      if (token !== generation.current) return;
      frames.push(frame);
      if (++count % 20 === 0) {
        update({
          analysisProgress: Math.min(
            99,
            Math.round((frame.time / (pcm.length / 16000)) * 100),
          ),
        });
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
    if (token !== generation.current) return;
    const notes = segmentMelody(frames);
    if (!notes.length) {
      update({
        phase: "error",
        error:
          "Değerlendirilebilecek net bir ses duyulmadı. Mikrofona biraz yaklaşarak yeniden söyle.",
        result: null,
      });
      return;
    }
    update({
      phase: "result",
      result: assessMelody(targets.current, notes),
      analysisProgress: 100,
      error: "",
    });
  }
  async function start(reference: readonly MelodyTarget[]) {
    await cancel();
    if (!mounted.current) return;
    const token = ++generation.current;
    targets.current = reference.map((n) => ({ ...n }));
    chunks.current = [];
    saved.current = null;
    const service = createAudioService();
    audio.current = service;
    recording.current = true;
    const totalSeconds = reference.reduce((sum, n) => sum + n.seconds, 0),
      started = performance.now();
    let readyAt = started,
      totalSamples = 0,
      rolling = new Float32Array(2048),
      lastAnalysis = 0,
      lastFrame = started,
      firstVoice: number | null = null,
      lastVoice = started,
      octaveShift: number | null = null;
    update({
      ...initial,
      phase: "requesting",
      targetMidi: reference[0]?.midi ?? null,
    });
    try {
      await service.start(
        (frame) => {
          if (token !== generation.current || !recording.current) return;
          lastFrame = performance.now();
          if (chunks.current.length && frame.sampleRate !== rate.current) {
            void fail(
              "Mikrofonun ses ayarı değişti. Kaydı yeniden başlat.",
              token,
            );
            return;
          }
          rate.current = frame.sampleRate;
          const samples = new Float32Array(frame.samples);
          chunks.current.push(samples);
          totalSamples += samples.length;
          const length = Math.round(frame.sampleRate * 0.128);
          if (rolling.length !== length) rolling = new Float32Array(length);
          if (samples.length >= length)
            rolling.set(samples.subarray(samples.length - length));
          else {
            rolling.copyWithin(0, samples.length);
            rolling.set(samples, length - samples.length);
          }
          if (lastFrame - lastAnalysis < 80) return;
          lastAnalysis = lastFrame;
          const pitch = detectPitch(
            resampleRecording(rolling, frame.sampleRate),
            16000,
          );
          const seconds = totalSamples / frame.sampleRate;
          if (pitch) {
            lastVoice = lastFrame;
            firstVoice ??= Math.max(0, seconds - 0.064);
            octaveShift ??= Math.max(
              -12,
              Math.min(
                12,
                Math.round(
                  (69 +
                    12 * Math.log2(pitch.hz / 440) -
                    (reference[0]?.midi ?? 69)) /
                    12,
                ) * 12,
              ),
            );
          }
          const elapsed =
            firstVoice === null ? 0 : Math.max(0, seconds - firstVoice);
          let end = 0,
            index = reference.findIndex((n) => {
              end += n.seconds;
              return elapsed < end;
            });
          if (index < 0) index = Math.max(0, reference.length - 1);
          update({
            phase: "recording",
            hz: pitch?.hz ?? null,
            targetIndex: index,
            targetMidi: reference[index]
              ? reference[index]!.midi + (octaveShift ?? 0)
              : null,
            elapsed,
          });
        },
        (message) => void fail(message, token),
        { continuous: true },
      );
      if (token !== generation.current) {
        await service.dispose();
        return;
      }
      readyAt = performance.now();
      lastFrame = readyAt;
      update({ phase: "recording" });
      timer.current = setInterval(() => {
        if (token !== generation.current) return;
        const now = performance.now(),
          elapsed = totalSamples / rate.current - (firstVoice ?? 0);
        if (now - lastFrame > 3000) {
          void fail("Mikrofon ses akışı kesildi. Kaydı yeniden başlat.", token);
          return;
        }
        if (firstVoice === null && now - readyAt > 12000) {
          void fail(
            "Ses duyulmadı. Hazır olduğunda kaydı yeniden başlat.",
            token,
          );
          return;
        }
        if (
          (firstVoice !== null &&
            elapsed >= totalSeconds * 0.7 &&
            now - lastVoice > 1500) ||
          totalSamples / rate.current >
            Math.min(120, Math.max(15, totalSeconds * 2 + 8))
        )
          void finish();
      }, 250);
    } catch (error) {
      await fail(
        error instanceof Error ? error.message : "Mikrofon açılamadı.",
        token,
      );
    }
  }
  async function replay() {
    if (!saved.current?.length) return;
    const token = generation.current;
    const service = (audio.current ??= createAudioService());
    update({ phase: "replaying", error: "" });
    try {
      await service.playPCM(saved.current, 16000);
      if (token === generation.current) update({ phase: "result" });
    } catch (error) {
      if (token === generation.current)
        update({
          phase: "result",
          error: error instanceof Error ? error.message : "Kayıt çalınamadı.",
        });
    }
  }
  async function stopReplay() {
    await audio.current?.stop();
    update({ phase: "result" });
  }
  useEffect(() => {
    mounted.current = true;
    const stop = () => {
      if (recording.current) void cancel();
    };
    const sub = AppState.addEventListener("change", (s) => {
      if (s !== "active" && !(s==="inactive" && phaseRef.current==="requesting")) void cancel();
    });
    const hide = () => {
      if (typeof document !== "undefined" && document.hidden) stop();
    };
    if (typeof document !== "undefined")
      document.addEventListener("visibilitychange", hide);
    return () => {
      mounted.current = false;
      generation.current++;
      recording.current = false;
      finishing.current = false;
      clearTimer();
      chunks.current = [];
      saved.current = null;
      sub.remove();
      if (typeof document !== "undefined")
        document.removeEventListener("visibilitychange", hide);
      const service = audio.current;
      audio.current = null;
      void service?.dispose().catch(() => {});
    };
  }, []);
  return {
    ...state,
    getPhase:()=>phaseRef.current,
    start,
    finish,
    cancel,
    replay,
    stopReplay,
    hasRecording: !!saved.current?.length,
    busy: ["requesting", "recording", "analysing", "replaying"].includes(
      state.phase,
    ),
  };
}
