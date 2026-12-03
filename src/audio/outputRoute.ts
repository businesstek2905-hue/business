import { nativeOutputRoute, OutputRoute } from "./outputRoutePolicy";
export async function readOutputRoute(): Promise<OutputRoute> {
  try {
    const { AudioManager } = await import("react-native-audio-api");
    return nativeOutputRoute(
      (await AudioManager.getDevicesInfo()).currentOutputs,
    );
  } catch {
    return "unknown";
  }
}
export function watchOutputRoute(changed: () => void): () => void {
  let disposed = false,
    remove: (() => void) | undefined;
  void import("react-native-audio-api")
    .then(({ AudioManager }) => {
      if (disposed) return;
      const sub = AudioManager.addSystemEventListener("routeChange", changed);
      remove = () => sub.remove();
    })
    .catch(() => {});
  return () => {
    disposed = true;
    remove?.();
  };
}
