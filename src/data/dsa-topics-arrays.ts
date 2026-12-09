import type { DsaTopic } from "./dsa-types";

export const arrayTopics: DsaTopic[] = [
  {
    slug: "array-string",
    title: "Arrays and strings",
    folder: "Array / String",
    summary: "Read, scan and rewrite sequences by index, in one pass whenever you can.",
    explanation: [
      "Arrays give O(1) access by index, but inserting or deleting in the middle shifts everything after it, which is O(n). Strings in most languages are immutable, so building one with repeated concatenation in a loop is slow; collect pieces in a list and join once.",
      "Many problems are really about choosing what to track while you scan: a running maximum, a count, the previous value, or two indexes. Decide what one pass needs to remember before you write code.",
      "When a problem says 'in place', write results into the same array using a read index and a write index. When it says 'except self' or 'without division', think about combining information from the left and from the right.",
    ],
    template: "write = 0\nfor read in range(len(a)):\n    if keep(a[read]):\n        a[write] = a[read]\n        write += 1\n# a[:write] is the result",
    whenToUse: ["The answer comes from one scan with a few variables.", "You must modify the input in place with O(1) extra space."],
    pitfalls: ["Off-by-one errors at the first and last index.", "Modifying a list while looping over it with the same index.", "Splitting a string on a single space and keeping empty pieces."],
    prerequisites: ["big-o"],
  },
  {
    slug: "two-pointers",
    title: "Two pointers",
    folder: "Two Pointers",
    summary: "Move two indexes through a sequence so each step discards options you no longer need.",
    explanation: [
      "There are two common shapes. Opposite ends: one pointer starts at the left, one at the right, and they move toward each other. Same direction: a fast pointer reads ahead while a slow pointer marks where the next result goes.",
      "The reason it works is a rule for which pointer to move. In Container With Most Water you move the shorter side, because moving the taller side can never improve the area. Always be able to say why the skipped pairs cannot win.",
      "Opposite-end pointers usually need sorted input or a structure like a palindrome. Same-direction pointers handle filtering, compressing and subsequence checks in O(n) time and O(1) space.",
    ],
    template: "left, right = 0, len(a) - 1\nwhile left < right:\n    if condition(a[left], a[right]):\n        record(left, right)\n    if should_move_left(a, left, right):\n        left += 1\n    else:\n        right -= 1",
    whenToUse: ["Pairs or ranges in a sorted array, or a symmetric check.", "Filtering or reordering in place.", "Checking one sequence against another in order."],
    pitfalls: ["Moving the wrong pointer, so a better pair is skipped.", "Using left <= right when equal indexes would pair an item with itself.", "Forgetting to sort first when the rule depends on order."],
    prerequisites: ["array-string"],
  },
];
