export const passScore = 8;
// Bump the key version if the questions or passing criteria change.
export const passStorageKey = "sql50.certificate.quiz.v1";
export const passStorageValue = "passed";

export type QuizQuestion = {
  id: string;
  topic: string;
  prompt: string;
  sql?: string;
  choices: readonly [string, string, string, string];
  codeChoices?: boolean;
  correct: 0 | 1 | 2 | 3;
  hint: string;
  explanation: string;
};

export const questions: readonly QuizQuestion[] = [
  {
    id: "row-filter",
    topic: "Boolean filters",
    prompt: "Which filter selects only zines that have at least 20 pages and are in stock?",
    choices: [
      "WHERE pages > 20 AND in_stock = TRUE",
      "WHERE pages >= 20 AND in_stock = TRUE",
      "WHERE pages >= 20 OR in_stock = TRUE",
      "WHERE pages <= 20 AND in_stock = TRUE",
    ],
    codeChoices: true,
    correct: 1,
    hint: "Check what happens to an in-stock zine with exactly 20 pages and to a 30-page zine that is out of stock.",
    explanation: "The >= operator includes exactly 20 pages, and AND requires the stock check to be true as well.",
  },
  {
    id: "count-null",
    topic: "Counting with NULLs",
    prompt: "A table of pottery pieces has four rows. Two have a firing date, and the other two have NULL for fired_on. What pair does this query return?",
    sql: "SELECT COUNT(*), COUNT(fired_on)\nFROM pottery_pieces;",
    choices: ["(2, 2)", "(4, 4)", "(2, 4)", "(4, 2)"],
    correct: 3,
    hint: "Ask whether each count is measuring whole rows or values in a particular column.",
    explanation: "COUNT(*) counts all four rows. COUNT(fired_on) counts only the two rows where fired_on is not NULL.",
  },
  {
    id: "left-join",
    topic: "LEFT JOIN cardinality",
    prompt: "There are two garden plots. Plot 4 has two soil samples and plot 9 has none. How many rows does this query return?",
    sql: "SELECT p.id, s.id\nFROM garden_plots AS p\nLEFT JOIN soil_samples AS s ON s.plot_id = p.id;",
    choices: ["3 rows", "2 rows", "1 row", "4 rows"],
    correct: 0,
    hint: "Work out what one left-side row contributes when it matches twice and when it has no match.",
    explanation: "Plot 4 contributes one row per matching sample. Plot 9 still contributes one row, with NULL in the sample column.",
  },
  {
    id: "group-filter",
    topic: "Filtering groups",
    prompt: "Each wax casting has a mold and a weight in grams. Which clause would you append to keep only molds with a combined weight of at least 500 grams?",
    sql: "SELECT mold, SUM(grams)\nFROM wax_casts\nGROUP BY mold",
    choices: [
      "WHERE SUM(grams) >= 500",
      "HAVING COUNT(*) >= 500",
      "HAVING SUM(grams) >= 500",
      "ORDER BY SUM(grams) DESC",
    ],
    codeChoices: true,
    correct: 2,
    hint: "Decide when a mold's total becomes available and whether you want to count castings or add their weights.",
    explanation: "HAVING filters groups after aggregation. SUM(grams) adds the weights for each mold, and >= keeps exactly 500 grams too.",
  },
  {
    id: "distinct-pairs",
    topic: "DISTINCT on multiple columns",
    prompt: "The (fiber, dye) pairs in spool_swatches are (hemp, red), (hemp, red), (hemp, blue), and (cotton, red). How many rows does this query return?",
    sql: "SELECT DISTINCT fiber, dye\nFROM spool_swatches;",
    choices: ["2 rows", "3 rows", "4 rows", "1 row"],
    correct: 1,
    hint: "Compare whole output rows: do two rows with the same fiber but different dyes count as duplicates?",
    explanation: "DISTINCT compares the entire selected pair, so it removes only the extra (hemp, red) row.",
  },
  {
    id: "sort-ties",
    topic: "Sort order and tiebreakers",
    prompt: "A kite contest leaderboard should list the highest scores first. Ties should list the smaller entry ID first. Which sort gives that order?",
    choices: [
      "ORDER BY score DESC, entry_id ASC",
      "ORDER BY score ASC, entry_id DESC",
      "ORDER BY entry_id ASC, score DESC",
      "ORDER BY score DESC, entry_id DESC",
    ],
    codeChoices: true,
    correct: 0,
    hint: "Pick the column that decides the order first, then consider which direction you need for equal scores.",
    explanation: "SQL sorts by the first key before using the second key to break ties. DESC puts the largest score first; ASC puts the smallest entry ID first.",
  },
  {
    id: "case-order",
    topic: "CASE evaluation order",
    prompt: "What label does this CASE expression return for a greenhouse reading with humidity = 85?",
    sql: "CASE\n  WHEN humidity >= 60 THEN 'damp'\n  WHEN humidity >= 80 THEN 'soaked'\n  ELSE 'dry'\nEND",
    choices: ["soaked", "dry", "NULL", "damp"],
    correct: 3,
    hint: "Both comparisons can be true. Consider whether CASE uses clause order or picks the more specific match.",
    explanation: "CASE returns the result of the first true WHEN. The >= 60 branch is first, so the >= 80 branch is not reached.",
  },
  {
    id: "exists",
    topic: "Correlated EXISTS",
    prompt: "Batch 1 has two temperature checks, batch 2 has none, and batch 3 has one. What IDs does this query return, ignoring order?",
    sql: "SELECT b.id\nFROM kiln_batches AS b\nWHERE EXISTS (\n  SELECT 1 FROM temperature_checks AS t\n  WHERE t.batch_id = b.id\n);",
    choices: ["2 only", "1, 1, and 3", "1 and 3, once each", "1 only"],
    correct: 2,
    hint: "Think about whether the subquery supplies output rows or just tests a condition for each outer row.",
    explanation: "EXISTS is true if at least one check matches a batch. It does not duplicate batch 1 or keep batch 2.",
  },
  {
    id: "window-partition",
    topic: "Window partitions",
    prompt: "Each reading of a wind chime has a distinct reading_id. What does this expression compute for each reading?",
    sql: "ROW_NUMBER() OVER (PARTITION BY chime_id ORDER BY reading_id)",
    choices: [
      "A number starting at 1 for each chime, in reading ID order",
      "A single sequence across all chimes, in reading ID order",
      "The total number of readings for that chime",
      "One output row per chime, for its smallest reading ID",
    ],
    correct: 0,
    hint: "Consider which rows are numbered together, and whether a window function collapses rows like GROUP BY does.",
    explanation: "PARTITION BY restarts ROW_NUMBER() for each chime. The window's ORDER BY assigns numbers in ascending reading_id order without removing any rows.",
  },
  {
    id: "union-all",
    topic: "Combining results with UNION ALL",
    prompt: "A trail crew's morning log lists Aspen and Fern. Its evening log lists Fern and Moss. How many rows does this query return?",
    sql: "SELECT trail_name FROM morning_log\nUNION ALL\nSELECT trail_name FROM evening_log;",
    choices: ["3 rows", "1 row", "2 rows", "4 rows"],
    correct: 3,
    hint: "Check whether adding ALL makes combining result sets keep or remove repeated rows.",
    explanation: "UNION ALL keeps every row from both logs, including both occurrences of Fern. Plain UNION would remove the duplicate.",
  },
];