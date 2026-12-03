import { melodyIdentity } from "../src/engine/melodyIdentity";
import { parseSpelling } from "../src/analysis/notation";
import assert from "node:assert/strict";
import test from "node:test";
import { courses, courseOrigins, suppliedMelodySources, readMelodyCourse } from "../src/engine/melodyCurriculum";
import { staffPosition } from "../src/analysis/staff";

test("all 66 melody collections contain forty distinct, metrically complete phrases", () => {
  assert.equal(Object.keys(courses).length, 66);
  for (const [key, melodies] of Object.entries(courses)) {
    const course = readMelodyCourse(`course-${key}`)!;
    const beatsPerBar = course.numerator * 4 / course.denominator;
    assert.equal(melodies.length, 40, key);
    assert.equal(new Set(melodies.map(notes => JSON.stringify(notes))).size, 40, `${key}: duplicates`);
    for (const [index, notes] of melodies.entries()) {
      let beat = 0;
      for (const note of notes) {
        assert.ok([.25,1/3,.5,.75,1,1.5,2,3].some(value => Math.abs(value - note.beats) < 1e-7), `${key}: unsupported notation duration ${note.beats}`);
        staffPosition(note.midi, note.spelling); // Written spelling must agree with playback.
        const bar = Math.floor((beat + 1e-7) / beatsPerBar);
        assert.ok(beat + note.beats <= (bar + 1) * beatsPerBar + 1e-7, `${key}/${index + 1}: note crosses bar`);
        beat += note.beats;
      }
      assert.ok(Math.abs(beat - course.bars * beatsPerBar) < 1e-7, `${key}/${index + 1}: length`);
      const mode=key.split("-")[0]!;
      const endings = mode === "major" ? [0,4,7] : mode === "minor" ? [9,0,4] : [9,2,4];
      assert.ok(endings.includes(notes.at(-1)!.midi % 12), `${key}/${index + 1}: stable ending`);
      assert.ok(notes.slice(1).every((note,i)=>Math.abs(note.midi-notes[i]!.midi)<=(key.includes("-easy-")?5:7)), `${key}: bounded melodic leaps`);
      assert.ok(notes.at(-1)!.beats >= 1, `${key}/${index + 1}: sustained close`);
      if(!key.includes("-hard-"))assert.ok(notes.slice(1).every((note,i)=>Math.abs(parseSpelling(note.spelling).step-parseSpelling(notes[i]!.spelling).step)<=2), `${key}/${index+1}: no fourth or larger jump`);
      if(key.includes("-easy-")) {
        assert.ok(notes.every(n=>n.beats>=.5), `${key}: no sixteenths in easy sets`);
        assert.ok(Math.max(...notes.map(n=>n.midi))-Math.min(...notes.map(n=>n.midi))<=7);
      }
      assert.ok(notes.every(n=>Math.abs(n.beats-1/3)>1e-7), `${key}: no added triplet figures`);
      assert.equal(courseOrigins[key]?.length,40);
      const origin=courseOrigins[key]![index]!;
      const original=suppliedMelodySources[`${origin.source}/${origin.exercise}`];
      assert.ok(original, `${key}: traceable supplied exercise`);
      assert.ok(notes.length!==original.length || notes.some((note,i)=>note.midi!==original[i]!.midi+(mode==="hicaz"||mode==="kurdi"?-12:0) || Math.abs(note.beats-original[i]!.beats)>1e-7), `${key}: an adaptation, not a duplicate of the source score`);
      const transpose=mode==="hicaz"||mode==="kurdi"?-12:0;
      assert.ok(notes.slice(0,-1).every(note=>original.some(source=>source.midi+transpose===note.midi)), `${key}: pitches come from the supplied phrase`);
    }
  }
});
test("course navigation distinguishes level menus and playable meter collections", () => {
  assert.equal(readMelodyCourse("course-minor-medium")?.melodies, undefined);
  assert.equal(readMelodyCourse("course-minor-medium-68")?.melodies?.length, 40);
  assert.equal(readMelodyCourse("course-major-hard-24")?.bpm, 48);
  assert.equal(readMelodyCourse("hicazEasy"), undefined);
});

test("all 2640 new phrases are globally unique, including transposed or uniformly retimed copies",()=>{
  const seen=new Map<string,string>();
  const originals=new Set(Object.values(suppliedMelodySources).map(melodyIdentity));
  let total=0;
  for(const [key,notesList]of Object.entries(courses)){
    const sources=new Map<string,number>();
    notesList.forEach((notes,index)=>{
      const identity=melodyIdentity(notes),label=`${key}/${index+1}`;
      assert.equal(seen.has(identity),false,`${label} repeats ${seen.get(identity)}`);
      assert.equal(originals.has(identity),false,`${label} repeats supplied material`);
      seen.set(identity,label);total++;
      const origin=courseOrigins[key]![index]!;const source=`${origin.source}/${origin.exercise}`;
      sources.set(source,(sources.get(source)??0)+1);
    });
    assert.ok(Math.max(...sources.values())<=5,`${key}: too many variants from one source`);
  }
  assert.equal(total,2640);assert.equal(seen.size,2640);
});
test("identity ignores titles, meter, octave/tonal transposition and uniform rhythmic scaling",()=>{
  const a=[{midi:60,beats:.5},{midi:62,beats:.5},{midi:60,beats:1}];
  assert.equal(melodyIdentity(a),melodyIdentity(a.map(n=>({midi:n.midi+7,beats:n.beats*2}))));
  assert.notEqual(melodyIdentity(a),melodyIdentity([{midi:60,beats:.5},{midi:64,beats:.5},{midi:60,beats:1}]));
});
