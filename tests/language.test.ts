import test from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../src/i18n/catalog";
import { translate } from "../src/i18n/translate";
test("all four languages preserve exercise values and parameters", () => {
  for (const [key, values] of Object.entries(catalog)) {
    assert.equal(values.length, 3);
    const parameters = key.match(/\{\d+\}/g)?.sort() ?? [];
    for (const value of values) {
      assert.ok(value.trim());
      assert.deepEqual(value.match(/\{\d+\}/g)?.sort() ?? [], parameters, key);
    }
    assert.equal(translate(key,"tr"),key);
  }
});
test("dynamic tuner, exams and contextual notation are localized", () => {
  assert.equal(translate("Kalan süre: 12 sn","en"), "Time left: 12 s");
  assert.equal(translate("3 Ses Sınav · 2/10","de"), "3-Ton-Prüfung · 2/10");
  assert.equal(translate("2. SES · İNCE","fr"), "NOTE 2 · AIGUË");
  assert.equal(translate("Do4","en"), "C4");
  assert.equal(translate("Mi♭4","en"), "E♭4");
  assert.equal(translate("Si♭4","de"), "B4");
  assert.equal(translate("Si4","de"), "H4");
  assert.equal(translate("Re♯4","fr"), "ré♯4");
  assert.equal(translate("k3’lü (Küçük Üçlü)","en"), "m3 (Minor third)");
  assert.equal(translate("GÜZEL SANATLAR LİSESİ","en"), "FINE ARTS HIGH SCHOOL");
});
