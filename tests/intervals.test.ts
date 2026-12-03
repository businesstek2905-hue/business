import { test } from "node:test";
import assert from "node:assert/strict";
import {
  minorSecondPairs,
  intervalPairsForTrack,
  chooseInterval,
} from "../src/engine/intervals";
import { comparePitch, StabilityGate } from "../src/engine/exercise";
import { midiToHz } from "../src/analysis/notes";
test("k2 kayıtları yalnızca yüklenen 18 yarım ses çiftini içerir", () => {
  assert.equal(minorSecondPairs.length, 18);
  assert.equal(new Set(minorSecondPairs.map((p) => p.id)).size, 18);
  for (const p of minorSecondPairs) assert.equal(p.midis[1] - p.midis[0], 1);
  assert.equal(
    minorSecondPairs.some((p) => p.midis[0] === 67),
    false,
  );
  assert.deepEqual(
    minorSecondPairs.find((p) => p.id === "k2-59")?.midis,
    [59, 60],
  );
});
test("lise için iki nota da Do4–Do5 içinde kalır; diğer alanlar tüm 18 kaydı kullanır", () => {
  const school = intervalPairsForTrack("lise");
  assert.equal(school.length, 11);
  for (const p of school) assert.ok(p.midis[0] >= 60 && p.midis[1] <= 72);
  for (const track of ["ogretmenlik", "konservatuvar"] as const)
    assert.equal(intervalPairsForTrack(track).length, 18);
  assert.notEqual(chooseInterval("lise", "k2-60", () => 0).id, "k2-60");
});
test("iki ses aynı oktav kaymasıyla söylenmelidir", () => {
  const first = comparePitch(midiToHz(48), midiToHz(60), "one-octave");
  assert.equal(first.correct, true);
  assert.equal(
    comparePitch(midiToHz(49), midiToHz(61), "one-octave", first.octaveShift)
      .correct,
    true,
  );
  assert.equal(
    comparePitch(midiToHz(61), midiToHz(61), "one-octave", first.octaveShift)
      .correct,
    false,
  );
  assert.equal(
    comparePitch(midiToHz(60), midiToHz(61), "one-octave", 0).correct,
    false,
  );
});
test("ilk notayı uzatmak ikinci notanın doğru yanıtı sayılmaz", () => {
  const gate = new StabilityGate("one-octave");
  let result;
  for (let t = 0; t <= 1280; t += 128)
    result = gate.feed(midiToHz(60), t, midiToHz(61));
  assert.equal(result?.verdict?.correct, false);
});

test("B2 kayıtlarında tam ses aralığı, oktav sınırı ve kayıt seçimi korunur", async () => {
  const { majorSecondPairs } = await import("../src/engine/intervals");
  assert.equal(majorSecondPairs.length, 17);
  assert.equal(new Set(majorSecondPairs.map(p => p.id)).size, 17);
  for (const pair of majorSecondPairs) {
    assert.equal(pair.midis[1] - pair.midis[0], 2);
    assert.ok(pair.id.startsWith("B2-"));
  }
  assert.deepEqual(majorSecondPairs.find(p => p.id === "B2-59")?.midis, [59, 61]);
  assert.equal(majorSecondPairs.some(p => p.midis[0] === 71), false);
  const school = intervalPairsForTrack("lise", "B2");
  assert.equal(school.length, 11);
  assert.ok(school.every(p => p.midis[0] >= 60 && p.midis[1] <= 72));
  for (const track of ["ogretmenlik", "konservatuvar"] as const)
    assert.equal(intervalPairsForTrack(track, "B2").length, 17);
  assert.equal(chooseInterval("lise", "B2-60", () => 0, "B2").id, "B2-61");
  const first = comparePitch(midiToHz(48), midiToHz(60), "one-octave");
  assert.equal(comparePitch(midiToHz(50), midiToHz(62), "one-octave", first.octaveShift).correct, true);
  assert.equal(comparePitch(midiToHz(49), midiToHz(62), "one-octave", first.octaveShift).correct, false);
});

