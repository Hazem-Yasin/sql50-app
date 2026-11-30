// Node 24: `node scripts/problem-erd-check.mjs`
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { PGlite } from "@electric-sql/pglite";
import { TEST_CASES } from "../src/data/test-cases.ts";

// Next resolves extensionless TS imports; native Node needs the extension.
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.includes("/src/data/") && /^\.\/[\w-]+$/.test(specifier)) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});
const { getProblemErdScenario } = await import("../src/data/problem-erd.ts");
const { readProblemErdFixture } = await import("../src/data/problem-erd-fixture.ts");
hooks.deregister();

const { problems } = JSON.parse(readFileSync(new URL("../src/data/problems.json", import.meta.url), "utf8"));
const fixtures = new Map(TEST_CASES.map((fixture) => [fixture.id, fixture]));
assert.equal(problems.length, 50);
assert.equal(fixtures.size, TEST_CASES.length, "duplicate fixture IDs");
assert.deepEqual([...fixtures.keys()].sort(), problems.map((problem) => problem.id).sort());

const knownEdges = new Map([
  [1280, ["Examinations.student_id → Students.student_id", "Examinations.subject_name → Subjects.subject_name"]],
  [570, ["Employee.managerId → Employee.id"]],
  [1934, ["Confirmations.user_id → Signups.user_id"]],
]);

const parserExample = readProblemErdFixture(`
  CREATE TABLE Example (id BIGINT PRIMARY KEY, note TEXT, scale NUMERIC(10, 2));
  INSERT INTO Example VALUES (9007199254740993, 'comma, (paren); it''s quoted', 4.20), (2, '', NULL);
`)[0];
assert.deepEqual(parserExample.columns.map((col) => col.sqlType), ["BIGINT", "TEXT", "NUMERIC(10,2)"]);
assert.deepEqual(parserExample.rows.map((row) => row.values), [
  { id: "9007199254740993", note: "comma, (paren); it's quoted", scale: "4.20" },
  { id: 2, note: "", scale: null },
]);
assert.throws(() => readProblemErdFixture("CREATE TABLE Example (name TEXT); INSERT INTO Example VALUES ('bad);"));

