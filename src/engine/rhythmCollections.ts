import { aksakEasyRhythms, aksakMediumRhythms, aksakHardRhythms, aksakSevenEightEasyRhythms, aksakSevenEightMediumRhythms, aksakNineEightEasyRhythms, aksakNineEightMediumRhythms } from "./aksakRhythms";
import { sixEightCollections } from "./sixEightRhythms";
import { basicRhythms, type BasicRhythm } from "./basicRhythms";
import { levelOneRhythms } from "./levelOneRhythms";
import { levelTwoRhythms } from "./levelTwoRhythms";
import { levelThreeRhythms } from "./levelThreeRhythms";
import { threeMeasureRhythms } from "./threeMeasureRhythms";
import { fourMeasureRhythms } from "./fourMeasureRhythms";
import { meterRhythmCollections } from "./meterRhythms";
export const rhythmCollections = {
  aksakEasy: { title: "5/8’lik Ritim Çalışmaları (Kolay Seviye)", items: aksakEasyRhythms },
  aksakMedium: { title: "5/8’lik Ritim Çalışmaları (Orta Seviye)", items: aksakMediumRhythms },
  aksakHard: { title: "5/8’lik Ritim Çalışmaları (Zor Seviye)", items: aksakHardRhythms },
  aksakSevenEightEasy: { title: "7/8’lik Ritim Çalışmaları (Kolay Seviye)", items: aksakSevenEightEasyRhythms },
  aksakSevenEightMedium: { title: "7/8’lik Ritim Çalışmaları (Orta Seviye)", items: aksakSevenEightMediumRhythms },
  aksakNineEightEasy: { title: "9/8’lik Ritim Çalışmaları (Kolay Seviye)", items: aksakNineEightEasyRhythms },
  aksakNineEightMedium: { title: "9/8’lik Ritim Çalışmaları (Orta Seviye)", items: aksakNineEightMediumRhythms },
  basic: { title: "Temel Tartımlar", items: basicRhythms },
  level1: { title: "1. Seviye · 2/4’lük Tartımlar", items: levelOneRhythms },
  level2: { title: "2. Seviye · 2/4’lük Tartımlar", items: levelTwoRhythms },
  level3: { title: "3. Seviye · 2/4’lük Tartımlar", items: levelThreeRhythms },
  threeMeasure: {
    title: "2/4’lük · 3 Ölçülü Tartımlar",
    items: threeMeasureRhythms,
  },
  fourMeasure: {
    title: "2/4’lük · 4 Ölçülü Tartımlar",
    items: fourMeasureRhythms,
  },
  meter3Level1: {
    title: "1. Seviye · 3/4’lük Tartımlar",
    items: meterRhythmCollections.meter3Level1,
  },
  meter3Level2: {
    title: "2. Seviye · 3/4’lük Tartımlar",
    items: meterRhythmCollections.meter3Level2,
  },
  meter3Level3: {
    title: "3. Seviye · 3/4’lük Tartımlar",
    items: meterRhythmCollections.meter3Level3,
  },
  meter3Three: {
    title: "3/4’lük · 3 Ölçülü Tartımlar",
    items: meterRhythmCollections.meter3Three,
  },
  meter3Four: {
    title: "3/4’lük · 4 Ölçülü Tartımlar",
    items: meterRhythmCollections.meter3Four,
  },
  meter4Level1: {
    title: "1. Seviye · 4/4’lük Tartımlar",
    items: meterRhythmCollections.meter4Level1,
  },
  meter4Level2: {
    title: "2. Seviye · 4/4’lük Tartımlar",
    items: meterRhythmCollections.meter4Level2,
  },
  meter4Level3: {
    title: "3. Seviye · 4/4’lük Tartımlar",
    items: meterRhythmCollections.meter4Level3,
  },
  meter4Three: {
    title: "4/4’lük · 3 Ölçülü Tartımlar",
    items: meterRhythmCollections.meter4Three,
  },
  meter4Four: {
    title: "4/4’lük · 4 Ölçülü Tartımlar",
    items: meterRhythmCollections.meter4Four,
  },
  sixEightLevel1: {
    title: "1. Seviye · 6/8’lik Tartımlar",
    items: sixEightCollections.sixEightLevel1,
  },
  sixEightLevel2: {
    title: "2. Seviye · 6/8’lik Tartımlar",
    items: sixEightCollections.sixEightLevel2,
  },
  sixEightLevel3: {
    title: "3. Seviye · 6/8’lik Tartımlar",
    items: sixEightCollections.sixEightLevel3,
  },
  sixEightThree: {
    title: "6/8’lik · 3 Ölçülü Tartımlar",
    items: sixEightCollections.sixEightThree,
  },
  sixEightFour: {
    title: "6/8’lik · 4 Ölçülü Tartımlar",
    items: sixEightCollections.sixEightFour,
  },
} satisfies Record<string, { title: string; items: readonly BasicRhythm[] }>;
export type RhythmCollectionKey = keyof typeof rhythmCollections;
