import { arrayTopics } from "./dsa-topics-arrays";
import { foundationTopics } from "./dsa-topics-foundations";
import { linearTopics } from "./dsa-topics-linear";
import { searchTopics } from "./dsa-topics-search";
import { specialTopics } from "./dsa-topics-special";
import { treeTopics } from "./dsa-topics-trees";
import { windowTopics } from "./dsa-topics-windows";
import type { DsaTopic } from "./dsa-types";

/** Folder order in the sidebar. "Foundations" first, then the LeetCode 75 groups. */
const folderOrder = [
  "Foundations", "Array / String", "Two Pointers", "Sliding Window", "Prefix Sum", "Hash Map / Set",
  "Stack", "Queue", "Linked List", "Monotonic Stack", "Binary Tree - DFS", "Binary Tree - BFS",
  "Binary Search Tree", "Graphs - DFS", "Graphs - BFS", "Heap / Priority Queue", "Binary Search",
  "Backtracking", "DP - 1D", "DP - Multidimensional", "Bit Manipulation", "Trie", "Intervals",
] as const;

export const dsaTopics: DsaTopic[] = [
  ...foundationTopics, ...arrayTopics, ...windowTopics, ...linearTopics,
  ...treeTopics, ...searchTopics, ...specialTopics,
];

export const dsaTopicFolders = folderOrder
  .map((title) => ({ title, topics: dsaTopics.filter((topic) => topic.folder === title) }))
  .filter((folder) => folder.topics.length > 0);

export const dsaTopicList = dsaTopicFolders.flatMap((folder) => folder.topics);

export function getDsaTopic(slug: string): DsaTopic | undefined {
  return dsaTopics.find((topic) => topic.slug === slug);
}

const slugs = new Set(dsaTopics.map((topic) => topic.slug));
if (slugs.size !== dsaTopics.length) throw new Error("Duplicate algorithm topic slug.");
if (dsaTopicList.length !== dsaTopics.length) throw new Error("Every algorithm topic must belong to a known folder.");
for (const topic of dsaTopics) {
  for (const pre of topic.prerequisites) {
    if (!slugs.has(pre)) throw new Error(`Topic ${topic.slug} has an unknown prerequisite: ${pre}`);
  }
}
