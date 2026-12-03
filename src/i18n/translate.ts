import { catalog } from "./catalog";
export type Language = "tr" | "en" | "de" | "fr";
export const languages: readonly Language[] = ["tr", "en", "de", "fr"];
export const languageNames = {
  tr: "Türkçe",
  en: "English",
  de: "Deutsch",
  fr: "Français",
};
export const localeCodes = {
  tr: "tr-TR",
  en: "en-GB",
  de: "de-DE",
  fr: "fr-FR",
};
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const entries = Object.entries(catalog);
const exact = new Map(entries);
const upper = new Map(
  entries.map(([key, value]) => [key.toLocaleUpperCase("tr-TR"), value]),
);
const phrases = entries
  .filter(([key]) => !key.includes("{0}"))
  .sort((a, b) => b[0].length - a[0].length);
const phrasePattern = new RegExp(
  `(?<![\\p{L}])(?:${phrases.map(([key]) => escape(key)).join("|")})(?![\\p{L}])`,
  "gu",
);
const templates = entries
  .filter(([key]) => key.includes("{0}"))
  .sort((a, b) => b[0].length - a[0].length)
  .map(([key, values]) => ({
    regex: new RegExp(
      "^" +
        key
          .split(/\{\d+\}/)
          .map(escape)
          .join("(.+?)") +
        "$",
      "u",
    ),
    values,
  }));
function notes(text: string, language: Language) {
  // Keep accidentals and octave numbers; only change the written pitch names.
  const names =
    language === "de"
      ? ["C", "D", "E", "F", "G", "A", "H"]
      : language === "fr"
        ? ["do", "ré", "mi", "fa", "sol", "la", "si"]
        : ["C", "D", "E", "F", "G", "A", "B"];
  const source = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"];
  return text.replace(
    /(?<![\p{L}])(Do|Re|Mi|Fa|Sol|La|Si)([♭♯𝄫𝄪#]*)(\d*)(?![\p{L}])/gu,
    (_, name: string, accidental: string, octave: string) => {
      if (language === "de" && name === "Si" && accidental === "♭")
        return "B" + octave;
      return names[source.indexOf(name)]! + accidental + octave;
    },
  );
}
export function translate(text: string, language: Language, depth = 0): string {
  if (language === "tr" || !text.trim()) return text;
  if (/^%[\d.,]+$/.test(text.trim()))
    return text.trim().slice(1) + (language === "en" ? "%" : " %");
  const value = text.replace(/\s+/g, " ").trim();
  const index = language === "en" ? 0 : language === "de" ? 1 : 2;
  const found = exact.get(value);
  if (found) return found[index]!;
  const capitalized = upper.get(value);
  if (capitalized)
    return capitalized[index]!.toLocaleUpperCase(localeCodes[language]);
  if (depth < 3)
    for (const template of templates) {
      const match = value.match(template.regex);
      if (match)
        return template.values[index]!.replace(/\{(\d+)\}/g, (_, n) =>
          translate(match[Number(n) + 1]!, language, depth + 1),
        );
    }
  const translated = value.replace(
    phrasePattern,
    (key) => exact.get(key)![index]!,
  );
  return notes(translated, language);
}
