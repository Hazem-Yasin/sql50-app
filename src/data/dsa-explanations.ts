import { dsaProblems } from "./leetcode75";
import { getDsaTopic } from "./dsa-curriculum";
import type { DsaExplanation } from "./dsa-types";
import { explanationsA } from "./dsa-explanations-a";
import { explanationsB } from "./dsa-explanations-b";
import { explanationsC } from "./dsa-explanations-c";
import { explanationsD1 } from "./dsa-explanations-d1";
import { explanationsD2 } from "./dsa-explanations-d2";
import { explanationsE } from "./dsa-explanations-e";
import { explanationsF1 } from "./dsa-explanations-f1";
import { explanationsF2 } from "./dsa-explanations-f2";

export const dsaExplanations: DsaExplanation[] = [
  ...explanationsA, ...explanationsB, ...explanationsC, ...explanationsD1,
  ...explanationsD2, ...explanationsE, ...explanationsF1, ...explanationsF2,
];

export function getDsaExplanation(id: number): DsaExplanation | undefined {
  return dsaExplanations.find((entry) => entry.id === id);
}

const officialIds = new Set(dsaProblems.map((problem) => problem.id));
const seen = new Set<number>();
for (const entry of dsaExplanations) {
  if (!officialIds.has(entry.id)) throw new Error(`Explanation for ${entry.id} is not in LeetCode 75.`);
  if (seen.has(entry.id)) throw new Error(`Duplicate explanation for problem ${entry.id}.`);
  seen.add(entry.id);
  if (!entry.topics.length) throw new Error(`Problem ${entry.id} must link to at least one topic.`);
  for (const slug of entry.topics) {
    if (!getDsaTopic(slug)) throw new Error(`Problem ${entry.id} links to unknown topic "${slug}".`);
  }
}
const missing = dsaProblems.filter((problem) => !seen.has(problem.id)).map((problem) => problem.id);
if (missing.length) throw new Error(`Missing explanations for: ${missing.join(", ")}`);
