import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {continuousCaptureProcessor} from "../src/audio/continuousCapture.web";
import {joinRecording} from "../src/audio/melodyRecording";
import {segmentMelody} from "../src/analysis/melodyAssessment";
import {midiToHz} from "../src/analysis/notes";

test("worklet records every PCM sample once and flushes the partial final packet",()=>{
 let Processor:any;const messages:any[]=[];
 class Base {port={postMessage:(data:any)=>messages.push(data),onmessage:null as any};}
 vm.runInNewContext(continuousCaptureProcessor,{AudioWorkletProcessor:Base,Float32Array,registerProcessor:(_name:string,type:any)=>{Processor=type;}});
 const recorder=new Processor();
 for(let block=0;block<20;block++){const samples=Float32Array.from({length:128},(_,i)=>block*128+i);assert.equal(recorder.process([[samples]]),true);}
 recorder.port.onmessage({data:"flush"});assert.equal(messages.at(-1),"flushed");
 const joined=joinRecording(messages.filter(m=>m instanceof Float32Array));assert.equal(joined.length,2560);
 for(let i=0;i<joined.length;i++)assert.equal(joined[i],i);
});
test("vibrato does not create repeated notes, but a syllable amplitude dip does",()=>{
 const stable=Array.from({length:100},(_,i)=>({time:i*.016,hz:midiToHz(60+.25*Math.sin(i*.5)),rms:.1}));
 assert.equal(segmentMelody(stable).length,1);
 const syllables=stable.map((f,i)=>i>=30&&i<=33?{...f,rms:.02}:f);
 assert.equal(segmentMelody(syllables).length,2);
});
