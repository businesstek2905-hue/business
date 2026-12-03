import courseSelection from "./melodyCourseSelection.json";
import { parseSpelling } from "../analysis/notation";
import { easyMelodies, mediumMelodies, laMinor24Melodies, laMinor34Melodies } from "./easyMelodies";
import { hicazMelodies, hicazMediumMelodies } from "./hicazMelodies";
import { kurdiEasyMelodies, kurdiMediumMelodies } from "./kurdiMelodies";
export type MelodyMode = "major" | "minor" | "hicaz" | "kurdi";
export type MelodyLevel = "easy" | "medium" | "hard";
export type MelodyMeter = "24" | "34" | "44" | "58" | "68" | "78" | "98";
export type MelodyCourseSection = `course-${MelodyMode}-${MelodyLevel}` | `course-${MelodyMode}-${MelodyLevel}-${MelodyMeter}`;
export const melodyLevels = { easy: "Kolay Ezgi Tekrarı", medium: "Orta Seviye Ezgi Tekrarı", hard: "Zor Seviye Ezgi Tekrarı" };
export const melodyMeters: MelodyMeter[] = ["24", "34", "44", "68"];
export const modalMelodyMeters: MelodyMeter[] = ["24", "34", "44", "58", "68", "78", "98"];
export const courseMeters = (mode: MelodyMode) => mode === "hicaz" || mode === "kurdi" ? modalMelodyMeters : melodyMeters;

