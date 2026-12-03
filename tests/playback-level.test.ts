import { test } from 'node:test';
import assert from 'node:assert/strict';
import { playbackLevel } from '../src/audio/playbackLevel';
import { createBufferCache } from '../src/audio/bufferCache';
function tone(amplitude: number) {
  const samples = Float32Array.from({ length: 16000 }, (_, i) => amplitude * Math.sin(2 * Math.PI * 440 * i / 16000));
  return { sampleRate: 16000, length: samples.length, numberOfChannels: 1, getChannelData: () => samples };
}
test('farklı ses seviyeli kayıtlar ortak yüksekliğe gelir; ilk ve tekrar çalımında seviye aynıdır', () => {
  const a = tone(.08), b = tone(.6);
  const ga = playbackLevel(a, 0), gb = playbackLevel(b, 0);
  assert.ok(Math.abs(.08 * ga - .6 * gb) < .00001);
  assert.equal(playbackLevel(a, 0), ga);
  const loud = tone(1);
  assert.ok(playbackLevel(loud, 0) <= .85);
});
test('aynı kayıt eşzamanlı veya tekrar istendiğinde bir kez çözülür; başarısız yükleme tekrar denenir', async () => {
  const cache = createBufferCache<object>(2);let calls = 0;
  const loader = async () => { calls++; return {}; };
  const [a,b] = await Promise.all([cache.get('a',loader),cache.get('a',loader)]);
  assert.equal(a,b);assert.equal(await cache.get('a',loader),a);assert.equal(calls,1);
  await cache.get('b',loader);await cache.get('c',loader);await cache.get('a',loader);assert.equal(calls,4);
  await assert.rejects(cache.get('bad',async()=>{throw Error('offline');}));
  assert.ok(await cache.get('bad',loader));
});

test('bölüm sabit aralıkları oktav ayarı olmadan korunur', async () => {
  const { randomTarget } = await import('../src/engine/exercise');
  for (const track of ['lise', 'ogretmenlik', 'konservatuvar'] as const) {
    const low = randomTarget('low', undefined, () => 0, track).midi;
    const high = randomTarget('low', undefined, () => .999999, track).midi;
    assert.equal(low, track === 'lise' ? 60 : 57);
    assert.equal(high, track === 'lise' ? 72 : 76);
  }
});
