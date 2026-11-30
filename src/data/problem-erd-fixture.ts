import type { CellValue, ColumnDef, TableSchema } from "@/components/sql-3d-engine/types";

// This reads the small CREATE TABLE / INSERT ... VALUES subset used by TEST_CASES.
// It does not execute SQL. Unsupported syntax fails rather than silently dropping data.
const identifier = "[A-Za-z_][A-Za-z_0-9]*";
const sqlTypes: Record<string, ColumnDef["type"]> = {
  INT: "INT",
  BIGINT: "INT",
  NUMERIC: "DECIMAL",
  TEXT: "VARCHAR",
  VARCHAR: "VARCHAR",
  CHAR: "VARCHAR",
  BOOLEAN: "BOOLEAN",
  DATE: "DATE",
  TIMESTAMP: "DATE",
};

const createTable = new RegExp(`^CREATE\\s+TABLE\\s+(${identifier})\\s*\\(([\\s\\S]*)\\)$`, "i");
const insertRows = new RegExp(`^INSERT\\s+INTO\\s+(${identifier})\\s+VALUES\\s*([\\s\\S]+)$`, "i");
const columnDefinition = new RegExp(
  `^(${identifier})\\s+(${identifier})(\\s*\\(\\s*\\d+(?:\\s*,\\s*\\d+)?\\s*\\))?(?:\\s+(PRIMARY\\s+KEY))?$`,
  "i",
);

function splitSql(sql: string, delimiter: ";" | ","): string[] {
  const parts: string[] = [];
  let quoted = false;
  let depth = 0;
  let start = 0;

  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    if (char === "'") {
      if (quoted && sql[i + 1] === "'") i++;
      else quoted = !quoted;
    } else if (!quoted) {
      if (char === "(") depth++;
      else if (char === ")") {
        depth--;
        if (depth < 0) throw new Error("Unbalanced parentheses");
      } else if (char === delimiter && depth === 0) {
        parts.push(sql.slice(start, i).trim());
        start = i + 1;
      }
    }
  }
  if (quoted || depth !== 0) throw new Error("Unterminated SQL string or parenthesized list");
  parts.push(sql.slice(start).trim());
  return parts;
}

function readLiteral(sql: string, column: ColumnDef): CellValue {
  if (/^NULL$/i.test(sql)) return null;
  if (/^'(?:[^']|'')*'$/.test(sql)) return sql.slice(1, -1).replaceAll("''", "'");
  if (/^(TRUE|FALSE)$/i.test(sql)) return /^TRUE$/i.test(sql);
  if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(sql)) {
    const value = Number(sql);
    // Preserve exact decimals (including scale), and avoid rounding large integers.
    return column.type === "DECIMAL" || !Number.isSafeInteger(value) ? sql : value;
  }
  throw new Error(`Unsupported VALUES literal: ${sql}`);
}

export function readProblemErdFixture(setup: string): TableSchema[] {
  const tables = new Map<string, TableSchema>();

  for (const statement of splitSql(setup, ";")) {
    if (!statement) continue;
    const create = createTable.exec(statement);
    if (create) {
      const [, name, schema] = create;
      const key = name.toLowerCase();
      if (tables.has(key)) throw new Error(`Duplicate table: ${name}`);
      const columns = splitSql(schema, ",").map((definition): ColumnDef => {
        const match = columnDefinition.exec(definition);
        if (!match) throw new Error(`Unsupported column definition: ${definition}`);
        const [, name, base, parameters, primaryKey] = match;
        const typeName = base.toUpperCase();
        if (!Object.hasOwn(sqlTypes, typeName)) throw new Error(`Unsupported SQL type: ${base}`);
        return {
          name,
          type: sqlTypes[typeName],
          sqlType: typeName + (parameters?.replace(/\s/g, "") ?? ""),
          ...(primaryKey ? { isPrimary: true } : {}),
        };
      });
      tables.set(key, { name, columns, rows: [] });
      continue;
    }

    const insert = insertRows.exec(statement);
    if (!insert) throw new Error(`Unsupported fixture statement: ${statement}`);
    const [, name, tuples] = insert;
    const key = name.toLowerCase();
    const table = tables.get(key);
    if (!table) throw new Error(`INSERT refers to an unknown table: ${name}`);
    for (const tuple of splitSql(tuples, ",")) {
      if (!tuple.startsWith("(") || !tuple.endsWith(")")) throw new Error(`Expected VALUES tuple: ${tuple}`);
      const literals = splitSql(tuple.slice(1, -1), ",");
      if (literals.length !== table.columns.length) throw new Error(`Wrong number of values for ${name}: ${tuple}`);
      const values = Object.fromEntries(table.columns.map((c, i) => [c.name, readLiteral(literals[i], c)]));
      table.rows.push({ id: `${key}-${table.rows.length + 1}`, values });
    }
  }

  if (tables.size === 0) throw new Error("Fixture contains no CREATE TABLE statements");
  return [...tables.values()];
}