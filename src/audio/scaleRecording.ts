import { midiToHz, noteFromHz } from "../analysis/notes";

export function scaleRecordingHz(hz: number) {
  const midi = noteFromHz(hz).midi;
  return midiToHz(Math.max(57, Math.min(76, midi)));
}

type SampleBuffer = {
  length: number;
  sampleRate: number;
  numberOfChannels: number;
  getChannelData: (channel: number) => Float32Array;
};

export function tuneScaleRecording<B extends SampleBuffer>(
  buffer: B,
  hz: number,
  create: (channels: number, length: number, sampleRate: number) => B,
): B {
  const ratio = hz / scaleRecordingHz(hz);
  if (Math.abs(ratio - 1) < 1e-7) return buffer;
  const result = create(buffer.numberOfChannels, Math.ceil(buffer.length / ratio), buffer.sampleRate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const input = buffer.getChannelData(channel);
    const output = result.getChannelData(channel);
    for (let i = 0; i < output.length; i++) {
      const at = i * ratio;
      const left = Math.floor(at);
      const fraction = at - left;
      output[i] = (input[left] ?? 0) * (1 - fraction) + (input[left + 1] ?? input[left] ?? 0) * fraction;
    }
  }
  return result;
}
