// Run with Node 24: node scripts/check-practice-samples.mjs
import assert from "node:assert/strict";
import { TEST_CASES } from "../src/data/test-cases.ts";
import catalog from "../src/data/problems.json" with { type: "json" };
import { checkSampleQuery } from "../src/lib/sample-check.ts";

const fixtures = new Map(TEST_CASES.map(({ id, setup, ordered, expected }) => [id, { id, setup, ordered, expected }]));
const references = new Map(catalog.problems.map(({ id, postgresql }) => [id, postgresql]));
assert.equal(TEST_CASES.length, 50);
assert.equal(catalog.problems.length, 50);
assert.equal(fixtures.size, 50);
assert.deepEqual(new Set(references.keys()), new Set(fixtures.keys()));

async function run(label, fixture, sql, status, privateText = []) {
  const result = await checkSampleQuery(fixture, sql);
  assert.deepEqual(Object.keys(result).sort(), ["message", "status"], label);
  assert.equal(result.status, status, label);
  assert.equal(typeof result.message, "string", label);
  assert.ok(result.message.length > 0, label);
  for (const text of privateText) {
    assert.ok(!result.message.includes(text), `${label}: feedback disclosed private text`);
  }
}

let catalogPassed = 0;
for (const [id, sql] of references) {
  await run(`Catalog reference ${id}`, fixtures.get(id), sql, "pass");
  catalogPassed++;
}
console.log(`${catalogPassed}/${references.size} catalog references passed.`);

const repeated = {
  id: 0,
  setup: "CREATE TABLE sample (position int, cell text); INSERT INTO sample VALUES (1, '001'), (2, NULL), (3, '001');",
  expected: [{ cell: "001" }, { cell: null }, { cell: "001" }],
};
const alias = fixtures.get(176);
const deletion = fixtures.get(196);
const cases = [
  ["unordered rows can be reversed", repeated, "SELECT cell FROM sample ORDER BY cell DESC", "pass"],
  ["ordered rows can match", { ...repeated, ordered: true }, "SELECT cell FROM sample ORDER BY position", "pass"],
  ["ordered rows must not be permuted", { ...repeated, ordered: true }, "SELECT cell FROM sample ORDER BY cell DESC", "fail"],
  ["duplicates must match even at the same row count", repeated, "SELECT CASE WHEN position = 3 THEN NULL ELSE cell END AS cell FROM sample", "fail"],
  ["wrong row count", repeated, "SELECT DISTINCT cell FROM sample", "fail"],
  ["NULL differs from its text spelling", repeated, "SELECT COALESCE(cell, 'NULL') AS cell FROM sample", "fail"],
  ["numeric-looking text is exact", repeated, "SELECT cell::int::text AS cell FROM sample", "fail"],
  ["whitespace in text is exact", repeated, "SELECT cell || ' ' AS cell FROM sample", "fail"],
  ["wrong column name", repeated, "SELECT cell AS wrong FROM sample", "fail"],
  ["duplicate output names", repeated, "SELECT cell, cell FROM sample", "fail"],
  ["column names checked with zero returned rows", repeated, "SELECT cell AS wrong FROM sample WHERE false", "fail"],
  ["empty expected result requires a result set", { ...repeated, expected: [] }, "DELETE FROM sample", "fail"],
  ["empty result set can match", { ...repeated, expected: [] }, "SELECT cell FROM sample WHERE false", "pass"],
  ["requested mixed-case alias must be exact", alias, references.get(176).replaceAll('"SecondHighestSalary"', "SecondHighestSalary"), "fail"],
  ["semicolon inside a literal", { ...repeated, expected: [{ cell: "a;b" }] }, "SELECT 'a;b' AS cell; -- trailing comment", "pass"],
  ["one statement only", repeated, "SELECT cell FROM sample; SELECT cell FROM sample;", "error"],
  ["empty submission", repeated, "   ", "error"],
  ["typed numeric scale does not matter", { ...repeated, expected: [{ cell: "1.230" }] }, "SELECT 1.23 AS cell", "pass"],
  ["exact BIGINT comparison", { ...repeated, expected: [{ cell: "9007199254740993" }] }, "SELECT 9007199254740992::bigint AS cell", "fail"],
  ["failed results do not disclose values", { ...repeated, expected: [{ cell: "fixture-private" }] }, "SELECT 'submission-private' AS cell", "fail", ["fixture-private", "submission-private"]],
  ["query errors do not disclose literals", repeated, "SELECT 'submission-private'::int AS cell", "error", ["submission-private"]],
  ["196 matching SELECT does not delete", deletion, "SELECT MIN(id) AS id, email FROM Person GROUP BY email ORDER BY id", "fail"],
  ["196 DELETE must not remove too many rows", deletion, "DELETE FROM Person", "fail"],
  ["196 DELETE must remove the right row", deletion, "DELETE FROM Person WHERE id = 1", "fail"],
  ["196 DELETE must actually change Person", deletion, "DELETE FROM Person WHERE false", "fail"],
  ["196 author DELETE runs against fresh seed data", deletion, "DELETE FROM Person WHERE id NOT IN (SELECT MIN(id) FROM Person GROUP BY email);", "pass"],
];

for (const args of cases) await run(...args);
console.log(`${cases.length}/${cases.length} checker regression cases passed.`);