test("k3 doğrulanan 15 küçük üçlü kaydını ve lise için 8 uygun çifti kullanır", async () => {
  const { minorThirdPairs, intervalLabelForId } = await import("../src/engine/intervals");
  assert.equal(minorThirdPairs.length, 15);
  assert.equal(new Set(minorThirdPairs.map(p => p.id)).size, 15);
  assert.ok(minorThirdPairs.every(p => p.midis[1] - p.midis[0] === 3));
  assert.equal(minorThirdPairs.some(p => p.midis[0] === 68), false);
  assert.equal(minorThirdPairs.some(p => p.id === "k3-61"), false);
  assert.deepEqual(minorThirdPairs.find(p => p.id === "k3-58")?.midis, [58,61]);
  const school = intervalPairsForTrack("lise", "k3");
  assert.equal(school.length, 8);
  assert.ok(school.every(p => p.midis[0] >= 60 && p.midis[1] <= 72));
  for (const track of ["ogretmenlik", "konservatuvar"] as const)
    assert.equal(intervalPairsForTrack(track, "k3").length, 15);
  assert.equal(chooseInterval("lise", "k3-60", () => 0, "k3").id, "k3-62");
  assert.equal(intervalLabelForId("k3-60"), "k3’lü");
  assert.equal(intervalLabelForId("B2-60"), "B2’li");
  assert.equal(intervalLabelForId("k2-60"), "k2’li");
  assert.equal(intervalLabelForId(), "k2’li");
  const first = comparePitch(midiToHz(48), midiToHz(60), "one-octave");
  assert.equal(comparePitch(midiToHz(51), midiToHz(63), "one-octave", first.octaveShift).correct,true);
  assert.equal(comparePitch(midiToHz(50), midiToHz(63), "one-octave", first.octaveShift).correct,false);
});

test("B3 kayıtlarının tümü büyük üçlüdür ve lise Do4–Do5 sınırını korur", async () => {
  const { majorThirdPairs, intervalLabelForId } = await import("../src/engine/intervals");
  assert.equal(majorThirdPairs.length, 16);
  assert.equal(new Set(majorThirdPairs.map(p => p.id)).size, 16);
  assert.ok(majorThirdPairs.every(p => p.midis[1] - p.midis[0] === 4));
  assert.deepEqual(majorThirdPairs.find(p => p.id === "B3-57")?.midis,[57,61]);
  assert.deepEqual(majorThirdPairs.find(p => p.id === "B3-68")?.midis,[68,72]);
  const school = intervalPairsForTrack("lise", "B3");
  assert.equal(school.length,9);
  assert.ok(school.every(p => p.midis[0] >= 60 && p.midis[1] <= 72));
  for (const track of ["ogretmenlik", "konservatuvar"] as const)
    assert.equal(intervalPairsForTrack(track,"B3").length,16);
  assert.equal(chooseInterval("lise","B3-60",()=>0,"B3").id,"B3-61");
  assert.equal(intervalLabelForId("B3-60"),"B3’lü");
  const first = comparePitch(midiToHz(48),midiToHz(60),"one-octave");
  assert.equal(comparePitch(midiToHz(52),midiToHz(64),"one-octave",first.octaveShift).correct,true);
  assert.equal(comparePitch(midiToHz(51),midiToHz(64),"one-octave",first.octaveShift).correct,false);
});

test("T4 tam dörtlü kayıtları ve lise Do4–Do5 sınırı", async () => {
  const { perfectFourthPairs, intervalLabelForId } = await import("../src/engine/intervals");
  assert.equal(perfectFourthPairs.length,15);
  assert.equal(new Set(perfectFourthPairs.map(p=>p.id)).size,15);
  assert.ok(perfectFourthPairs.every(p=>p.midis[1]-p.midis[0]===5));
  assert.deepEqual(perfectFourthPairs.find(p=>p.id==='T4-57')?.midis,[57,62]);
  assert.deepEqual(perfectFourthPairs.find(p=>p.id==='T4-67')?.midis,[67,72]);
  const school=intervalPairsForTrack('lise','T4');
  assert.equal(school.length,8);
  assert.ok(school.every(p=>p.midis[0]>=60&&p.midis[1]<=72));
  for(const track of ['ogretmenlik','konservatuvar'] as const)
    assert.equal(intervalPairsForTrack(track,'T4').length,15);
  assert.equal(chooseInterval('lise','T4-60',()=>0,'T4').id,'T4-61');
  assert.equal(intervalLabelForId('T4-60'),'T4’lü');
  const first=comparePitch(midiToHz(48),midiToHz(60),'one-octave');
  assert.equal(comparePitch(midiToHz(53),midiToHz(65),'one-octave',first.octaveShift).correct,true);
  assert.equal(comparePitch(midiToHz(52),midiToHz(65),'one-octave',first.octaveShift).correct,false);
});

