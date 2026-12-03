import test from "node:test";
import assert from "node:assert/strict";
import {
  browserOutputRoute,
  nativeOutputRoute,
  usesHeadphones,
  classifyOutput,
} from "../src/audio/outputRoutePolicy";
const output = (label: string, deviceId = "default", kind = "audiooutput") => ({
  label,
  deviceId,
  kind,
});
test("only active default headphone output skips the wait", () => {
  for (const name of [
    "Default - Headphones",
    "Default - AirPods Pro",
    "USB Headset",
    "Kablolu kulaklık",
    "Bluetooth Headphones",
  ])
    assert.equal(browserOutputRoute([output(name)]), "headphones");
  assert.equal(
    browserOutputRoute([output("Speakers"), output("AirPods Pro", "other")]),
    "speaker",
  );
  assert.equal(
    browserOutputRoute([output("AirPods Pro", "mic", "audioinput")]),
    "unknown",
  );
  assert.equal(browserOutputRoute([output("AirPods Pro", "other")]), "unknown");
  assert.equal(classifyOutput("Bluetooth speaker"), "speaker");
  assert.equal(classifyOutput("Bluetooth audio"), "unknown");
});
test("manual mode and unknown route preserve conservative automatic behavior", () => {
  assert.equal(usesHeadphones("auto", "unknown"), false);
  assert.equal(usesHeadphones("auto", "speaker"), false);
  assert.equal(usesHeadphones("auto", "headphones"), true);
  assert.equal(usesHeadphones("speaker", "headphones"), false);
  assert.equal(usesHeadphones("headphones", "unknown"), true);
});
test("native routing checks current outputs including mixed speaker routes", () => {
  assert.equal(
    nativeOutputRoute([{ name: "AirPods", category: "BluetoothA2DP" }]),
    "headphones",
  );
  assert.equal(
    nativeOutputRoute([
      { name: "Headphones", category: "Headphones" },
      { name: "Speaker", category: "BuiltInSpeaker" },
    ]),
    "speaker",
  );
  assert.equal(nativeOutputRoute([]), "unknown");
});
