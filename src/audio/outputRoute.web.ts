import { browserOutputRoute, OutputRoute } from "./outputRoutePolicy";
export async function readOutputRoute(): Promise<OutputRoute> {
  try {
    const devices = await navigator.mediaDevices?.enumerateDevices?.();
    return devices ? browserOutputRoute(devices) : "unknown";
  } catch {
    return "unknown";
  }
}
export function watchOutputRoute(changed: () => void): () => void {
  const media = navigator.mediaDevices;
  media?.addEventListener?.("devicechange", changed);
  return () => media?.removeEventListener?.("devicechange", changed);
}
