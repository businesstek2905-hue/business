export type OutputRoute = "headphones" | "speaker" | "unknown";
export type OutputMode = "auto" | "headphones" | "speaker";
export function classifyOutput(label: string): OutputRoute {
  if (
    /headphones?|headsets?|earphones?|earbuds?|\bbuds\b|airpods?|kulakl[ıi]k|kopfh[oö]rer|[eé]couteurs?|casque|\b[Ww][HhFf]-\d|quietcomfort|powerbeats|beats (?:fit|studio|solo|flex)/iu.test(
      label,
    )
  )
    return "headphones";
  if (
    /speakers?|hoparl[oö]r|lautsprecher|haut.?parleur|built.?in (?:output|receiver)|builtinspeaker|builtinreceiver/iu.test(
      label,
    )
  )
    return "speaker";
  return "unknown";
}
export function browserOutputRoute(
  devices: readonly { kind: string; deviceId: string; label: string }[],
): OutputRoute {
  // A connected/listed headset is not necessarily the active playback route.
  const active = devices.find(
    (device) => device.kind === "audiooutput" && device.deviceId === "default",
  );
  return active ? classifyOutput(active.label) : "unknown";
}
export function nativeOutputRoute(
  outputs: readonly { name: string; category: string }[],
): OutputRoute {
  if (!outputs.length) return "unknown";
  const states = outputs.map((output) =>
    classifyOutput(output.category + " " + output.name),
  );
  return states.every((state) => state === "headphones")
    ? "headphones"
    : states.includes("speaker")
      ? "speaker"
      : "unknown";
}
export function usesHeadphones(mode: OutputMode, route: OutputRoute) {
  return mode === "headphones" || (mode === "auto" && route === "headphones");
}
