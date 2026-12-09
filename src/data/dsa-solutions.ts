import solutions from "./dsa-solutions.json";
import { dsaProblems } from "./leetcode75";

export function getDsaSolution(id: number): string | undefined {
  return (solutions as Record<string, string>)[String(id)];
}

for (const problem of dsaProblems) {
  if (!getDsaSolution(problem.id)) throw new Error(`Missing Python solution for problem ${problem.id}. Run: node scripts/generate-dsa-solutions.mjs`);
}