test("Triton kayıtları altı yarım sestir ve lise Do4–Do5 sınırını korur", async () => {
  const { tritonePairs, intervalLabelForId }=await import('../src/engine/intervals');
  assert.equal(tritonePairs.length,14);
  assert.equal(new Set(tritonePairs.map(p=>p.id)).size,14);
  assert.ok(tritonePairs.every(p=>p.midis[1]-p.midis[0]===6));
  assert.deepEqual(tritonePairs.find(p=>p.id==='triton-57')?.midis,[57,63]);
  assert.deepEqual(tritonePairs.find(p=>p.id==='triton-66')?.midis,[66,72]);
  const school=intervalPairsForTrack('lise','triton');
  assert.equal(school.length,7);
  assert.ok(school.every(p=>p.midis[0]>=60&&p.midis[1]<=72));
  for(const track of ['ogretmenlik','konservatuvar'] as const)
    assert.equal(intervalPairsForTrack(track,'triton').length,14);
  assert.equal(chooseInterval('lise','triton-60',()=>0,'triton').id,'triton-61');
  assert.equal(intervalLabelForId('triton-60'),'Triton');
  const first=comparePitch(midiToHz(48),midiToHz(60),'one-octave');
  assert.equal(comparePitch(midiToHz(54),midiToHz(66),'one-octave',first.octaveShift).correct,true);
  assert.equal(comparePitch(midiToHz(53),midiToHz(66),'one-octave',first.octaveShift).correct,false);
});

test("T5 tam beşli kayıtları ve lise Do4–Do5 sınırı", async () => {
  const { perfectFifthPairs, intervalLabelForId }=await import('../src/engine/intervals');
  assert.equal(perfectFifthPairs.length,13);
  assert.equal(new Set(perfectFifthPairs.map(p=>p.id)).size,13);
  assert.ok(perfectFifthPairs.every(p=>p.midis[1]-p.midis[0]===7));
  assert.deepEqual(perfectFifthPairs.find(p=>p.id==='T5-57')?.midis,[57,64]);
  assert.deepEqual(perfectFifthPairs.find(p=>p.id==='T5-65')?.midis,[65,72]);
  const school=intervalPairsForTrack('lise','T5');
  assert.equal(school.length,6);
  assert.ok(school.every(p=>p.midis[0]>=60&&p.midis[1]<=72));
  for(const track of ['ogretmenlik','konservatuvar'] as const)
    assert.equal(intervalPairsForTrack(track,'T5').length,13);
  assert.equal(chooseInterval('lise','T5-60',()=>0,'T5').id,'T5-61');
  assert.equal(intervalLabelForId('T5-60'),'T5’li');
  const first=comparePitch(midiToHz(48),midiToHz(60),'one-octave');
  assert.equal(comparePitch(midiToHz(55),midiToHz(67),'one-octave',first.octaveShift).correct,true);
  assert.equal(comparePitch(midiToHz(54),midiToHz(67),'one-octave',first.octaveShift).correct,false);
});

test("k6 kayıtları küçük altılıdır ve lise Do4–Do5 sınırını korur", async()=>{
 const {minorSixthPairs,intervalLabelForId}=await import('../src/engine/intervals');
 assert.equal(minorSixthPairs.length,12);
 assert.equal(new Set(minorSixthPairs.map(p=>p.id)).size,12);
 assert.ok(minorSixthPairs.every(p=>p.midis[1]-p.midis[0]===8));
 assert.deepEqual(minorSixthPairs.find(p=>p.id==='k6-57')?.midis,[57,65]);
 assert.deepEqual(minorSixthPairs.find(p=>p.id==='k6-64')?.midis,[64,72]);
 const school=intervalPairsForTrack('lise','k6');
 assert.equal(school.length,5);
 assert.ok(school.every(p=>p.midis[0]>=60&&p.midis[1]<=72));
 for(const track of ['ogretmenlik','konservatuvar'] as const)
  assert.equal(intervalPairsForTrack(track,'k6').length,12);
 assert.equal(chooseInterval('lise','k6-60',()=>0,'k6').id,'k6-61');
 assert.equal(intervalLabelForId('k6-60'),'k6’lı');
 const first=comparePitch(midiToHz(48),midiToHz(60),'one-octave');
 assert.equal(comparePitch(midiToHz(56),midiToHz(68),'one-octave',first.octaveShift).correct,true);
 assert.equal(comparePitch(midiToHz(55),midiToHz(68),'one-octave',first.octaveShift).correct,false);
});

test("B6 kayıtları büyük altılıdır ve lise aralığını korur",async()=>{
 const {majorSixthPairs,intervalLabelForId}=await import('../src/engine/intervals');
 assert.equal(majorSixthPairs.length,11);assert.equal(new Set(majorSixthPairs.map(p=>p.id)).size,11);
 assert.ok(majorSixthPairs.every(p=>p.midis[1]-p.midis[0]===9));
 assert.deepEqual(majorSixthPairs.find(p=>p.id==='B6-57')?.midis,[57,66]);
 assert.deepEqual(majorSixthPairs.find(p=>p.id==='B6-63')?.midis,[63,72]);
 const school=intervalPairsForTrack('lise','B6');assert.equal(school.length,4);assert.ok(school.every(p=>p.midis[0]>=60&&p.midis[1]<=72));
 for(const track of ['ogretmenlik','konservatuvar'] as const)assert.equal(intervalPairsForTrack(track,'B6').length,11);
 assert.equal(chooseInterval('lise','B6-60',()=>0,'B6').id,'B6-61');assert.equal(intervalLabelForId('B6-60'),'B6’lı');
 const first=comparePitch(midiToHz(48),midiToHz(60),'one-octave');assert.equal(comparePitch(midiToHz(57),midiToHz(69),'one-octave',first.octaveShift).correct,true);assert.equal(comparePitch(midiToHz(56),midiToHz(69),'one-octave',first.octaveShift).correct,false);
});

