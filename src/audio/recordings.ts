import { Asset } from "expo-asset";
import { noteFromHz } from "../analysis/notes";
const recordings: Record<number, number | string> = {
  57: require("../../assets/piano/57.mp3"),
  58: require("../../assets/piano/58.mp3"),
  59: require("../../assets/piano/59.mp3"),
  60: require("../../assets/piano/60.mp3"),
  61: require("../../assets/piano/61.mp3"),
  62: require("../../assets/piano/62.mp3"),
  63: require("../../assets/piano/63.mp3"),
  64: require("../../assets/piano/64.mp3"),
  65: require("../../assets/piano/65.mp3"),
  66: require("../../assets/piano/66.mp3"),
  67: require("../../assets/piano/67.mp3"),
  68: require("../../assets/piano/68.mp3"),
  69: require("../../assets/piano/69.mp3"),
  70: require("../../assets/piano/70.mp3"),
  71: require("../../assets/piano/71.mp3"),
  72: require("../../assets/piano/72.mp3"),
  73: require("../../assets/piano/73.mp3"),
  74: require("../../assets/piano/74.mp3"),
  75: require("../../assets/piano/75.mp3"),
  76: require("../../assets/piano/76.mp3"),
};
export async function recordingUri(hz: number, override?: number | string) {
  const midi = noteFromHz(hz).midi;
  const source = override ?? recordings[midi];
  if (!source) throw new Error("Bu nota için ses kaydı bulunamadı.");
  const asset = Asset.fromModule(source);
  await asset.downloadAsync();
  return asset.localUri ?? asset.uri;
}
