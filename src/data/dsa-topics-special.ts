import type { DsaTopic } from "./dsa-types";

export const specialTopics: DsaTopic[] = [
  {
    slug: "bit-manipulation",
    title: "Bit manipulation",
    folder: "Bit Manipulation",
    summary: "Work with the binary digits of numbers using AND, OR, XOR and shifts.",
    explanation: [
      "XOR of a number with itself is 0, and with 0 is itself. So XOR-ing every value cancels pairs and leaves the single unpaired number (Single Number).",
      "n & (n - 1) clears the lowest set bit, and n >> 1 drops the last bit. Counting Bits uses dp[i] = dp[i >> 1] + (i & 1).",
      "To compare two numbers bit by bit, test each position with (x >> k) & 1. This is how you decide the flips needed to make a OR b equal c.",
    ],
    template: "result = 0\nfor x in nums:\n    result ^= x          # pairs cancel\nbit = (n >> k) & 1       # read bit k",
    whenToUse: ["Finding unique values by cancellation.", "Per-bit decisions.", "Compact flags or subsets."],
    pitfalls: ["Operator precedence: always parenthesise bit expressions.", "Negative numbers and sign extension in fixed-width integers."],
    prerequisites: ["big-o"],
  },
  {
    slug: "trie",
    title: "Trie (prefix tree)",
    folder: "Trie",
    summary: "A tree where each edge is a character, so shared prefixes are stored once.",
    explanation: [
      "Each node holds children keyed by character and a flag that marks the end of a word. Insert and search take O(length of the word).",
      "Prefix queries become a walk down the tree: if you can follow every character, the prefix exists. A node's subtree holds every word with that prefix.",
      "For suggestion problems, either collect words under the prefix node or sort the words and binary-search the prefix range.",
    ],
    template: "class Node:\n    def __init__(self):\n        self.children = {}\n        self.end = False\n\ndef insert(root, word):\n    node = root\n    for ch in word:\n        node = node.children.setdefault(ch, Node())\n    node.end = True",
    whenToUse: ["Many prefix lookups.", "Autocomplete and dictionaries of words."],
    pitfalls: ["Confusing 'prefix exists' with 'word exists'.", "Memory use with many long words."],
    prerequisites: ["hash-map-set", "recursion"],
  },
  {
    slug: "intervals",
    title: "Intervals",
    folder: "Intervals",
    summary: "Sort ranges by an endpoint, then sweep once to merge, count overlaps or pick the most you can keep.",
    explanation: [
      "Two intervals overlap when the next start is before the current end. Sorting by start lets you merge in one pass; sorting by end is the greedy key for keeping the most non-overlapping intervals.",
      "Non-overlapping Intervals: sort by end, keep an interval if it starts at or after the last kept end, otherwise count a removal.",
      "Burst Balloons uses the same sweep: one arrow at the end of the first balloon pops every balloon that overlaps it.",
    ],
    template: "intervals.sort(key=lambda x: x[1])\nlast_end = float('-inf')\nkept = 0\nfor start, end in intervals:\n    if start >= last_end:\n        kept += 1\n        last_end = end",
    whenToUse: ["Scheduling and merging ranges.", "Minimum removals or minimum points to cover ranges."],
    pitfalls: ["Sorting by start when the greedy needs end.", "Treating touching endpoints as overlapping when the problem says they are not (read the statement)."],
    prerequisites: ["sorting", "greedy"],
  },
];