// The supplied scores are the melodic vocabulary. We repeat/reorder complete
// short cells from ONE supplied exercise, retaining its contour and familiar
// rhythmic figures. No scale-degree filler, random pitches or added ornaments.
export type MelodyNote = { midi: number; spelling: string; beats: number };
type SourceNote = { midi: number; beats: number };
type Cell = SourceNote[];
export type MelodyOrigin = { source: string; exercise: number; form: string; rhythm: number; ending?: number };
export const courseOrigins: Partial<Record<string, MelodyOrigin[]>> = {};
const roots = { major: 60, minor: 57, hicaz: 57, kurdi: 57 };
type SourceEntry = { notes: SourceNote[]; source: string; exercise: number; cellBeats: number };
const entries = (notes: SourceNote[][], source: string, start=1, cellBeats=2): SourceEntry[] => notes.map((notes,i)=>({notes,source,exercise:start+i,cellBeats}));
const majorEasySources=entries(easyMelodies,"major-original-easy");
const majorMediumSources=entries(mediumMelodies,"major-original-medium");
const minorSources=entries(laMinor24Melodies,"la-minor-original-2/4");
const hicazEasySources=entries(hicazMelodies,"hicaz-original-easy");
const hicazMediumSources=entries(hicazMediumMelodies,"hicaz-original-medium");
const kurdiEasySources=entries(kurdiEasyMelodies,"kurdi-original-easy");
const kurdiMediumSources=entries(kurdiMediumMelodies,"kurdi-original-medium");
export const suppliedMelodySources = Object.fromEntries([...majorEasySources,...majorMediumSources,...minorSources,...entries(laMinor34Melodies,"la-minor-original-3/4",1,3),...hicazEasySources,...hicazMediumSources,...kurdiEasySources,...kurdiMediumSources].map(entry=>[`${entry.source}/${entry.exercise}`,entry.notes]));
const sourceBanks = {
  major: { easy: majorEasySources, medium: [...majorEasySources.slice(16,100),...majorMediumSources.slice(0,20)], hard: majorMediumSources },
  minor: { easy: minorSources, medium: minorSources, hard: minorSources },
  hicaz: { easy: hicazEasySources, medium: [...hicazEasySources,...hicazMediumSources], hard: hicazMediumSources },
  kurdi: { easy: [...kurdiEasySources,...kurdiMediumSources], medium: [...kurdiEasySources,...kurdiMediumSources], hard: kurdiMediumSources },
};
const stablePitches = { major: [0,4,7], minor: [9,0,4], hicaz: [9,2,4], kurdi: [9,2,4] };
const pitchNames = ["Do","Do♯","Re","Re♯","Mi","Fa","Fa♯","Sol","Sol♯","La","Si♭","Si"];
function spelling(midi: number) {
  return `${pitchNames[((midi%12)+12)%12]}${Math.floor(midi/12)-1}`;
}
function splitCells(notes: SourceNote[], beats: number): Cell[] {
  const cells: Cell[] = []; let offset = 0;
  for (const note of notes) {
    let remaining = note.beats;
    while (remaining > 1e-7) {
      if (offset < 1e-7) cells.push([]);
      const duration = Math.min(remaining, beats-offset);
      cells.at(-1)!.push({midi:note.midi,beats:duration});
      offset += duration; remaining -= duration;
      if (Math.abs(offset-beats)<1e-7) offset=0;
    }
  }
  return offset < 1e-7 ? cells : [];
}
function selectPitches(cell: Cell, count: number, ending: boolean) {
  if (cell.length <= count) return cell.map(n=>n.midi);
  if (ending) return cell.slice(-count).map(n=>n.midi);
  const notes=cell.map(n=>n.midi);
  // Remove repeated returns before removing a characteristic tone. Uniform
  // subsampling of A–Bb–A–Bb, for example, would incorrectly erase every Bb.
  while(notes.length>count){
    const frequency=new Map<number,number>();for(const midi of notes)frequency.set(midi,(frequency.get(midi)??0)+1);
    let remove=1,best=Infinity;
    for(let i=1;i<notes.length-1;i++){
      const repeated=(frequency.get(notes[i]!)??0)>1;
      const cost=(repeated?0:10)+(notes[i]===notes[0]?-2:0)-Math.abs(notes[i]!-notes[0]!)*.01;
      if(cost<best){best=cost;remove=i;}
    }
    notes.splice(remove,1);
  }
  return notes;
}
function sourceRhythm(cell: Cell, level: MelodyLevel) {
  if (level === "hard" && cell.length <= 5 && cell.every(n=>[.25,.5,.75,1,1.5,2,3].some(v=>Math.abs(v-n.beats)<1e-7))) return cell.map(n=>n.beats);
  if (cell.length <= 4 && cell.every(n=>n.beats>=.5 && [.5,1,1.5,2,3].includes(n.beats))) return cell.map(n=>n.beats);
  return undefined;
}
function rhythmFor(length: number, count: number, level: MelodyLevel, variant: number, ending: boolean): number[] {
  if (length===1) return count===1?[1]:[.5,.5];
  if (length===1.5) return count===1?[1.5]:count===2?(ending?[.5,1]:variant%2?[1,.5]:[.5,1]):count===3?[.5,.5,.5]:[.5,.25,.25,.5];
  if (length===3) return count===1?[3]:count===2?(ending?[1,2]:variant%2?[2,1]:[1,2]):count===3?(ending?[.5,.5,2]:[1,1,1]):count===4?(variant%2?[1,.5,.5,1]:[.5,.5,1,1]):[.5,.5,.5,.5,1];
  if(count===1)return [2];
  if(count===2)return [1,1];
  if(count===3)return ending?[.5,.5,1]:variant%2?[1,.5,.5]:[.5,.5,1];
  if(count===4)return level!=="easy"&&variant%3===2?[.5,.25,.25,1]:[.5,.5,.5,.5];
  return [.5,.25,.25,.5,.5];
}
export const meterGroups = (meter: MelodyMeter) => meter === "58" ? [1,1.5] : meter === "78" ? [1,1,1.5] : meter === "98" ? [1,1,1,1.5] : meter === "68" ? [1.5,1.5] : Array(Number(meter[0])).fill(1) as number[];
const unitLength = (meter: MelodyMeter, part: number) => meter === "34" ? 3 : meter === "58" ? part%2?1.5:1 : meter === "78" ? part%2?1.5:2 : meter === "98" ? part%2?1.5:3 : meter === "68" ? 1.5 : 2;
function adaptCell(cell: Cell, length: number, sourceLength: number, level: MelodyLevel, variant: number, ending: boolean) {
  if (ending && variant % 3 === 2) return [{midi:cell.at(-1)!.midi,beats:length}];
  const limit = ending ? (length===1.5?2:3) : length===1?2:length===1.5?(level==="hard"?4:3):level==="hard"?5:4;
  const count = Math.min(cell.length,limit);
  const pitches = selectPitches(cell,count,ending);
  const retained = sourceRhythm(cell,level);
  const preserve = length===sourceLength && retained && cell.length===count && (!ending || retained.at(-1)!>=1);
  const rhythm = preserve ? retained : rhythmFor(length,count,level,variant,ending);
  return pitches.map((midi,i)=>({midi,beats:rhythm[i]!}));
}
const forms = [
  {name:"A–B–A–D", cells:[0,1,0,3]},
  {name:"A–A–B–D", cells:[0,0,1,3]},
  {name:"A–B–C–D", cells:[0,1,2,3]},
  {name:"A–C–A–D", cells:[0,2,0,3]},
  {name:"A–A–C–D", cells:[0,0,2,3]},
  {name:"A–C–B–D", cells:[0,2,1,3]},
  {name:"A–C–C–D", cells:[0,2,2,3]},
  {name:"A–B–B–D", cells:[0,1,1,3]},
];
export type MelodyCandidate = {notes:MelodyNote[];origin:MelodyOrigin;order:number};
export function getMelodyCandidates(mode: MelodyMode, level: MelodyLevel, meter: MelodyMeter): MelodyCandidate[] {
  const root=roots[mode];
  const nativeThree = mode==="minor" && meter==="34";
  const bank = nativeThree ? [...entries(laMinor34Melodies,"la-minor-original-3/4",1,3),...minorSources] : sourceBanks[mode][level];
  const candidates: MelodyCandidate[]=[];
  const seen=new Set<string>();
  bank.forEach((entry, order) => {
    const original=entry.notes,sourceLength=entry.cellBeats;
    const shift=mode==="hicaz"||mode==="kurdi"?-12:0;
    const source=original.map(n=>({midi:n.midi+shift,beats:n.beats}));
    const low=Math.min(...source.map(n=>n.midi)),high=Math.max(...source.map(n=>n.midi));
    const allowedClasses=mode==="major"?[0,2,4,5,7,9,11]:mode==="minor"?[0,2,4,5,6,7,8,9,11]:mode==="hicaz"?[1,2,4,5,7,9,10]:[0,2,4,5,7,9,10];
    if(source.some(n=>!allowedClasses.includes(n.midi%12)))return;
    if(low<root-(level==="easy"?0:2)||high>root+(mode==="minor"&&nativeThree?19:12))return;
    if(high-low>(level==="easy"?7:12))return;
    let cells=splitCells(source,sourceLength);
    if(cells.length<2)return;
    if(cells.length===2)cells=[cells[0]!,cells[1]!,cells[0]!,cells[1]!];
    else cells=cells.slice(0,4);
    // Keep the supplied cadence when stable; otherwise resolve its last note to
    // the same tonic used in the supplied collection, without a new ornamental run.
    cells=cells.map(c=>c.map(n=>({...n})));
    const last=cells[3]!.at(-1)!;
    if(!stablePitches[mode].includes(last.midi%12))last.midi=root+12*Math.round((last.midi-root)/12);
    for(let rhythm=0;rhythm<3;rhythm++)for(const form of forms){
      if(form.cells.slice(0,3).filter(cell=>cells[cell]!.length===1).length>1)continue;
      const baseRaw=form.cells.flatMap((cell,part)=>adaptCell(cells[cell]!,unitLength(meter,part),sourceLength,level,rhythm+part,part===3));
      const cadenceTargets=[...new Set([baseRaw.at(-1)!.midi,...source.map(n=>n.midi).filter(midi=>stablePitches[mode].includes(midi%12))])];
      for(const ending of cadenceTargets){
      const raw=baseRaw.map((n,i)=>i===baseRaw.length-1?{...n,midi:ending}:n);
      if(level==="easy" && Math.max(...raw.map(n=>n.midi))-Math.min(...raw.map(n=>n.midi))>7)continue;
      if(level!=="hard" && raw.slice(1).some((n,i)=>Math.abs(parseSpelling(spelling(n.midi)).step-parseSpelling(spelling(raw[i]!.midi)).step)>2))continue;
      const maxLeap=Math.max(...raw.slice(1).map((n,i)=>Math.abs(n.midi-raw[i]!.midi)));
      if(maxLeap>(level==="easy"?5:7))continue;
      if(raw.length===source.length && raw.every((n,i)=>n.midi===source[i]!.midi && Math.abs(n.beats-source[i]!.beats)<1e-7))continue;
      const notes=raw.map(n=>({...n,spelling:spelling(n.midi)}));
      const key=JSON.stringify(notes);if(seen.has(key))continue;seen.add(key);
      candidates.push({notes,origin:{source:entry.source,exercise:entry.exercise,form:form.name,rhythm,...(ending===baseRaw.at(-1)!.midi?{}:{ending})},order});
      }
    }
  });
  // Candidate order follows the supplied teaching material. Global selection is
  // generated offline with one owner per musical identity and bounded reuse of sources.
  candidates.sort((a,b)=>a.order-b.order);
  return candidates;
}
export function makeMelodyCourse(mode: MelodyMode, level: MelodyLevel, meter: MelodyMeter): MelodyNote[][] {
  const key=`${mode}-${level}-${meter}`;
  const candidates=getMelodyCandidates(mode,level,meter);
  const indices=(courseSelection as Record<string,number[]>)[key];
  if(!indices || indices.length!==40)throw Error(`Missing globally unique selection: ${key}`);
  const selected=indices.map(index=>{
    const candidate=candidates[index];
    if(!candidate)throw Error(`Invalid selected phrase: ${key}/${index}`);
    return candidate;
  });
  courseOrigins[key]=selected.map(c=>c.origin);
  return selected.map(c=>c.notes);
}
// Keep supplied modal exercises in their teaching level alongside the practice library.
export function displayedCourseMelodies(mode: MelodyMode, level: MelodyLevel, code: MelodyMeter) {
  const generated = courses[`${mode}-${level}-${code}`];
  if ((mode !== "hicaz" && mode !== "kurdi") || code !== "24" || level === "hard") return generated;
  const supplied = mode === "hicaz"
    ? level === "easy" ? hicazMelodies : hicazMediumMelodies
    : level === "easy" ? kurdiEasyMelodies : kurdiMediumMelodies;
  return [...generated, ...supplied.map(notes => notes.map(note => ({
    ...note, midi: note.midi - 12,
    spelling: note.spelling.replace(/(\d+)$/, octave => String(Number(octave) - 1)),
  })))];
}
export function readMelodyCourse(section: string | null) {
  const match = /^course-(major|minor|hicaz|kurdi)-(easy|medium|hard)(?:-(24|34|44|58|68|78|98))?$/.exec(section ?? "");
  if (!match) return undefined;
  if (match[3] && !courseMeters(match[1] as MelodyMode).includes(match[3] as MelodyMeter)) return undefined;
  const mode = match[1] as MelodyMode, level = match[2] as MelodyLevel, code = match[3] as MelodyMeter | undefined;
  const numerator = code ? Number(code[0]) : 2;
  const denominator = code?.endsWith("8") ? 8 : 4;
  return { mode, level, code, numerator, denominator, bars: code === "24" || code === "34" ? 4 : 2, bpm: level === "hard" ? 48 : level === "medium" ? 54 : 60,
    title: `${mode === "major" ? "Majör" : mode === "minor" ? "Minör" : mode === "hicaz" ? "Hicaz" : "Kürdi"} · ${melodyLevels[level]}`, parent: `course-${mode}-${level}` as MelodyCourseSection,
    melodies: code ? displayedCourseMelodies(mode, level, code) : undefined };
}
export const courses = Object.fromEntries((["major","minor","hicaz","kurdi"] as const).flatMap(mode => (["easy","medium","hard"] as const).flatMap(level => courseMeters(mode).map(meter => [`${mode}-${level}-${meter}`,makeMelodyCourse(mode,level,meter)])))) as Record<`${MelodyMode}-${MelodyLevel}-${MelodyMeter}`, MelodyNote[][]>;
