import type { DsaExplanation } from "./dsa-types";

export const explanationsD2: DsaExplanation[] = [
  {
    id: 841,
    goal: "Check whether you can visit every room starting from room 0 using keys.",
    idea: ["Treat rooms as nodes and keys as edges.", "DFS or BFS from room 0 and check that you visited all rooms."],
    topics: ["graph-dfs"],
    time: "O(n + keys)", space: "O(n)",
    pitfalls: ["Not marking rooms as visited."],
  },
  {
    id: 547,
    goal: "Count the groups of directly or indirectly connected cities.",
    idea: ["Run DFS from each unvisited city and count the starts.", "Union-Find also works: the answer is the number of roots."],
    topics: ["graph-dfs", "union-find"],
    time: "O(n²)", space: "O(n)",
    pitfalls: ["Counting each connected pair instead of each component."],
  },
  {
    id: 1466,
    goal: "Reorient the fewest roads so every city can reach city 0.",
    idea: ["Build an undirected graph, remembering each edge's original direction.", "DFS from city 0: when you traverse an edge that points away from 0, it needs reversing."],
    topics: ["graph-dfs"],
    time: "O(n)", space: "O(n)",
    pitfalls: ["Ignoring edge direction."],
  },
  {
    id: 399,
    goal: "Answer division queries from a list of known ratios.",
    idea: ["Make a graph where a/b = k is an edge a -> b with weight k and b -> a with 1/k.", "A query is the product of weights along a path found with DFS or BFS."],
    topics: ["graph-dfs", "hash-map-set"],
    time: "O(q · (n + e))", space: "O(n + e)",
    pitfalls: ["Variables that never appear should return -1.0.", "Dividing a variable by itself is 1.0 only if it exists."],
  },
  {
    id: 1926,
    goal: "Find the fewest steps to an exit on the border of a maze.",
    idea: ["BFS from the entrance over open cells.", "The first border cell reached (not the entrance) gives the answer."],
    topics: ["graph-bfs"],
    time: "O(m·n)", space: "O(m·n)",
    pitfalls: ["Counting the entrance as an exit."],
  },
  {
    id: 994,
    goal: "Find the minutes until all oranges rot, or -1 if impossible.",
    idea: ["Start BFS with all rotten oranges in the queue at once.", "Each round rots the neighbouring fresh oranges; count rounds and finally check no fresh orange remains."],
    topics: ["graph-bfs"],
    time: "O(m·n)", space: "O(m·n)",
    pitfalls: ["Starting BFS from one rotten orange only.", "Off-by-one in the minute count."],
  },
];