const canonicalType = (sql) => sql.replace(/\bINT\b/g, "INTEGER").replace(/\bCHAR\(/g, "CHARACTER(")
  .replace(/^TIMESTAMP$/, "TIMESTAMP WITHOUT TIME ZONE");
const scalar = (v) => v instanceof Date
  ? v.toISOString().replace(/T00:00:00\.000Z$/, "").replace("T", " ").replace(/\.000Z$/, "")
  : v == null ? v : String(v);
const rowKey = (row) => JSON.stringify(Object.entries(row).sort().map(([k, v]) => [k, scalar(v)]));
const db = new PGlite();

try {
  for (const problem of problems) {
    const fixture = fixtures.get(problem.id);
    const scenario = getProblemErdScenario(problem);
    const schema = `fixture_${problem.id}`;
    await db.exec(`CREATE SCHEMA ${schema}; SET search_path TO ${schema}; SET TIME ZONE 'UTC'`);
    await db.exec(fixture.setup);

    const { rows: tables } = await db.query("SELECT tablename FROM pg_tables WHERE schemaname = $1", [schema]);
    assert.deepEqual(scenario.tables.map((t) => t.name.toLowerCase()).sort(), tables.map((t) => t.tablename).sort());
    const rowIds = new Set();
    for (const table of scenario.tables) {
      const { rows: columns } = await db.query(`
        SELECT a.attname, format_type(a.atttypid, a.atttypmod) AS type,
               EXISTS (SELECT 1 FROM pg_index i WHERE i.indrelid = a.attrelid AND i.indisprimary
                       AND a.attnum = ANY(i.indkey)) AS pk
        FROM pg_attribute a WHERE a.attrelid = $1::regclass AND a.attnum > 0 AND NOT a.attisdropped
        ORDER BY a.attnum
      `, [table.name]);
      assert.deepEqual(table.columns.map((col) => ({
        attname: col.name.toLowerCase(), type: canonicalType(col.sqlType).toLowerCase(), pk: !!col.isPrimary,
      })), columns, `${problem.id}: columns for ${table.name}`);

      // Read each cell as SQL text to preserve numeric scale and date/time spelling.
      const textCols = columns.map((col) => `"${col.attname}"::text AS "${col.attname}"`).join(", ");
      const seed = (await db.query(`SELECT ${textCols} FROM "${table.name.toLowerCase()}"`)).rows;
      const parsed = table.rows.map((row) => {
        assert.ok(!rowIds.has(row.id), `${problem.id}: duplicate row ID ${row.id}`);
        rowIds.add(row.id);
        return Object.fromEntries(Object.entries(row.values).map(([key, value]) => [key.toLowerCase(), value]));
      });
      assert.deepEqual(parsed.map(rowKey).sort(), seed.map(rowKey).sort(), `${problem.id}: rows for ${table.name}`);
    }

    for (const relation of scenario.erdRelations) {
      assert.ok(scenario.tables[relation.fromTable]?.columns.some((col) => col.name === relation.fromColumn));
      assert.ok(scenario.tables[relation.toTable]?.columns.some((col) => col.name === relation.toColumn));
      assert.equal(relation.kind, "query", "join conditions are not declared foreign keys in these fixtures");
    }
    if (knownEdges.has(problem.id)) {
      assert.deepEqual(scenario.erdRelations.map((edge) => {
        const from = `${scenario.tables[edge.fromTable].name}.${edge.fromColumn}`;
        const to = `${scenario.tables[edge.toTable].name}.${edge.toColumn}`;
        return `${from} → ${to}`;
      }), knownEdges.get(problem.id));
      assert.ok(scenario.steps.some((step) => step.matchedRowPair), `${problem.id}: missing illustrated join`);
    }
    const final = scenario.steps.at(-1).resultRowsSnapshot;
    for (const step of scenario.steps) {
      for (const id of [...(step.activeRowIds ?? []), ...(step.matchedRowPair ?? [])]) {
        assert.ok(rowIds.has(id), `${problem.id}: unknown highlighted row ${id}`);
      }
      for (const row of step.resultRowsSnapshot ?? []) {
        assert.deepEqual(row, final.find((r) => r.id === row.id), `${problem.id}: inconsistent result preview`);
      }
      for (const flow of step.resultFlow ?? []) {
        assert.ok(step.resultRowsSnapshot?.some((row) => row.id === flow.resultRowId), `${problem.id}: missing flow target`);
        assert.ok(flow.sourceRowIds.length && flow.sourceRowIds.every((id) => rowIds.has(id)), `${problem.id}: invalid flow source`);
      }
    }
    if (problem.id === 2356) {
      const flows = scenario.steps.flatMap((step) => step.resultFlow ?? []);
      assert.deepEqual(flows.map((flow) => flow.sourceRowIds.length), [3, 4]);
      for (const flow of flows) {
        const output = final.find((row) => row.id === flow.resultRowId).values;
        const inputs = scenario.tables[0].rows.filter((row) => flow.sourceRowIds.includes(row.id));
        assert.ok(inputs.every((row) => row.values.teacher_id === output.teacher_id));
        assert.equal(new Set(inputs.map((row) => row.values.subject_id)).size, output.cnt);
      }
    }
    const expected = final.map((row) => row.values);
    assert.deepEqual(expected, fixture.expected, `${problem.id}: expected sample output`);
    assert.deepEqual(scenario.outputColumns.map((col) => col.name), Object.keys(expected[0] ?? {}));

    // DELETE's fixture appends a SELECT to check the rows remaining after the mutation.
    const actual = (await db.exec(problem.id === 196 ? fixture.solution : problem.postgresql)).at(-1).rows;
    const actualKeys = actual.map(rowKey);
    const expectedKeys = fixture.expected.map(rowKey);
    if (!fixture.ordered) {
      actualKeys.sort();
      expectedKeys.sort();
    }
    assert.deepEqual(actualKeys, expectedKeys, `${problem.id}: executed solution output`);
  }
} finally {
  await db.close();
}

console.log("Checked ERD fixture schemas, inputs, relations, highlights and output for all 50 problems.");