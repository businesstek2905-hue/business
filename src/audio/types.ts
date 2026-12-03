import type { ScalePlaybackOptions } from "./scaleSequence";
export type AudioFrame = { samples: Float32Array; sampleRate: number };
export type PlaybackOptions = {
  scheduledAt?: number;
  maxDuration?: number;
  minDuration?: number;
  releaseSeconds?: number;
  tailSeconds?: number;
  onDuration?: (seconds: number) => void;
  onStart?: () => void;
};
export interface AudioService {
  playScale(
    hz: readonly number[],
    options: ScalePlaybackOptions,
  ): Promise<void>;
  playPCM(samples: Float32Array, sampleRate: number): Promise<void>;
  playChord(hz: readonly number[], options?: PlaybackOptions): Promise<void>;
  play(
    hz: number,
    recording?: number | string,
    options?: PlaybackOptions,
  ): Promise<void>;
  start(
    onFrame: (frame: AudioFrame) => void,
    onError: (message: string) => void,
    options?: { continuous?: boolean },
  ): Promise<void>;
  stop(): Promise<void>;
  dispose(): Promise<void>;
}
export class MicrophoneError extends Error {
  constructor(
    message: string,
    public permissionDenied = false,
  ) {
    super(message);
  }
}
