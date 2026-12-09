import { arabicA } from "./dsa-arabic-a";
import { arabicB } from "./dsa-arabic-b";
import { arabicC } from "./dsa-arabic-c";
import { arabicD1 } from "./dsa-arabic-d1";
import { arabicD2 } from "./dsa-arabic-d2";
import { arabicE } from "./dsa-arabic-e";
import { arabicF1 } from "./dsa-arabic-f1";
import { arabicF2 } from "./dsa-arabic-f2";
import { dsaExplanations } from "./dsa-explanations";

export interface DsaArabic {
  goal: string;
  idea: string[];
  pitfalls: string[];
}

export const dsaArabic: Record<number, DsaArabic> = {
  ...arabicA, ...arabicB, ...arabicC, ...arabicD1, ...arabicD2, ...arabicE, ...arabicF1, ...arabicF2,
};

for (const entry of dsaExplanations) {
  const ar = dsaArabic[entry.id];
  if (!ar) throw new Error(`Missing Arabic explanation for problem ${entry.id}.`);
  if (ar.idea.length !== entry.idea.length) throw new Error(`Problem ${entry.id}: Arabic needs ${entry.idea.length} hints.`);
  if (ar.pitfalls.length !== entry.pitfalls.length) throw new Error(`Problem ${entry.id}: Arabic needs ${entry.pitfalls.length} mistakes.`);
}
if (Object.keys(dsaArabic).length !== dsaExplanations.length) throw new Error("Arabic has entries with no English explanation.");
