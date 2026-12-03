import { QuestionSequence } from "../engine/questionSequence";
import { useOutputMode } from "../audio/OutputMode";
import { usesHeadphones } from "../audio/outputRoutePolicy";
import { studyGap } from "../engine/study";
import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { createAudioService } from "../audio/service";
import { detectPitch, Pitch } from "../analysis/yin";
import { noteFromHz } from "../analysis/notes";
import {
  ATTEMPT_MS,
  ANSWER_DELAY_MS,
  PRACTICE_TOLERANCE_CENTS,
  randomTarget,
  Register,
  StabilityGate,
  Track,
  Verdict,
  PitchComparisonMode,
  comparePitch,
} from "../engine/exercise";
export type Phase =
  | "idle"
  | "playing"
  | "settling"
  | "ready"
  | "requesting"
  | "listening"
  | "result"
  | "error";
export function useExercise(
  register: Register,
  onResult: (target: number, verdict: Verdict | null) => void,
  comparisonMode: PitchComparisonMode = "exact",
  track?: Track,
  custom?: {
    key: string;
    targetHz: number;
    recording?: number | string;
    chordHz?: readonly number[];
    followingTargetsHz?: readonly number[];
    skipPlayback?: boolean;
    requiredOctaveShift?: number;
    nextTargetHz?: number;
    autoListen?: boolean;
    singlePlayback?: boolean;
    separatedPlayback?: boolean;
    toleranceCents?: number;
  },
) {
  const output = useOutputMode();
  const outputRef = useRef(output);
  outputRef.current = output;
  const routeEpoch = useRef(output.epoch);
  const toleranceCents = custom?.toleranceCents ?? PRACTICE_TOLERANCE_CENTS;
  const [phase, setPhase] = useState<Phase>("idle");
  const sequence = useRef(new QuestionSequence());
  const [target, setTarget] = useState<ReturnType<typeof randomTarget> | null>(
    null,
  );
  const [pitch, setPitch] = useState<Pitch | null>(null);
  const [progress, setProgress] = useState(0);
  const [remaining, setRemaining] = useState(Math.ceil(ATTEMPT_MS / 1000));
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [error, setError] = useState("");
  const service = useRef<ReturnType<typeof createAudioService> | null>(null);
  const playback = useRef<ReturnType<typeof createAudioService> | null>(null);
  const stopping = useRef<Promise<unknown>>(Promise.resolve());
  const delay = useRef<AbortController | null>(null);
  const generation = useRef(0);
  const locked = useRef(false);
  const requestingMicrophone = useRef(false);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const resultCallback = useRef(onResult);
  resultCallback.current = onResult;
  function audio() {
    return (service.current ??= createAudioService());
  }
  function cancel() {
    generation.current++;
    delay.current?.abort();
    locked.current = false;
    clearInterval(timer.current);
    stopping.current = Promise.all([
      service.current?.stop(),
      playback.current?.stop(),
    ]).catch(() => {});
    setPitch(null);
    setProgress(0);
    setPhase("idle");
  }
  useEffect(() => {
    if (routeEpoch.current === output.epoch) return;
    routeEpoch.current = output.epoch;
    if (!locked.current) return;
    cancel();
    setError("Ses çıkışı değişti. Soruyu tekrar dinle.");
    setPhase("error");
  }, [output.epoch]);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      // iOS permission sheets temporarily make the app inactive.
      if (
        state === "background" ||
        (state === "inactive" && !requestingMicrophone.current)
      )
        cancel();
    });
    return () => {
      sub.remove();
      generation.current++;
      delay.current?.abort();
      clearInterval(timer.current);
      void service.current?.dispose().catch(() => {});
      void playback.current?.dispose().catch(() => {});
    };
  }, []);
  useEffect(() => {
    cancel();
    setTarget(
      custom
        ? { midi: noteFromHz(custom.targetHz).midi, hz: custom.targetHz }
        : null,
    );
    if (custom?.skipPlayback) setPhase("ready");
  }, [register, comparisonMode, track, custom?.key]);
  useEffect(() => {
    if (custom?.autoListen && phase === "ready" && target && !locked.current)
      void listen();
  }, [phase, target?.hz, custom?.key, custom?.autoListen]);
  async function play(next = false) {
    if (locked.current) return;
    locked.current = true;
    const token = ++generation.current;
    clearInterval(timer.current);
    setError("");
    setPitch(null);
    setProgress(0);
    setVerdict(null);
    const chosen = custom
      ? { midi: noteFromHz(custom.targetHz).midi, hz: custom.targetHz }
      : next || !target
        ? randomTarget(
            register,
            target?.midi,
            Math.random,
            track,
            sequence.current,
          )
        : target;
    setTarget(chosen);
    setPhase("playing");
    try {
      // Prepare real microphone analysis while cached question playback starts.
      locked.current = false;
      await listen(chosen, async (onStart) => {
        const player = (playback.current ??= createAudioService());
        if (custom?.separatedPlayback && custom.chordHz) {
          const playbackGeneration = generation.current;
          for (const hz of custom.chordHz) {
            if (playbackGeneration !== generation.current) return;
            await player.play(hz, undefined, { maxDuration: 1.5 });
          }
          // A guided replay is listened to in full before answering restarts.
          if (playbackGeneration === generation.current) onStart();
        } else if (custom?.singlePlayback)
          await player.play(chosen.hz, undefined, { onStart });
        else if (custom?.chordHz)
          await player.playChord(custom.chordHz, { onStart });
        else await player.play(chosen.hz, custom?.recording, { onStart });
      });
    } catch (e) {
      if (token === generation.current) {
        setError(
          e instanceof Error ? e.message : "Ses çalınamadı. Tekrar deneyin.",
        );
        setPhase("error");
      }
    } finally {
      if (token === generation.current) locked.current = false;
    }
  }
  async function listen(
    preparedTarget = target,
    question?: (onStart: () => void) => Promise<void>,
  ) {
    if (!preparedTarget || locked.current) return;
    locked.current = true;
    const token = ++generation.current;
    const waiting = new AbortController();
    delay.current?.abort();
    delay.current = waiting;
    setPitch(null);
    setProgress(0);
    setVerdict(null);
    setError("");
    setPhase("requesting");
    setRemaining(Math.ceil(ATTEMPT_MS / 1000));
    const gate = new StabilityGate(comparisonMode, toleranceCents);
    let activeTarget = preparedTarget;
    let octaveShift = custom?.requiredOctaveShift;
    let followingIndex = 0;
    const following =
      custom?.followingTargetsHz ??
      (custom?.nextTargetHz ? [custom.nextTargetHz] : []);
    let ended = false;
    let started = 0;
    let lastFrame = 0;
    let lastWrong: { verdict: Verdict; time: number } | null = null;
    const fail = (message: string) => {
      if (token !== generation.current || ended) return;
      ended = true;
      waiting.abort();
      clearInterval(timer.current);
      locked.current = false;
      void audio()
        .stop()
        .catch(() => {});
      void playback.current?.stop().catch(() => {});
      setError(message);
      setPhase("error");
      setPitch(null);
      setProgress(0);
    };
    const complete = (result: Verdict | null) => {
      if (token !== generation.current || ended) return;
      void playback.current?.stop().catch(() => {});
      if (result?.correct && followingIndex < following.length) {
        const nextHz = following[followingIndex++]!;
        const previousHz = activeTarget.hz;
        activeTarget = {
          midi: noteFromHz(nextHz).midi,
          hz: nextHz,
        };
        octaveShift = result.octaveShift;
        gate.reset();
        lastWrong = null;
        started = Date.now();
        setTarget(activeTarget);
        setPitch(null);
        setProgress(0);
        setRemaining(Math.ceil(ATTEMPT_MS / 1000));
        resultCallback.current(previousHz, result);
        return;
      }
      ended = true;
      waiting.abort();
      clearInterval(timer.current);
      locked.current = false;
      void audio()
        .stop()
        .catch(() => {});
      setVerdict(result);
      setPhase("result");
      if (!result) {
        setPitch(null);
        setProgress(0);
      }
      resultCallback.current(activeTarget.hz, result);
    };
    try {
      requestingMicrophone.current = true;
      await stopping.current;
      if (token !== generation.current || ended) return;
      // Playback does not wait for microphone startup or a repeated permission handshake.
      let playbackStartedAt = 0;
      let notifyStarted = () => {};
      const questionStarted = question
        ? new Promise<void>((resolve) => {
            const release = () => {
              waiting.signal.removeEventListener("abort", release);
              resolve();
            };
            waiting.signal.addEventListener("abort", release, { once: true });
            notifyStarted = () => {
              playbackStartedAt = performance.now();
              release();
            };
          })
        : null;
      if (question)
        void question(notifyStarted).catch((error) => {
          fail(error instanceof Error ? error.message : "Ses çalınamadı.");
        });
      await audio().start((frame) => {
        if (token !== generation.current || ended || !started) return;
        lastFrame = Date.now();
        const detected = detectPitch(frame.samples, frame.sampleRate);
        setPitch(detected);
        const compared = detected
          ? comparePitch(
              detected.hz,
              activeTarget.hz,
              comparisonMode,
              octaveShift,
              toleranceCents,
            )
          : null;
        if (!compared?.correct) {
          gate.reset();
          setProgress(0);
          lastWrong = compared ? { verdict: compared, time: lastFrame } : null;
          return;
        }
        lastWrong = null;
        const state = gate.feed(
          detected?.hz ?? null,
          lastFrame,
          activeTarget.hz,
        );
        setProgress(state.progress);
        if (state.verdict) complete(state.verdict);
      }, fail);
      if (token === generation.current && ended) await audio().stop();
      if (token !== generation.current || ended) return;
      if (questionStarted) {
        setPhase("playing");
        await questionStarted;
        if (token !== generation.current || ended) return;
        setPhase("settling");
        const currentOutput = outputRef.current;
        const route =
          currentOutput.mode === "auto"
            ? await currentOutput.refresh()
            : currentOutput.route;
        if (token !== generation.current || ended || waiting.signal.aborted)
          return;
        const waitMs = usesHeadphones(outputRef.current.mode, route)
          ? 0
          : ANSWER_DELAY_MS;
        await studyGap(
          Math.max(0, waitMs - (performance.now() - playbackStartedAt)),
          waiting.signal,
        );
        if (token !== generation.current || ended || waiting.signal.aborted)
          return;
      }
      started = Date.now();
      lastFrame = started;
      setPhase("listening");
      timer.current = setInterval(() => {
        if (Date.now() - lastFrame > 2000) {
          fail(
            "Mikrofondan ses verisi alınamıyor. Bağlantıyı kontrol edip tekrar deneyin.",
          );
          return;
        }
        const left = ATTEMPT_MS - (Date.now() - started);
        setRemaining(Math.max(0, Math.ceil(left / 1000)));
        if (Date.now() - lastFrame > 300) {
          gate.reset();
          setPitch(null);
          setProgress(0);
        }
        if (left <= 0)
          complete(
            lastWrong && Date.now() - lastWrong.time < 300
              ? lastWrong.verdict
              : null,
          );
      }, 100);
    } catch (e) {
      fail(e instanceof Error ? e.message : "Mikrofon başlatılamadı.");
    } finally {
      requestingMicrophone.current = false;
    }
  }
  return {
    phase,
    target,
    pitch,
    progress,
    remaining,
    verdict,
    error,
    play,
    listen,
    cancel,
  };
}
