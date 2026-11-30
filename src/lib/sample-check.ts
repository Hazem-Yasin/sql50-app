import { PGlite, types, type QueryOptions, type Results } from "@electric-sql/pglite";
import type { TestCase } from "../data/test-cases";

export type SampleFixture = Pick<TestCase, "id" | "setup" | "ordered" | "expected">;
export type SampleCheckResult = { status: "pass" | "fail" | "error"; message: string };

const NUMERIC_TYPES = new Set<number>([types.INT2, types.INT4, types.INT8, types.NUMERIC, types.FLOAT4, types.FLOAT8]);
const raw = (value: string) => value;
const RESULT_OPTIONS: QueryOptions = {
  rowMode: "array",
  // Keep BIGINT exact and DATE as PostgreSQL's ISO date string.
  parsers: { [types.INT8]: raw, [types.DATE]: raw, [types.JSON]: raw, [types.JSONB]: raw },
};

// NUMERIC is serialized as text by PGlite. Compare decimals without rounding
// through Number or normalizing ordinary text columns (e.g. "001").
function decimalKey(value: unknown): string | undefined {
  if (typeof value !== "number" && typeof value !== "bigint" && typeof value !== "string") return;
  const text = String(value);
  if (text === "NaN" || text === "Infinity" || text === "-Infinity") return text;
  const match = /^([+-]?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(text);
  if (!match) return;
  const [, sign, whole, fraction = "", exponent = "0"] = match;
  const digits = (whole + fraction).replace(/^0+/, "");
  if (!digits) return "0";
  const significant = digits.replace(/0+$/, "");
  const scale = Number(exponent) - fraction.length + digits.length - significant.length;
  return `${sign === "-" ? "-" : ""}${significant}e${scale}`;
}

function compareResult(result: Results<unknown[]>, { expected, ordered }: SampleFixture): SampleCheckResult {
  const { fields, rows } = result;
  const names = fields.map((field) => field.name);
  // An empty expected array has no column names to compare, but still requires a result set.
  if (!names.length || new Set(names).size !== names.length ||
      (expected.length > 0 && expected.some((row) =>
        Object.keys(row).length !== names.length || names.some((name) => !Object.hasOwn(row, name))))) {
    return { status: "fail", message: "The output columns don't match the sample." };
  }
  if (rows.length !== expected.length) {
    return { status: "fail", message: "The number of rows doesn't match the sample." };
  }

  const matches = (row: unknown[], target: Record<string, unknown>) => row.every((value, index) => {
    const expectedValue = target[names[index]];
    if (value === expectedValue) return true;
    if (!NUMERIC_TYPES.has(fields[index].dataTypeID)) return false;
    const key = decimalKey(value);
    return key !== undefined && key === decimalKey(expectedValue);
  });

  // Each expected row can be matched only once, so duplicates count.
  const remaining = new Set(expected.keys());
  const sameRows = rows.every((row) => {
    for (const candidate of remaining) {
      if (matches(row, expected[candidate])) {
        remaining.delete(candidate);
        return true;
      }
    }
    return false;
  });
  if (!sameRows) {
    return { status: "fail", message: "The row values don't match the sample." };
  }
  if (ordered && !rows.every((row, index) => matches(row, expected[index]))) {
    return { status: "fail", message: "The rows match, but their order differs. Check your ORDER BY." };
  }
  return { status: "pass", message: "Matches the sample." };
}

function submittedQueryError(error: unknown): SampleCheckResult {
  // PostgreSQL messages can include SQL text or data values. Use SQLSTATE only.
  const code = error instanceof Error && "code" in error ? error.code : undefined;
  switch (code) {
    case "42601": return { status: "error", message: "Submit one valid PostgreSQL statement." };
    case "42P01": return { status: "error", message: "The query refers to a table that doesn't exist." };
    case "42703": return { status: "error", message: "The query refers to a column that doesn't exist." };
    case "57014": return { status: "error", message: "The query was canceled or exceeded its time limit." };
    default: return { status: "error", message: "PostgreSQL couldn't run the submitted query." };
  }
}

export async function checkSampleQuery(fixture: SampleFixture, sql: string): Promise<SampleCheckResult> {
  if (!sql.trim()) return { status: "error", message: "Enter a SQL statement to check." };

  let db: PGlite | undefined;
  try {
    db = new PGlite("memory://");
    await db.exec(fixture.setup);
    // Best effort only: PGlite's in-process WASM execution is not a hard deadline.
    await db.exec("SET statement_timeout = '2s'");

    const isDeleteSample = fixture.id === 196;
    const before = isDeleteSample
      ? (await db.query<{ size: number }>("SELECT COUNT(*)::int AS size FROM public.person")).rows[0].size
      : 0;

    let result: Results<unknown[]>;
    try {
      // PostgreSQL's extended protocol enforces one statement, not a split on semicolons.
      result = await db.query<unknown[]>(sql, [], RESULT_OPTIONS);
    } catch (error) {
      return submittedQueryError(error);
    }

    if (isDeleteSample) {
      const mutationFailure = { status: "fail", message: "Use a DELETE statement that removes rows from Person." } as const;
      if (result.command !== "DELETE" || !result.affectedRows) return mutationFailure;
      result = await db.query<unknown[]>("SELECT * FROM public.person ORDER BY id", [], RESULT_OPTIONS);
      if (result.rows.length >= before) return mutationFailure;
    }

    return compareResult(result, fixture);
  } catch {
    return { status: "error", message: "The sample check couldn't complete." };
  } finally {
    await db?.close().catch(() => { /* Already closed or initialization failed. */ });
  }
}