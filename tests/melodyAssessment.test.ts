import test from "node:test";
import assert from "node:assert/strict";
import {assessMelody,segmentMelody,melodyPitchFrames,MelodyPitchFrame} from "../src/analysis/melodyAssessment";
import {midiToHz} from "../src/analysis/notes";
import {joinRecording,resampleRecording} from "../src/audio/melodyRecording";
const target=[60,62,64,62,60].map(midi=>({midi,seconds:.5}));
const sung=(notes:number[],durations=notes.map(()=>.5),delay=0)=>{let time=delay;return notes.map((midi,i)=>{const start=time;time+=durations[i]!;return {midi,start,end:time};});};
test("correct melody passes; preparation delay does not alter rhythm",()=>{
 const result=assessMelody(target,sung([60,62,64,62,60],undefined,3));assert.equal(result.pitchScore,100);assert.equal(result.rhythmScore,100);assert.equal(result.passed,true);
});
test("missing/extra notes do not shift every following pitch comparison",()=>{
 const omitted=assessMelody(target,sung([60,62,62,60]));assert.equal(omitted.missing,1);assert.equal(omitted.pitchScore,80);assert.equal(omitted.passed,false);
 const extra=assessMelody(target,sung([60,62,65,64,62,60]));assert.equal(extra.extra,1);assert.ok(extra.pitchScore<100);assert.equal(extra.passed,false);
});
test("whole-melody octave shift is allowed; one isolated octave mistake is not",()=>{
 assert.equal(assessMelody(target,sung([72,74,76,74,72])).octaveShift,12);assert.equal(assessMelody(target,sung([72,74,76,74,72])).passed,true);
 assert.equal(assessMelody(target,sung([60,62,76,62,60])).notes[2]!.pitchCorrect,false);
});
test("correct notes with wrong durations fail rhythm; last-note hold is measured",()=>{
 const wrong=assessMelody(target,sung([60,62,64,62,60],[1,1,1,1,.1]));assert.equal(wrong.pitchScore,100);assert.ok(wrong.rhythmScore<50);assert.equal(wrong.passed,false);
 const held=assessMelody([{midi:60,seconds:1}],sung([60],[.15]));assert.equal(held.notes[0]!.rhythmCorrect,false);
});
test("silence/noise or one held note cannot pass a full melody",()=>{
 assert.equal(assessMelody(target,[]).pitchScore,0);assert.equal(assessMelody(target,[{midi:60,start:0,end:2.5}]).passed,false);
 assert.deepEqual(segmentMelody(Array.from({length:100},(_,i)=>({time:i*.016,hz:null,rms:.001}))),[]);
});
test("same pitch with a separate syllable is two notes; continuous tone stays one",()=>{
 const frames:MelodyPitchFrame[]=Array.from({length:100},(_,i)=>({time:i*.016,hz:midiToHz(60),rms:.1}));
 assert.equal(segmentMelody(frames).length,1);
 const repeated=frames.map((f,i)=>i>=28&&i<=32?{...f,hz:null,rms:.001}:f);
 assert.equal(segmentMelody(repeated).length,2);
});
test("detuning is measured in cents, not just rounded note names",()=>{
 const good=assessMelody([{midi:60,seconds:1}],[{midi:60.3,start:0,end:1}]);assert.equal(good.pitchScore,100);
 const sharp=assessMelody([{midi:60,seconds:1}],[{midi:60.6,start:0,end:1}]);assert.equal(sharp.pitchScore,0);assert.ok(Math.abs(sharp.notes[0]!.cents!-60)<1e-7);
});
test("actual PCM recording is segmented and graded, including repeated notes",()=>{
 const rate=16000,sequence=[60,60,62,64];const pcm=new Float32Array(rate*3);
 sequence.forEach((note,i)=>{const start=Math.round((.3+i*.6)*rate),duration=.5*rate;for(let n=0;n<duration;n++){const envelope=Math.min(1,n/160,(duration-n)/160);pcm[start+n]=.16*envelope*Math.sin(2*Math.PI*midiToHz(note)*n/rate);}});
 const frames=[...melodyPitchFrames(pcm,rate)],notes=segmentMelody(frames);
 assert.equal(notes.length,4);assert.deepEqual(notes.map(n=>Math.round(n.midi)),sequence);
 const result=assessMelody(sequence.map(midi=>({midi,seconds:.6})),notes);assert.equal(result.pitchScore,100);assert.equal(result.rhythmScore,100);
});
test("resampling and chunk joining preserve recording time and content",()=>{
 const joined=joinRecording([new Float32Array([1,2]),new Float32Array([3])]);assert.deepEqual([...joined],[1,2,3]);
 const original=new Float32Array(48000);for(let i=0;i<original.length;i++)original[i]=Math.sin(2*Math.PI*220*i/48000);
 const reduced=resampleRecording(original,48000);assert.equal(reduced.length,16000);assert.ok(Math.abs(reduced[100]!-Math.sin(2*Math.PI*220*100/16000))<1e-6);
});
