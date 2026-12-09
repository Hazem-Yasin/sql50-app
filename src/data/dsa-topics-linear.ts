import type { DsaTopic } from "./dsa-types";

export const linearTopics: DsaTopic[] = [
  {
    slug: "stack",
    title: "Stack",
    folder: "Stack",
    summary: "Last in, first out: undo the most recent thing first.",
    explanation: [
      "A stack supports push and pop at one end in O(1). It fits any problem where the newest unfinished item is the one you resolve next: matching brackets, removing the previous character, and nested decoding.",
      "Ask 'what do I need to remember until I find its partner?'. That item goes on the stack. When the partner arrives, pop and combine.",
      "Simulations such as asteroid collisions work because a new item only ever interacts with the top of the stack.",
    ],
    template: "stack = []\nfor x in items:\n    while stack and conflicts(stack[-1], x):\n        resolve(stack.pop(), x)\n    stack.append(x)",
    whenToUse: ["Nested or matching structure.", "Undoing or cancelling the latest item.", "Evaluating or decoding expressions."],
    pitfalls: ["Popping from an empty stack.", "Forgetting to process what is left on the stack at the end."],
    prerequisites: ["array-string"],
  },
  {
    slug: "queue",
    title: "Queue",
    folder: "Queue",
    summary: "First in, first out: process things in the order they arrived.",
    explanation: [
      "A queue adds at the back and removes from the front. Use a deque (double-ended queue) so both operations are O(1); removing from the front of a plain list is O(n).",
      "Queues model fairness and time order: recent requests inside a time window, or two groups taking turns. Expired items leave from the front.",
      "The same structure drives breadth-first search, where the queue holds the frontier of nodes to visit next.",
    ],
    template: "from collections import deque\nq = deque()\nq.append(x)        # enqueue\nwhile q and expired(q[0]):\n    q.popleft()        # dequeue",
    whenToUse: ["Sliding time window of events.", "Turn-based simulations.", "Level-by-level traversal."],
    pitfalls: ["Using list.pop(0), which is O(n).", "Not re-adding a survivor when it should go to the back of the line."],
    prerequisites: ["array-string"],
  },
  {
    slug: "linked-list",
    title: "Linked lists",
    folder: "Linked List",
    summary: "Nodes joined by next pointers: rewire pointers instead of moving data.",
    explanation: [
      "You reach a node only by walking from the head, so there is no random access. The tools are a dummy head node (so the first node needs no special case), a slow and fast pointer pair, and careful pointer rewiring.",
      "To reverse a list, keep prev, current and next. Save current.next, point current at prev, then step forward. Many other problems reuse this move.",
      "Fast and slow pointers find the middle: when fast reaches the end, slow is in the middle. Always save a node's next before you overwrite it.",
    ],
    template: "prev, cur = None, head\nwhile cur:\n    nxt = cur.next\n    cur.next = prev\n    prev, cur = cur, nxt\nreturn prev",
    whenToUse: ["Reversing, splitting or merging sequences.", "Finding the middle or a cycle.", "Removing nodes without extra memory."],
    pitfalls: ["Losing the rest of the list by overwriting next too early.", "Not handling an empty or single-node list.", "Forgetting to set the last node's next to None."],
    prerequisites: ["two-pointers"],
  },
  {
    slug: "monotonic-stack",
    title: "Monotonic stack",
    folder: "Monotonic Stack",
    summary: "A stack kept in sorted order so you can find the next greater or smaller value in one pass.",
    explanation: [
      "Keep the stack always increasing or always decreasing. When a new value breaks that order, pop the items it beats and answer their question: it is their next greater (or smaller) element.",
      "Store indexes rather than values so you can compute distances such as 'how many days until a warmer day'.",
      "Each element is pushed once and popped once, so the whole scan is O(n) even though there is a while loop inside the for loop.",
    ],
    template: "stack = []   # indexes, values decreasing\nfor i, x in enumerate(a):\n    while stack and a[stack[-1]] < x:\n        j = stack.pop()\n        answer[j] = i - j\n    stack.append(i)",
    whenToUse: ["Next greater or smaller element.", "Spans and 'days until' questions.", "Largest rectangle style problems."],
    pitfalls: ["Choosing the wrong direction (increasing vs decreasing).", "Using < when equal values should also be popped (or the reverse).", "Forgetting leftovers have no answer."],
    prerequisites: ["stack"],
  },
];
