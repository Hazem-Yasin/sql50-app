import data from "./leetcode75.json";
import { slugify } from "@/lib/slugify";

export type DsaDifficulty = "EASY" | "MEDIUM" | "HARD";

export interface DsaProblem {
  id: number;
  title: string;
  slug: string;
  difficulty: DsaDifficulty;
  tags: string[];
  group: string;
  position: number;
}

export interface DsaGroup {
  name: string;
  slug: string;
  problems: DsaProblem[];
}

export const dsaGroups: DsaGroup[] = data.groups.map((group) => ({
  name: group.name,
  slug: slugify(group.name),
  problems: group.problems.map((problem, index) => ({
    ...problem,
    difficulty: problem.difficulty as DsaDifficulty,
    group: group.name,
    position: index + 1,
  })),
}));

export const dsaProblems: DsaProblem[] = dsaGroups.flatMap((group) => group.problems);

export function getDsaProblem(id: number): DsaProblem | undefined {
  return dsaProblems.find((problem) => problem.id === id);
}

export function dsaLeetcodeUrl(problem: DsaProblem): string {
  return `https://leetcode.com/problems/${problem.slug}/`;
}
