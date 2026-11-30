import { concepts } from "./concepts";
import { extraSqlLessons } from "./extra-sql-lessons";

const folders = [
  ["Foundations", "Tables, rows, and data types"],
  ["Querying basics", "Choose columns and order the result"],
  ["Filtering and NULL", "Decide which rows stay"],
  ["Functions", "Transform values and handle missing data"],
  ["Joins", "Connect rows across tables"],
  ["Aggregation", "Turn groups of rows into summaries"],
  ["Subqueries and sets", "Compose queries and combine results"],
  ["Advanced", "Analyze rows with windows, ranks, and more"],
  ["Schema design", "Model relationships and protect data integrity"],
  ["Working with data", "Write and manage data safely"],
  ["Transactions", "Make changes reliable under concurrency"],
  ["Query performance", "Read plans and reason about indexes"],
] as const;

const lessons = [...concepts, ...extraSqlLessons];

export const courseFolders = folders.map(([title, description]) => ({
  title,
  description,
  lessons: lessons.filter((lesson) => lesson.group === title),
}));

export const courseLessons = courseFolders.flatMap((folder) => folder.lessons);

if (courseFolders.some((folder) => !folder.lessons.length) || courseLessons.length !== lessons.length) {
  throw new Error("Every course folder must contain lessons, and every lesson must belong to a course folder.");
}

export function getCourseLesson(slug: string) {
  return courseLessons.find((lesson) => lesson.slug === slug);
}