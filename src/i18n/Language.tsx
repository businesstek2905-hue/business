import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Text as NativeText,
  Pressable as NativePressable,
  Switch as NativeSwitch,
  Platform,
  TextProps,
  PressableProps,
  SwitchProps,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Language, languages, localeCodes, translate } from "./translate";
const KEY = "@duyduy/language/v1";
const LanguageContext = createContext({
  language: "tr" as Language,
  setLanguage: (_language: Language) => {},
  error: "",
});
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setValue] = useState<Language>("tr");
  const [error, setError] = useState("");
  const changed = useRef(false);
  const saves = useRef(Promise.resolve());
  useEffect(() => {
    let mounted = true;
    void AsyncStorage.getItem(KEY)
      .then((value) => {
        if (
          mounted &&
          !changed.current &&
          languages.includes(value as Language)
        )
          setValue(value as Language);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);
  useEffect(() => {
    if (Platform.OS === "web" && typeof document !== "undefined")
      document.documentElement.lang = language;
  }, [language]);
  function setLanguage(next: Language) {
    changed.current = true;
    setValue(next);
    setError("");
    saves.current = saves.current
      .then(() => AsyncStorage.setItem(KEY, next))
      .catch(() => {
        setError(
          "Dil tercihi kaydedilemedi. Bu oturumda seçtiğin dil kullanılacak.",
        );
      });
  }
  return (
    <LanguageContext.Provider value={{ language, setLanguage, error }}>
      {children}
    </LanguageContext.Provider>
  );
}
export function useLanguage() {
  const context = useContext(LanguageContext);
  return {
    ...context,
    locale: localeCodes[context.language],
    t: (text: string) => translate(text, context.language),
  };
}
function localizedChildren(
  children: React.ReactNode,
  t: (value: string) => string,
): React.ReactNode {
  const nodes = React.Children.toArray(children);
  if (
    nodes.every((node) => typeof node === "string" || typeof node === "number")
  )
    return t(nodes.join(""));
  return nodes.map((node, index) =>
    typeof node === "string" ? (
      <React.Fragment key={index}>{t(node)}</React.Fragment>
    ) : (
      node
    ),
  );
}
export const LocalizedText = React.forwardRef<
  React.ElementRef<typeof NativeText>,
  TextProps
>(function LocalizedText({ children, accessibilityLabel, ...props }, ref) {
  const { t } = useLanguage();
  return (
    <NativeText
      {...props}
      ref={ref}
      accessibilityLabel={
        accessibilityLabel ? t(accessibilityLabel) : undefined
      }
    >
      {localizedChildren(children, t)}
    </NativeText>
  );
});
export const LocalizedPressable = React.forwardRef<
  React.ElementRef<typeof NativePressable>,
  PressableProps
>(function LocalizedPressable(
  { accessibilityLabel, accessibilityHint, accessibilityValue, ...props },
  ref,
) {
  const { t } = useLanguage();
  return (
    <NativePressable
      {...props}
      accessibilityHint={accessibilityHint ? t(accessibilityHint) : undefined}
      accessibilityValue={
        accessibilityValue
          ? {
              ...accessibilityValue,
              text: accessibilityValue.text
                ? t(accessibilityValue.text)
                : undefined,
            }
          : undefined
      }
      ref={ref}
      accessibilityLabel={
        accessibilityLabel ? t(accessibilityLabel) : undefined
      }
    />
  );
});
export function LocalizedSwitch({ accessibilityLabel, ...props }: SwitchProps) {
  const { t } = useLanguage();
  return (
    <NativeSwitch
      {...props}
      accessibilityLabel={
        accessibilityLabel ? t(accessibilityLabel) : undefined
      }
    />
  );
}
