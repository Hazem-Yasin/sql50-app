import type { ConceptScenario } from "@/components/sql-3d-engine/concept-scenarios";
import type { CellValue, ColumnDef, ExecutionStep, TableRow, TableSchema } from "@/components/sql-3d-engine/types";
import { readProblemErdFixture } from "./problem-erd-fixture";
import type { Problem } from "./problems";
import { TEST_CASES } from "./test-cases";
import { problemErdWalkthrough } from "./problem-erd-walkthrough";

type ColumnRef = [table: string, column: string];
type Join = [from: ColumnRef, to: ColumnRef];

// These are comparisons in the solutions, not FK constraints (the fixtures declare none).
// Self-joins use one physical table box; aliases are explained in the walkthrough.
const joins: Partial<Record<number, Join[]>> = {
  1378: [[["EmployeeUNI", "id"], ["Employees", "id"]]],
  1068: [[["Sales", "product_id"], ["Product", "product_id"]]],
  1581: [[["Transactions", "visit_id"], ["Visits", "visit_id"]]],
  197: [[["Weather", "recordDate"], ["Weather", "recordDate"]]],
  1661: [
    [["Activity", "machine_id"], ["Activity", "machine_id"]],
    [["Activity", "process_id"], ["Activity", "process_id"]],
  ],
  577: [[["Bonus", "empId"], ["Employee", "empId"]]],
  1280: [
    [["Examinations", "student_id"], ["Students", "student_id"]],
    [["Examinations", "subject_name"], ["Subjects", "subject_name"]],
  ],
  570: [[["Employee", "managerId"], ["Employee", "id"]]],
  1934: [[["Confirmations", "user_id"], ["Signups", "user_id"]]],
  1251: [
    [["UnitsSold", "product_id"], ["Prices", "product_id"]],
    [["UnitsSold", "purchase_date"], ["Prices", "start_date"]],
    [["UnitsSold", "purchase_date"], ["Prices", "end_date"]],
  ],
  1075: [[["Project", "employee_id"], ["Employee", "employee_id"]]],
  550: [
    [["Activity", "player_id"], ["Activity", "player_id"]],
    [["Activity", "event_date"], ["Activity", "event_date"]],
  ],
  1731: [[["Employees", "reports_to"], ["Employees", "employee_id"]]],
  180: [
    [["Logs", "id"], ["Logs", "id"]],
    [["Logs", "num"], ["Logs", "num"]],
  ],
  1164: [[["Products", "product_id"], ["Products", "product_id"]]],
  1978: [[["Employees", "manager_id"], ["Employees", "employee_id"]]],
  1341: [
    [["MovieRating", "movie_id"], ["Movies", "movie_id"]],
    [["MovieRating", "user_id"], ["Users", "user_id"]],
  ],
  185: [[["Employee", "departmentId"], ["Department", "id"]]],
  196: [[["Person", "email"], ["Person", "email"]]],
  1327: [[["Orders", "product_id"], ["Products", "product_id"]]],
};

const fixtureById = new Map(TEST_CASES.map((fixture) => [fixture.id, fixture]));
const colors = ["#3b82f6", "#8b5cf6", "#d97706"];

function isCellValue(value: unknown): value is CellValue {
  return value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean";
}

function outputSchema(expected: TableRow[], tables: TableSchema[]): ColumnDef[] {
  return Object.keys(expected[0]?.values ?? {}).map((name) => {
    const value = expected.find((row) => row.values[name] != null)?.values[name];
    // Output column types are display hints derived from sample values, not DDL assertions.
    const type = typeof value === "number" ? (Number.isInteger(value) ? "INT" : "DECIMAL")
      : typeof value === "boolean" ? "BOOLEAN"
      : typeof value === "string" && /^-?\d+\.\d+$/.test(value) ? "DECIMAL"
      : typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? "DATE"
      : value == null ? tables.flatMap((table) => table.columns).find((column) => column.name === name)?.type ?? "VARCHAR"
      : "VARCHAR";
    return { name, type };
  });
}

/** Build the serializable ERD data on the static problem page, from its verifier fixture. */
export function getProblemErdScenario(problem: Problem): ConceptScenario {
  const fixture = fixtureById.get(problem.id);
  if (!fixture) throw new Error(`No SQL fixture for problem ${problem.id}`);

  const { tables, result } = (() => {
    try {
      return {
        tables: readProblemErdFixture(fixture.setup),
        result: fixture.expected.map((row, i): TableRow => ({
          id: `result-${i + 1}`,
          values: Object.fromEntries(Object.entries(row).map(([column, value]) => {
            if (!isCellValue(value)) throw new Error(`Non-scalar expected value for ${column}`);
            return [column, value];
          })),
        })),
      };
    } catch (cause) {
      throw new Error(`Cannot build ERD for problem ${problem.id}`, { cause });
    }
  })();

  tables.forEach((table, i) => {
    table.color = colors[i % colors.length];
    table.position = [(i - (tables.length - 1) / 2) * 12, 0, -3];
  });

  const indexOf = ([name, column]: ColumnRef) => {
    const index = tables.findIndex((table) => table.name === name);
    if (index < 0 || !tables[index].columns.some((c) => c.name === column)) {
      throw new Error(`Invalid ERD relation for ${problem.id}: ${name}.${column}`);
    }
    return index;
  };
  const erdRelations: NonNullable<ConceptScenario["erdRelations"]> = (joins[problem.id] ?? []).map(([from, to]) => ({
    fromTable: indexOf(from), fromColumn: from[1],
    toTable: indexOf(to), toColumn: to[1],
    kind: "query",
  }));

  const walkthrough = problemErdWalkthrough(problem.id, tables, result);
  const inspect: Omit<ExecutionStep, "id">[] = walkthrough ? [{
    type: "CREATE_TABLE",
    title: "Inspect the sample tables",
    narration: tables.map((table) => `${table.name}: ${table.rows.length} sample rows`).join(" · "),
  }, ...walkthrough] : tables.map((table) => ({
    type: "CREATE_TABLE",
    title: `Inspect ${table.name}`,
    narration: `This test fixture supplies ${table.rows.length} sample ${table.rows.length === 1 ? "row" : "rows"} for ${table.name}.`,
    activeTable: table.name,
    activeRowIds: table.rows.map((row) => row.id),
  }));

  const steps = inspect.map((step, id): ExecutionStep => ({ resultRowsSnapshot: [], ...step, id }));
  steps.push({
    id: steps.length,
    type: "COMPLETE",
    title: "Expected sample output",
    narration: problem.id === 196
      ? `The fixture checks the ${result.length} rows remaining after DELETE.`
      : `The fixture expects ${result.length} ${result.length === 1 ? "row" : "rows"} for these inputs.`,
    resultRowsSnapshot: result,
  });

  return {
    title: `${problem.id}: ${problem.title}`,
    tables,
    erdRelations,
    outputColumns: outputSchema(result, tables),
    outputPosition: [0, 0, 7],
    steps,
  };
}