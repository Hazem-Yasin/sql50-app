import type { DsaTopic } from "./dsa-types";

export const windowTopics: DsaTopic[] = [
  {
    slug: "sliding-window",
    title: "Sliding window",
    folder: "Sliding Window",
    summary: "Keep a contiguous range of the input and grow or shrink it while updating the answer incrementally.",
    explanation: [
      "A window is a range [left, right]. Move right to include a new element, update your running state (sum, count, a frequency map), and move left forward while the window breaks a rule.",
      "Fixed-size windows add one element and drop one. Variable-size windows grow until invalid, then shrink until valid again. Each index enters and leaves the window at most once, so the whole thing is O(n).",
      "The state must be cheap to update. If removing an element forces you to recompute everything, a plain window is the wrong tool.",
    ],
    template: "left = 0\nfor right in range(len(a)):\n    add(a[right])\n    while window_is_invalid():\n        remove(a[left])\n        left += 1\n    best = max(best, right - left + 1)",
    whenToUse: ["Longest or shortest contiguous subarray or substring with a property.", "A statistic over every window of size k."],
    pitfalls: ["Updating the best answer before the window is valid.", "Not removing the left element's contribution when it leaves.", "Using a window when values can be negative and the rule depends on a sum."],
    prerequisites: ["two-pointers"],
  },
  {
    slug: "prefix-sum",
    title: "Prefix sums",
    folder: "Prefix Sum",
    summary: "Precompute running totals so any range sum or 'left versus right' question takes constant time.",
    explanation: [
      "prefix[i] stores the sum of the first i elements. The sum of a range from l to r is prefix[r + 1] - prefix[l], found without looping.",
      "The same idea answers 'what is the total on the left and on the right of index i?', which is how pivot-index problems are solved: total - left - a[i] must equal left.",
      "You can often avoid an extra array by keeping a running total as you scan. Prefix products work the same way and are the key to 'product except self'.",
    ],
    template: "prefix = [0]\nfor x in a:\n    prefix.append(prefix[-1] + x)\nrange_sum = prefix[r + 1] - prefix[l]",
    whenToUse: ["Many range-sum queries on a fixed array.", "Comparing the total on both sides of a position.", "Any 'except self' style combination of left and right parts."],
    pitfalls: ["Off-by-one between prefix indexes and array indexes.", "Integer overflow in languages with fixed-size integers.", "Forgetting the empty prefix (0) at the start."],
    prerequisites: ["array-string"],
  },
  {
    slug: "hash-map-set",
    title: "Hash maps and sets",
    folder: "Hash Map / Set",
    summary: "Trade memory for speed: remember what you have seen so lookups take constant time on average.",
    explanation: [
      "A set answers 'have I seen this?'. A map stores a value per key, such as a count, an index, or a list. Both give O(1) average insert and lookup.",
      "Counting frequencies is the most common use. Two inputs are 'the same shape' when their frequency maps match, which is the idea behind anagram-style and 'close strings' problems.",
      "Keys must be hashable. To use a row or column as a key, convert it to a tuple (or a string) first.",
    ],
    template: "counts = {}\nfor x in a:\n    counts[x] = counts.get(x, 0) + 1\nseen = set(a)\nif target in seen:\n    ...",
    whenToUse: ["Detecting duplicates or comparing collections.", "Counting occurrences.", "Matching rows with columns or pairs with complements."],
    pitfalls: ["Using a list as a key (not hashable).", "Assuming iteration order is meaningful.", "Counting only characters when the number of distinct counts also matters."],
    prerequisites: ["big-o"],
  },
];