test("k7 kayıtları küçük yedilidir ve lise Do4–Do5 sınırını korur",async()=>{
 const {minorSeventhPairs,intervalLabelForId}=await import('../src/engine/intervals');
 assert.equal(minorSeventhPairs.length,10);assert.equal(new Set(minorSeventhPairs.map(p=>p.id)).size,10);assert.ok(minorSeventhPairs.every(p=>p.midis[1]-p.midis[0]===10));
 assert.deepEqual(minorSeventhPairs.find(p=>p.id==='k7-57')?.midis,[57,67]);assert.deepEqual(minorSeventhPairs.find(p=>p.id==='k7-62')?.midis,[62,72]);
 const school=intervalPairsForTrack('lise','k7');assert.equal(school.length,3);assert.ok(school.every(p=>p.midis[0]>=60&&p.midis[1]<=72));
 for(const track of ['ogretmenlik','konservatuvar'] as const)assert.equal(intervalPairsForTrack(track,'k7').length,10);
 assert.equal(chooseInterval('lise','k7-60',()=>0,'k7').id,'k7-61');assert.equal(intervalLabelForId('k7-60'),'k7’li');
 const first=comparePitch(midiToHz(48),midiToHz(60),'one-octave');assert.equal(comparePitch(midiToHz(58),midiToHz(70),'one-octave',first.octaveShift).correct,true);assert.equal(comparePitch(midiToHz(57),midiToHz(70),'one-octave',first.octaveShift).correct,false);
});

test("B7 büyük yedili kayıtları ve lise sınırı",async()=>{
 const {majorSeventhPairs,intervalLabelForId}=await import('../src/engine/intervals');
 assert.equal(majorSeventhPairs.length,9);assert.equal(new Set(majorSeventhPairs.map(p=>p.id)).size,9);assert.ok(majorSeventhPairs.every(p=>p.midis[1]-p.midis[0]===11));
 assert.deepEqual(majorSeventhPairs.find(p=>p.id==='B7-57')?.midis,[57,68]);assert.deepEqual(majorSeventhPairs.find(p=>p.id==='B7-61')?.midis,[61,72]);
 const school=intervalPairsForTrack('lise','B7');assert.equal(school.length,2);assert.ok(school.every(p=>p.midis[0]>=60&&p.midis[1]<=72));
 for(const track of ['ogretmenlik','konservatuvar'] as const)assert.equal(intervalPairsForTrack(track,'B7').length,9);
 assert.equal(chooseInterval('lise','B7-60',()=>0,'B7').id,'B7-61');assert.equal(intervalLabelForId('B7-60'),'B7’li');
 const first=comparePitch(midiToHz(48),midiToHz(60),'one-octave');assert.equal(comparePitch(midiToHz(59),midiToHz(71),'one-octave',first.octaveShift).correct,true);assert.equal(comparePitch(midiToHz(58),midiToHz(71),'one-octave',first.octaveShift).correct,false);
});

test("oktav kayıtları 12 yarım sestir; lise tek çiftle tekrar çalışabilir",async()=>{
 const {octavePairs,intervalLabelForId}=await import('../src/engine/intervals');
 assert.equal(octavePairs.length,8);assert.equal(new Set(octavePairs.map(p=>p.id)).size,8);assert.ok(octavePairs.every(p=>p.midis[1]-p.midis[0]===12));
 const school=intervalPairsForTrack('lise','octave');assert.equal(school.length,1);assert.deepEqual(school[0]?.midis,[60,72]);
 assert.equal(chooseInterval('lise','octave-60',()=>0,'octave').id,'octave-60');assert.equal(intervalLabelForId('octave-60'),'8’li');
 for(const track of ['ogretmenlik','konservatuvar'] as const)assert.equal(intervalPairsForTrack(track,'octave').length,8);
 for(const shift of [-1,0,1]){
  const first=comparePitch(midiToHz(60+12*shift),midiToHz(60),'one-octave');assert.equal(first.correct,true);
  assert.equal(comparePitch(midiToHz(60+12*shift),midiToHz(72),'one-octave',first.octaveShift).correct,false);
  assert.equal(comparePitch(midiToHz(72+12*shift),midiToHz(72),'one-octave',first.octaveShift).correct,true);
 }
});
