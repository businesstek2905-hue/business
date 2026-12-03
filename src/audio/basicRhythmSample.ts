import { Asset } from "expo-asset";
export async function basicRhythmSampleUri() {
  const asset = Asset.fromModule(
    require("../../assets/rhythm/practice-hit.wav"),
  );
  await asset.downloadAsync();
  return asset.localUri ?? asset.uri;
}
