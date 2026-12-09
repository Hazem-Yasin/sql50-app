export interface DsaTopic {
  slug: string;
  title: string;
  /** "Foundations" topics are shared building blocks; the rest mirror LeetCode 75 groups. */
  folder: string;
  summary: string;
  explanation: string[];
  /** Short pseudocode-style template of the pattern (Python-flavoured). */
  template: string;
  whenToUse: string[];
  pitfalls: string[];
  /** Slugs of topics to read first. */
  prerequisites: string[];
}

export interface DsaExplanation {
  id: number;
  /** What the problem asks, in plain words. */
  goal: string;
  /** The key idea, as a hint-level explanation (no full code). */
  idea: string[];
  /** Topic slugs the learner should study for this problem. */
  topics: string[];
  time: string;
  space: string;
  pitfalls: string[];
}
