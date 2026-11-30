export interface ConceptPrediction {
  prompt: string;
  choices: string[];
  correct: number;
  hint: string;
  explanation: string;
}

export const conceptPredictions: Partial<Record<string, ConceptPrediction>> = {
  "inner-join": {
    prompt: "Lamp appears once in Product and matches two rows in Sales. How many result rows will the INNER JOIN return for Lamp?",
    choices: ["Zero", "One", "Two"],
    correct: 2,
    hint: "Does the join return one row per product or one per matching pair?",
    explanation: "Each matching sale makes its own pair with Lamp, so Lamp appears twice. Watch the first two matches in the diagram.",
  },
  "left-join": {
    prompt: "Visit 2 has no transactions. What happens to it immediately after Visits LEFT JOIN Transactions, before any WHERE filter?",
    choices: ["It stays with NULL transaction columns", "It disappears", "It stays with transaction values set to 0"],
    correct: 0,
    hint: "Think about which side of the join Visits is on and how SQL represents missing values.",
    explanation: "The left join keeps Visit 2 and fills the transaction columns with NULL. The next filter uses that NULL to find visits without transactions.",
  },
  "group-by-having": {
    prompt: "Math has five enrollments and Art has two. Which class names survive GROUP BY class HAVING COUNT(student) >= 5?",
    choices: ["Both Math and Art", "Math only", "Neither class"],
    correct: 1,
    hint: "Apply the threshold to each group separately, and check whether exactly five qualifies.",
    explanation: "Math has exactly five and passes. Art has two and is removed as a group. The result has one row: Math.",
  },
};