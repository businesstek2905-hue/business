import { AudioFrame, MicrophoneError } from "./types";
export const continuousCaptureProcessor = `class DuyduyCapture extends AudioWorkletProcessor {
  constructor(){super();this.buffer=new Float32Array(1024);this.used=0;this.port.onmessage=e=>{if(e.data==='flush'){if(this.used)this.port.postMessage(this.buffer.slice(0,this.used));this.used=0;this.port.postMessage('flushed');}};}
  process(inputs){const input=inputs[0]&&inputs[0][0];if(input)for(let i=0;i<input.length;i++){this.buffer[this.used++]=input[i];if(this.used===this.buffer.length){this.port.postMessage(this.buffer,[this.buffer.buffer]);this.buffer=new Float32Array(1024);this.used=0;}}return true;}
}registerProcessor('duyduy-continuous-capture',DuyduyCapture);`;
const ready = new WeakMap<AudioContext, Promise<void>>();
export async function continuousCapture(
  ctx: AudioContext,
  input: MediaStreamAudioSourceNode,
  onFrame: (frame: AudioFrame) => void,
) {
  if (!ctx.audioWorklet || !globalThis.AudioWorkletNode)
    throw new MicrophoneError(
      "Bu tarayıcı ezgi kaydını desteklemiyor. Güncel Safari veya Chrome ile tekrar deneyin.",
    );
  let module = ready.get(ctx);
  if (!module) {
    const url = URL.createObjectURL(
      new Blob([continuousCaptureProcessor], { type: "text/javascript" }),
    );
    module = ctx.audioWorklet
      .addModule(url)
      .finally(() => URL.revokeObjectURL(url));
    ready.set(ctx, module);
    void module.catch(() => ready.delete(ctx));
  }
  await module;
  const node = new AudioWorkletNode(ctx, "duyduy-continuous-capture");
  const mute = ctx.createGain();
  mute.gain.value = 0;
  input.connect(node);
  node.connect(mute);
  mute.connect(ctx.destination);
  let ended = false,
    resolveFlush: (() => void) | undefined;
  node.port.onmessage = (e) => {
    if (e.data === "flushed") {
      resolveFlush?.();
      return;
    }
    if (!ended && e.data instanceof Float32Array)
      onFrame({ samples: e.data, sampleRate: ctx.sampleRate });
  };
  return {
    async stop() {
      if (ended) return;
      await new Promise<void>((resolve) => {
        const timeout = setTimeout(resolve, 200);
        resolveFlush = () => {
          clearTimeout(timeout);
          resolve();
        };
        node.port.postMessage("flush");
      });
      ended = true;
      node.port.onmessage = null;
      node.port.close();
      node.disconnect();
      mute.disconnect();
    },
  };
}
