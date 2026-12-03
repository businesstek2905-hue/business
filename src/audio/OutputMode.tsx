import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState } from "react-native";
import { readOutputRoute, watchOutputRoute } from "./outputRoute";
import { OutputMode, OutputRoute, usesHeadphones } from "./outputRoutePolicy";
const OutputContext = createContext({
  mode: "auto" as OutputMode,
  route: "unknown" as OutputRoute,
  epoch: 0,
  setMode: (_mode: OutputMode) => {},
  refresh: async () => "unknown" as OutputRoute,
});
export function OutputModeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mode, setValue] = useState<OutputMode>("auto"),
    [route, setRoute] = useState<OutputRoute>("unknown"),
    [epoch, setEpoch] = useState(0);
  const alive = useRef(true),
    serial = useRef(0);
  async function refresh() {
    const ticket = ++serial.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const route = await Promise.race([
      readOutputRoute(),
      new Promise<OutputRoute>((resolve) => {
        timer = setTimeout(() => resolve("unknown"), 500);
      }),
    ]);
    clearTimeout(timer);
    if (alive.current && ticket === serial.current) setRoute(route);
    return route;
  }
  function change() {
    // Never carry an unverified manual-headphone choice across a device change.
    setValue("auto");
    setEpoch((v) => v + 1);
    void refresh();
  }
  useEffect(() => {
    alive.current = true;
    void refresh();
    const remove = watchOutputRoute(change);
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    return () => {
      alive.current = false;
      serial.current++;
      remove();
      sub.remove();
    };
  }, []);
  function setMode(next: OutputMode) {
    setValue(next);
    setEpoch((v) => v + 1);
  }
  return (
    <OutputContext.Provider value={{ mode, route, epoch, setMode, refresh }}>
      {children}
    </OutputContext.Provider>
  );
}
export function useOutputMode() {
  const context = useContext(OutputContext);
  return {
    ...context,
    headphones: usesHeadphones(context.mode, context.route),
  };
}
