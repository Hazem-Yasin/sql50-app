import type { Concept } from "./concepts";
import type { ConceptScenario, ScenarioErdRelation } from "../components/sql-3d-engine/concept-scenarios";
import type { CellValue, ColumnDef, ExecutionStep, TableSchema } from "../components/sql-3d-engine/types";

const int = (name: string): ColumnDef => ({ name, type: "INT" });
const bigint = (name: string): ColumnDef => ({ ...int(name), sqlType: "BIGINT" });
const text = (name: string): ColumnDef => ({ name, type: "VARCHAR", sqlType: "TEXT" });
const decimal = (name: string): ColumnDef => ({ name, type: "DECIMAL" });
const date = (name: string): ColumnDef => ({ name, type: "DATE" });
const pk = (column: ColumnDef): ColumnDef => ({ ...column, isPrimary: true });
const fk = (column: ColumnDef): ColumnDef => ({ ...column, isForeign: true });

type Row = [id: string, ...values: CellValue[]];

function rows(columns: ColumnDef[], data: Row[]) {
  return data.map(([id, ...values]) => {
    if (values.length !== columns.length) throw new Error(`Wrong number of values in ERD row ${id}`);
    return { id, values: Object.fromEntries(columns.map(({ name }, i) => [name, values[i]])) };
  });
}

function table(name: string, columns: ColumnDef[], data: Row[]): TableSchema {
  return { name, columns, rows: rows(columns, data) };
}

// A self-join reads the same data twice, but each alias needs its own highlight IDs.
function as(source: TableSchema, alias: string): TableSchema {
  return { ...source, alias, rows: source.rows.map((row) => ({ ...row, id: `${alias}-${row.id}` })) };
}

function edge(
  kind: ScenarioErdRelation["kind"], fromTable: number, fromColumn: string, toTable: number, toColumn: string,
): ScenarioErdRelation {
  return { kind, fromTable, fromColumn, toTable, toColumn };
}

type WalkthroughStep = Omit<ExecutionStep, "id" | "resultRow" | "resultRowsSnapshot"> & {
  /** Number of additional final output rows revealed in this step. */
  emit?: number;
};

interface Example {
  tables: TableSchema[];
  columns: ColumnDef[];
  result: Row[];
  intro: string;
  finish: string;
  steps: WalkthroughStep[];
  relations?: ScenarioErdRelation[];
  /** Full SQL only for scenarios that adapt, rather than run, the catalog example. */
  sql?: string;
}

const weather = table("Weather", [pk(int("id")), date("recorddate"), int("temperature")], [
  ["jul31", 1, "2024-07-31", 18], ["aug1", 3, "2024-08-01", 22],
  ["aug3", 5, "2024-08-03", 30], ["aug4", 6, "2024-08-04", 25],
]);

const activity = table("Activity", [pk(int("machine_id")), pk(int("process_id")), pk(text("activity_type")), decimal("timestamp")], [
  ["1-start", 1, 1, "start", 1], ["1-end", 1, 1, "end", 2],
  ["2-start", 1, 2, "start", 3], ["2-end", 1, 2, "end", 6],
  ["3-start", 2, 1, "start", 5], ["3-end", 2, 1, "end", 7.5],
]);

const person = table("Person", [pk(int("id")), text("email")], [
  ["1", 1, "a@ex.com"], ["2", 2, "a@ex.com"], ["3", 3, "a@ex.com"], ["4", 4, "b@ex.com"],
]);

const priceColumns = [pk(int("product_id")), pk(date("start_date")), pk(date("end_date")), int("price")];
const unitsColumns = [int("product_id"), date("purchase_date"), int("units")];
const priceRelations = [
  edge("query", 1, "product_id", 0, "product_id"),
  edge("query", 1, "purchase_date", 0, "start_date"),
  edge("query", 1, "purchase_date", 0, "end_date"),
];

const examples: Partial<Record<string, Example>> = {
  "select-from": {
    tables: [table("World", [pk(text("name")), text("continent"), int("population")], [
      ["peru", "Peru", "S America", 34000000], ["ghana", "Ghana", "Africa", 33000000],
    ])],
    columns: [text("name"), int("population")],
    result: [["peru-out", "Peru", 34000000], ["ghana-out", "Ghana", 33000000]],
    intro: "World is the source. Its continent column is stored but not requested by SELECT.",
    finish: "Both input rows survive. Only name and population appear, in that column order.",
    steps: [
      { type: "SCAN_ROW", title: "Read from World", narration: "FROM supplies both rows; there is no WHERE clause.", activeRowIds: ["peru", "ghana"], sqlSnippet: "FROM World" },
      { type: "EMIT_RESULT", title: "Project the named columns", narration: "Copy name and population from each row without copying continent.", activeRowIds: ["peru", "ghana"], sqlSnippet: "SELECT name, population", emit: 2 },
    ],
  },
  aliases: {
    tables: [as(table("Views", [int("article_id"), int("author_id")], [
      ["a", 101, 7], ["b", 102, 7], ["c", 103, 9],
    ]), "v")],
    columns: [int("id")],
    result: [["a-out", 7], ["b-out", 7], ["c-out", 9]],
    sql: "SELECT v.author_id AS id\nFROM Views AS v;",
    intro: "Use one alias for the source table and a different alias for the output column.",
    finish: "The output column is named id, but Views.author_id remains unchanged and duplicate values remain.",
    steps: [
      { type: "SCAN_ROW", title: "Name the source v", narration: "v is a query-local name for Views; v.author_id refers to its author_id column.", activeRowIds: ["v-a", "v-b", "v-c"], sqlSnippet: "FROM Views AS v" },
      { type: "EMIT_RESULT", title: "Rename the selected column", narration: "AS id names the result column without changing any of its values.", activeRowIds: ["v-a", "v-b", "v-c"], sqlSnippet: "v.author_id AS id", emit: 3 },
    ],
  },
  "order-by-limit": {
    tables: [table("Employee", [pk(int("id")), int("salary")], [
      ["low", 1, 70000], ["top-a", 2, 100000], ["second", 3, 90000], ["top-b", 4, 100000],
    ])],
    columns: [int("salary")],
    result: [["second-out", 90000]],
    intro: "Find the second highest distinct salary, even when two employees tie for highest.",
    finish: "The one returned salary is 90000. The two employees at 100000 occupy only one distinct position.",
    steps: [
      { type: "GROUP_ROW", title: "Collapse the tied salary", narration: "DISTINCT keeps just one 100000. Descending order gives 100000, 90000, 70000.", activeRowIds: ["top-a", "top-b"], sqlSnippet: "SELECT DISTINCT salary FROM Employee ORDER BY salary DESC" },
      { type: "EVALUATE_PREDICATE", title: "Skip the top position", narration: "OFFSET 1 skips the first distinct salary, 100000.", activeRowIds: ["top-a", "top-b"], passedCondition: false, sqlSnippet: "OFFSET 1" },
      { type: "EMIT_RESULT", title: "Keep the next salary", narration: "LIMIT 1 returns 90000 and leaves 70000 out.", activeRowIds: ["second"], sqlSnippet: "LIMIT 1 OFFSET 1", emit: 1 },
    ],
  },
  distinct: {
    tables: [table("Teacher", [int("teacher_id"), pk(int("subject_id")), pk(int("dept_id"))], [
      ["a", 1, 7, 1], ["b", 1, 7, 2], ["c", 1, 8, 1], ["d", 2, 7, 3],
    ])],
    columns: [int("teacher_id"), bigint("cnt")],
    result: [["t1-out", 1, 2], ["t2-out", 2, 1]],
    intro: "A teacher can teach the same subject in more than one department.",
    finish: "DISTINCT acts on subject_id within each teacher's group, not across the entire table.",
    steps: [
      { type: "GROUP_ROW", title: "Count teacher 1's unique subjects", narration: "The three rows contain subjects 7, 7 and 8. Subject 7 counts once, so the answer is 2.", activeRowIds: ["a", "b", "c"], sqlSnippet: "COUNT(DISTINCT subject_id)", emit: 1 },
      { type: "GROUP_ROW", title: "Start a separate count for teacher 2", narration: "Subject 7 counts again here because teacher 2 has a separate group.", activeRowIds: ["d"], sqlSnippet: "GROUP BY teacher_id", emit: 1 },
    ],
  },
  "where-and-operators": {
    tables: [table("World", [pk(text("name")), int("population"), int("area")], [
      ["canada", "Canada", 40000000, 9984670], ["australia", "Australia", 24000000, 7692024],
      ["ghana", "Ghana", 33000000, 238533], ["iceland", "Iceland", 390000, 103000],
    ])],
    columns: [text("name"), int("population"), int("area")],
    result: [["large-both", "Canada", 40000000, 9984670], ["large-area", "Australia", 24000000, 7692024], ["large-pop", "Ghana", 33000000, 238533]],
    intro: "Use illustrative country figures to test whether area or population reaches its threshold.",
    finish: "OR keeps rows meeting either threshold, and it also keeps rows meeting both. It does not duplicate them.",
    steps: [
      { type: "EVALUATE_PREDICATE", title: "Pass by area, population, or both", narration: "Canada meets both thresholds. Australia meets the area threshold only, and Ghana meets the population threshold only.", activeRowIds: ["canada", "australia", "ghana"], passedCondition: true, sqlSnippet: "WHERE area >= 3000000 OR population >= 25000000", emit: 3 },
      { type: "EVALUATE_PREDICATE", title: "Reject a row that meets neither", narration: "Iceland falls below both thresholds, so its row is not returned.", activeRowIds: ["iceland"], passedCondition: false },
    ],
  },
  "null-handling": {
    tables: [table("Customer", [pk(int("id")), text("name"), fk(int("referee_id"))], [
      ["ada", 1, "Ada", null], ["ben", 2, "Ben", 1], ["cy", 3, "Cy", 2],
    ])],
    relations: [edge("foreign-key", 0, "referee_id", 0, "id")],
    columns: [text("name")],
    result: [["ada-out", "Ada"], ["ben-out", "Ben"]],
    intro: "Keep customers whose referee is not 2, including customers without a referee.",
    finish: "IS DISTINCT FROM keeps Ada and Ben. The ordinary <> operator would keep only Ben.",
    steps: [
      { type: "EVALUATE_PREDICATE", title: "Make the NULL case explicit", narration: "NULL <> 2 is UNKNOWN and would be dropped by WHERE. NULL IS DISTINCT FROM 2 is TRUE, so Ada is kept.", activeRowIds: ["ada"], passedCondition: true, sqlSnippet: "referee_id IS DISTINCT FROM 2", emit: 1 },
      { type: "EVALUATE_PREDICATE", title: "Keep a different referee", narration: "Ben's referee is 1, which is distinct from 2.", activeRowIds: ["ben"], passedCondition: true, emit: 1 },
      { type: "EVALUATE_PREDICATE", title: "Exclude referee 2", narration: "Cy's referee is 2, so the predicate is FALSE.", activeRowIds: ["cy"], passedCondition: false },
    ],
  },
  "between-in-like": {
    tables: [table("Patients", [pk(int("patient_id")), text("patient_name"), text("clinic"), text("conditions")], [
      ["ada", 1, "Ada", "East", "DIAB100"], ["ben", 2, "Ben", "West", "ADIAB1"],
      ["cy", 3, "Cy", "North", "DIAB100"], ["dee", 4, "Dee", "West", "FLU DIAB1"],
      ["eli", 5, "Eli", "East", "DIAB100"],
    ])],
    columns: [int("patient_id"), text("patient_name"), text("conditions")],
    result: [["ada-out", 1, "Ada", "DIAB100"], ["dee-out", 4, "Dee", "FLU DIAB1"]],
    sql: "SELECT patient_id, patient_name, conditions\nFROM Patients\nWHERE patient_id BETWEEN 1 AND 4\n  AND clinic IN ('East', 'West')\n  AND (conditions LIKE 'DIAB1%' OR conditions LIKE '% DIAB1%');",
    intro: "Combine an inclusive range, an allowed list of clinics, and the catalog's diagnosis pattern.",
    finish: "Ada and Dee meet all three constraints; the two LIKE alternatives make up one parenthesized condition.",
    steps: [
      { type: "EVALUATE_PREDICATE", title: "Require an inclusive ID range", narration: "IDs 1 and 4 are inside the range. ID 5 is not.", activeRowIds: ["eli"], passedCondition: false, sqlSnippet: "patient_id BETWEEN 1 AND 4" },
      { type: "EVALUATE_PREDICATE", title: "Require an allowed clinic", narration: "North is not one of the allowed clinics, so Cy is excluded.", activeRowIds: ["cy"], passedCondition: false, sqlSnippet: "clinic IN ('East', 'West')" },
      { type: "EVALUATE_PREDICATE", title: "Check the start of a diagnosis code", narration: "ADIAB1 contains DIAB1 but does not start with it or have a space before it.", activeRowIds: ["ben"], passedCondition: false },
      { type: "EMIT_RESULT", title: "Return the two patterns that pass", narration: "Ada matches DIAB1 at the start, and Dee matches DIAB1 after a space. The trailing % can match zero characters.", activeRowIds: ["ada", "dee"], sqlSnippet: "conditions LIKE 'DIAB1%' OR conditions LIKE '% DIAB1%'", emit: 2 },
    ],
  },
  regex: {
    tables: [table("Users", [pk(int("user_id")), text("name"), text("mail")], [
      ["ada", 1, "Ada", "a_1@leetcode.com"], ["ben", 2, "Ben", "1b@leetcode.com"],
      ["cy", 3, "Cy", "cy@leetcodeXcom"], ["dee", 4, "Dee", "dee@leetcode.com.net"],
    ])],
    columns: [int("user_id"), text("name"), text("mail")],
    result: [["ada-out", 1, "Ada", "a_1@leetcode.com"]],
    intro: "Use PostgreSQL's ~ operator to match the whole address against a pattern.",
    finish: "Only Ada has both a valid prefix and the exact @leetcode.com suffix.",
    steps: [
      { type: "EVALUATE_PREDICATE", title: "Anchor the first character", narration: "^[A-Za-z] requires a letter at the beginning. Ben's address begins with a digit.", activeRowIds: ["ben"], passedCondition: false },
      { type: "EVALUATE_PREDICATE", title: "Require the exact domain suffix", narration: "The escaped dot rejects Cy's X. The end anchor ($) rejects Dee's trailing .net.", activeRowIds: ["cy", "dee"], passedCondition: false },
      { type: "EMIT_RESULT", title: "Keep the address that matches", narration: "Ada starts with a letter, uses allowed characters in the rest of the prefix, and ends at .com.", activeRowIds: ["ada"], passedCondition: true, emit: 1 },
    ],
  },
  "string-functions": {
    tables: [table("Users", [pk(int("user_id")), text("name")], [
      ["alice", 1, "aLICE"], ["bob", 2, "bOB"], ["q", 3, "q"],
    ])],
    columns: [int("user_id"), text("name")],
    result: [["alice-out", 1, "Alice"], ["bob-out", 2, "Bob"], ["q-out", 3, "Q"]],
    intro: "Standardize the capitalization of each name without changing the stored rows.",
    finish: "The query keeps every user and computes a new name value for each row.",
    steps: [
      { type: "EMIT_RESULT", title: "Split, change case, and concatenate", narration: "For aLICE, UPPER(LEFT(name, 1)) gives A and the lowercased substring gives lice. The || operator joins them. Bob is handled the same way.", activeRowIds: ["alice", "bob"], sqlSnippet: "UPPER(LEFT(name, 1)) || LOWER(SUBSTRING(name FROM 2))", emit: 2 },
      { type: "EMIT_RESULT", title: "Handle a one-letter name", narration: "For q, the substring from position 2 is empty. Q concatenated with an empty string stays Q.", activeRowIds: ["q"], emit: 1 },
    ],
  },
  "case-when": {
    tables: [table("Triangle", [pk(int("x")), pk(int("y")), pk(int("z"))], [
      ["valid", 3, 4, 5], ["equal", 1, 2, 3], ["short", 8, 4, 3],
    ])],
    columns: [int("x"), int("y"), int("z"), text("triangle")],
    result: [["valid-out", 3, 4, 5, "Yes"], ["equal-out", 1, 2, 3, "No"], ["short-out", 8, 4, 3, "No"]],
    intro: "Apply a CASE expression to label every set of sides as Yes or No.",
    finish: "CASE changes the output value, not which rows are returned.",
    steps: [
      { type: "EMIT_RESULT", title: "Use THEN for a valid triangle", narration: "All three pairwise sums are greater than the remaining side for 3, 4, 5, so return Yes.", activeRowIds: ["valid"], sqlSnippet: "WHEN x + y > z AND x + z > y AND y + z > x THEN 'Yes'", emit: 1 },
      { type: "EMIT_RESULT", title: "Use ELSE when any comparison fails", narration: "For 1, 2, 3 the first sum only equals the last side. For 8, 4, 3 the smallest two sides add to less than 8. Both rows get No.", activeRowIds: ["equal", "short"], sqlSnippet: "ELSE 'No' END AS triangle", emit: 2 },
    ],
  },
  "coalesce-nullif-cast": {
    tables: [
      as(table("Prices", priceColumns, [
        ["p1-early", 1, "2024-01-01", "2024-01-10", 3], ["p1-late", 1, "2024-01-11", "2024-01-31", 5],
        ["p2", 2, "2024-01-01", "2024-01-31", 8], ["p3", 3, "2024-01-01", "2024-01-31", 8],
      ]), "p"),
      as(table("UnitsSold", unitsColumns, [["sale1", 1, "2024-01-10", 2], ["sale2", 1, "2024-01-11", 1], ["sale3", 3, "2024-01-15", 0]]), "u"),
    ],
    relations: priceRelations,
    columns: [int("product_id"), decimal("average_price")],
    result: [["p1-out", 1, 3.67], ["p2-out", 2, 0], ["p3-out", 3, 0]],
    intro: "Join each price period to sales of the same product on eligible dates, then compute a weighted average per product.",
    finish: "Product 1 has an average of 3.67. Products 2 and 3 get the same fallback of 0 for different reasons.",
    steps: [
      { type: "AGGREGATE_COLLAPSE", title: "Cast before dividing", narration: "Product 1 sold two units at 3 and one at 5. Casting the numerator to numeric preserves the fraction in 11 / 3, which rounds to 3.67.", activeRowIds: ["p-p1-early", "p-p1-late", "u-sale1", "u-sale2"], sqlSnippet: "SUM(p.price * u.units)::numeric", emit: 1 },
      { type: "EMIT_RESULT", title: "Fill a missing average", narration: "Product 2 has no match, so its aggregates and average are NULL. COALESCE uses 0 instead.", activeRowIds: ["p-p2"], emit: 1 },
      { type: "EMIT_RESULT", title: "Guard a zero denominator", narration: "Product 3 matches a row with zero units. NULLIF turns the zero sum into NULL before division, and COALESCE supplies 0.", activeRowIds: ["p-p3", "u-sale3"], sqlSnippet: "NULLIF(SUM(u.units), 0)", emit: 1 },
    ],
  },
  "math-and-rounding": {
    tables: [
      table("Register", [pk(int("contest_id")), pk(fk(int("user_id")))], [["reg1", 7, 1], ["reg2", 7, 2], ["reg3", 9, 3]]),
      table("Users", [pk(int("user_id"))], [["user1", 1], ["user2", 2], ["user3", 3]]),
    ],
    relations: [edge("foreign-key", 0, "user_id", 1, "user_id")],
    columns: [int("contest_id"), decimal("percentage")],
    result: [["contest7", 7, 66.67], ["contest9", 9, 33.33]],
    intro: "Register references Users, but the query does not join them. The denominator is a separate count of all users.",
    finish: "100.0 keeps decimal precision during division; ROUND then sets the displayed precision to two decimal places.",
    steps: [
      { type: "AGGREGATE_COLLAPSE", title: "Find the common denominator", narration: "The scalar subquery counts all three users.", activeRowIds: ["user1", "user2", "user3"], sqlSnippet: "(SELECT COUNT(*) FROM Users)" },
      { type: "GROUP_ROW", title: "Compute contest 7's percentage", narration: "Two registrations give 2 × 100.0 / 3, rounded to 66.67.", activeRowIds: ["reg1", "reg2"], sqlSnippet: "ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM Users), 2)", emit: 1 },
      { type: "GROUP_ROW", title: "Reuse the denominator for contest 9", narration: "One registration gives 1 × 100.0 / 3, rounded to 33.33.", activeRowIds: ["reg3"], emit: 1 },
    ],
  },
  "date-functions": {
    tables: [as(weather, "today"), as(weather, "yesterday")],
    relations: [edge("query", 0, "recorddate", 1, "recorddate")],
    columns: [int("id")],
    result: [["aug1-out", 3]],
    intro: "Find days that were warmer than the immediately preceding calendar day, even across a month boundary.",
    finish: "Only August 1 qualifies. A missing date cannot be replaced by the previous available reading.",
    steps: [
      { type: "JOIN_MATCH", title: "Add one calendar day", narration: "July 31 + 1 is August 1. The readings match by date even though their IDs are not consecutive.", matchedRowPair: ["today-aug1", "yesterday-jul31"], sqlSnippet: "ON today.recordDate = yesterday.recordDate + 1" },
      { type: "EVALUATE_PREDICATE", title: "Keep a warmer day", narration: "August 1 is warmer than July 31 (22 > 18), so its ID is returned.", activeRowIds: ["today-aug1", "yesterday-jul31"], sqlSnippet: "WHERE today.temperature > yesterday.temperature", passedCondition: true, emit: 1 },
      { type: "EVALUATE_PREDICATE", title: "Do not bridge a date gap", narration: "August 3 has no August 2 reading; July 31 also has no prior-day reading in the table.", activeRowIds: ["today-aug3", "today-jul31"], passedCondition: false },
      { type: "EVALUATE_PREDICATE", title: "Reject a cooler day", narration: "August 4 has a previous-day match, but 25 is not greater than 30.", activeRowIds: ["today-aug4", "yesterday-aug3"], passedCondition: false },
    ],
  },
  "inner-join": {
    tables: [
      as(table("Sales", [pk(int("sale_id")), fk(int("product_id")), int("year"), int("price")], [
        ["1", 1, 10, 2023, 40], ["2", 2, 10, 2024, 45], ["3", 3, 20, 2024, 60],
      ]), "s"),
      as(table("Product", [pk(int("product_id")), text("product_name")], [
        ["lamp", 10, "Lamp"], ["desk", 20, "Desk"], ["stool", 30, "Stool"],
      ]), "p"),
    ],
    relations: [edge("foreign-key", 0, "product_id", 1, "product_id")],
    columns: [text("product_name"), int("year"), int("price")],
    result: [["sale1-out", "Lamp", 2023, 40], ["sale2-out", "Lamp", 2024, 45], ["sale3-out", "Desk", 2024, 60]],
    intro: "The sales reference valid products. An inner join emits one row per matching pair, not one row per distinct product.",
    finish: "Three sales produce three rows, including two for Lamp. The unsold Stool does not appear.",
    steps: [
      { type: "JOIN_MATCH", title: "Match the first Lamp sale", narration: "Sale 1 references product 10. Copy the name from Product and the year and price from Sales.", matchedRowPair: ["s-1", "p-lamp"], sqlSnippet: "ON s.product_id = p.product_id", emit: 1 },
      { type: "JOIN_MATCH", title: "Match the same product again", narration: "Sale 2 also references product 10, so Lamp appears again with that sale's own details.", matchedRowPair: ["s-2", "p-lamp"], emit: 1 },
      { type: "JOIN_MATCH", title: "Match the Desk sale", narration: "Sale 3 references product 20 and contributes a Desk row.", matchedRowPair: ["s-3", "p-desk"], emit: 1 },
      { type: "EVALUATE_PREDICATE", title: "Omit a product with no matching sale", narration: "No sale references product 30, so Stool contributes no inner-join row.", activeRowIds: ["p-stool"], passedCondition: false },
    ],
  },
  "left-join": {
    tables: [
      as(table("Visits", [pk(int("visit_id")), int("customer_id")], [
        ["1", 1, 7], ["2", 2, 7], ["3", 3, 7], ["4", 4, 8],
      ]), "v"),
      as(table("Transactions", [pk(int("transaction_id")), fk(int("visit_id")), int("amount")], [
        ["1", 10, 1, 25], ["2", 11, 1, 12],
      ]), "t"),
    ],
    relations: [edge("foreign-key", 1, "visit_id", 0, "visit_id")],
    columns: [int("customer_id"), bigint("count_no_trans")],
    result: [["c7-out", 7, 2], ["c8-out", 8, 1]],
    intro: "Start with every visit and count only those that do not have any transaction.",
    finish: "Customer 7 had two visits without a transaction; customer 8 had one. The visit with two transactions is not counted at all.",
    steps: [
      { type: "JOIN_MATCH", title: "Join the visit that has transactions", narration: "Visit 1 matches both right-hand rows. The highlighted pair is one of those matches.", matchedRowPair: ["v-1", "t-1"], sqlSnippet: "LEFT JOIN Transactions t ON v.visit_id = t.visit_id" },
      { type: "EVALUATE_PREDICATE", title: "Drop the matched rows", narration: "Neither matching transaction has a NULL transaction_id, so both joined rows for visit 1 fail the anti-join filter.", activeRowIds: ["v-1", "t-1", "t-2"], sqlSnippet: "WHERE t.transaction_id IS NULL", passedCondition: false },
      { type: "EVALUATE_PREDICATE", title: "Keep visits with no match", narration: "Visits 2, 3 and 4 each get a single joined row with NULL right-hand columns. Those rows pass the filter.", activeRowIds: ["v-2", "v-3", "v-4"], passedCondition: true },
      { type: "GROUP_ROW", title: "Count the surviving visits", narration: "COUNT(*) counts the remaining joined rows, even though their right-hand columns are NULL.", activeRowIds: ["v-2", "v-3", "v-4"], sqlSnippet: "GROUP BY v.customer_id", emit: 2 },
    ],
  },
  "self-join": {
    tables: [as(activity, "s"), as(activity, "e")],
    relations: [edge("query", 0, "machine_id", 1, "machine_id"), edge("query", 0, "process_id", 1, "process_id")],
    columns: [int("machine_id"), decimal("processing_time")],
    result: [["m1-out", 1, 2], ["m2-out", 2, 2.5]],
    intro: "Read Activity twice: s supplies starts and e supplies ends. Both boxes are aliases of the same table.",
    finish: "After pairing starts and ends, the average durations are 2 for machine 1 and 2.5 for machine 2.",
    steps: [
      { type: "JOIN_MATCH", title: "Pair machine 1, process 1", narration: "The two rows agree on both machine_id and process_id. The role filters keep this start/end pair, with duration 2 − 1 = 1.", matchedRowPair: ["s-1-start", "e-1-end"], sqlSnippet: "ON s.machine_id = e.machine_id AND s.process_id = e.process_id" },
      { type: "JOIN_MATCH", title: "Pair machine 1, process 2", narration: "The next process has its own matching start/end pair: 6 − 3 = 3.", matchedRowPair: ["s-2-start", "e-2-end"], sqlSnippet: "WHERE s.activity_type = 'start' AND e.activity_type = 'end'" },
      { type: "JOIN_MATCH", title: "Keep machine 2's process separate", narration: "Machine 2 also has a process 1, but it cannot match machine 1's process 1. Its own duration is 7.5 − 5 = 2.5.", matchedRowPair: ["s-3-start", "e-3-end"] },
      { type: "GROUP_ROW", title: "Average durations by machine", narration: "Machine 1 averages 1 and 3. Machine 2 has just one duration, 2.5.", activeRowIds: ["s-1-start", "s-2-start", "s-3-start", "e-1-end", "e-2-end", "e-3-end"], sqlSnippet: "ROUND(AVG(e.timestamp - s.timestamp), 3)", emit: 2 },
    ],
  },
  "cross-join": {
    tables: [
      as(table("Students", [pk(int("student_id")), text("student_name")], [["ada", 1, "Ada"], ["ben", 2, "Ben"]]), "s"),
      as(table("Subjects", [pk(text("subject_name"))], [["math", "Math"], ["art", "Art"]]), "sub"),
      as(table("Examinations", [fk(int("student_id")), fk(text("subject_name"))], [
        ["a1", 1, "Math"], ["a2", 1, "Math"], ["b1", 2, "Art"],
      ]), "e"),
    ],
    relations: [edge("foreign-key", 2, "student_id", 0, "student_id"), edge("foreign-key", 2, "subject_name", 1, "subject_name")],
    columns: [int("student_id"), text("subject_name"), bigint("attended_exams")],
    result: [["a-math", 1, "Math", 2], ["a-art", 1, "Art", 0], ["b-math", 2, "Math", 0], ["b-art", 2, "Art", 1]],
    intro: "Make every student–subject combination, then add exam counts to the combinations.",
    finish: "All four combinations survive. The two with no examinations show 0, not a missing row.",
    steps: [
      { type: "JOIN_MATCH", title: "Pair Ada with Math", narration: "The cross join makes this pair without comparing any columns.", matchedRowPair: ["s-ada", "sub-math"], sqlSnippet: "FROM Students s CROSS JOIN Subjects sub" },
      { type: "JOIN_MATCH", title: "Pair Ada with Art as well", narration: "Ada has no Art exam, but that does not matter to the cross join.", matchedRowPair: ["s-ada", "sub-art"] },
      { type: "JOIN_MATCH", title: "Pair Ben with Math", narration: "Math is paired with every student, not just those who took a Math exam.", matchedRowPair: ["s-ben", "sub-math"] },
      { type: "JOIN_MATCH", title: "Pair Ben with Art", narration: "This is the fourth combination: two students times two subjects.", matchedRowPair: ["s-ben", "sub-art"] },
      { type: "GROUP_ROW", title: "Count matches for Ada's pairs", narration: "Ada–Math finds two exams; Ada–Art finds none. COUNT(e.subject_name) skips the NULL in the unmatched row.", activeRowIds: ["s-ada", "sub-math", "sub-art", "e-a1", "e-a2"], sqlSnippet: "COUNT(e.subject_name) AS attended_exams", emit: 2 },
      { type: "GROUP_ROW", title: "Count matches for Ben's pairs", narration: "Ben–Math has no match and Ben–Art has one. The left join preserves both pairs.", activeRowIds: ["s-ben", "sub-math", "sub-art", "e-b1"], sqlSnippet: "GROUP BY s.student_id, sub.subject_name", emit: 2 },
    ],
  },
  "multi-condition-joins": {
    tables: [
      as(table("Prices", priceColumns, [
        ["early", 1, "2024-01-01", "2024-01-10", 4], ["late", 1, "2024-01-11", "2024-01-20", 6],
        ["other", 2, "2024-01-01", "2024-01-20", 9],
      ]), "p"),
      as(table("UnitsSold", unitsColumns, [["1", 1, "2024-01-10", 3], ["2", 1, "2024-01-20", 2]]), "u"),
    ],
    relations: priceRelations,
    columns: [int("product_id"), int("price"), date("purchase_date"), int("units")],
    result: [["early-out", 1, 4, "2024-01-10", 3], ["late-out", 1, 6, "2024-01-20", 2], ["other-out", 2, 9, null, null]],
    sql: "SELECT p.product_id, p.price, u.purchase_date, u.units\nFROM Prices p\nLEFT JOIN UnitsSold u\n       ON p.product_id = u.product_id\n      AND u.purchase_date BETWEEN p.start_date AND p.end_date;",
    intro: "Price periods are the left side. A purchase must have the same product ID and fall within the period.",
    finish: "Each purchase matches only the period valid for its product and date. The period for product 2 survives without a purchase.",
    steps: [
      { type: "EVALUATE_PREDICATE", title: "A matching ID is not enough", narration: "The January 20 purchase has product ID 1 but is outside the earlier January 1–10 period.", activeRowIds: ["p-early", "u-2"], sqlSnippet: "AND u.purchase_date BETWEEN p.start_date AND p.end_date", passedCondition: false },
      { type: "JOIN_MATCH", title: "Match the earlier price period", narration: "Product 1's January 10 purchase matches the ID and the inclusive end of the earlier period.", matchedRowPair: ["p-early", "u-1"], emit: 1 },
      { type: "JOIN_MATCH", title: "Match the later price period", narration: "The January 20 purchase matches the later period at price 6.", matchedRowPair: ["p-late", "u-2"], emit: 1 },
      { type: "EMIT_RESULT", title: "Keep the unmatched period", narration: "Both dates fall in product 2's price period, but neither purchase has product ID 2. The left join supplies NULL purchase values.", activeRowIds: ["p-other"], emit: 1 },
    ],
  },
  "aggregate-functions": {
    tables: [table("Employee", [pk(int("employee_id")), int("experience_years")], [
      ["a", 1, 1], ["b", 2, 3], ["c", 3, 4], ["d", 4, null],
    ])],
    columns: [decimal("average_years")],
    result: [["average-out", 2.67]],
    intro: "Compute one average over the whole Employee table without a GROUP BY clause.",
    finish: "The four source rows become a single output row with an average of 2.67.",
    steps: [
      { type: "SCAN_ROW", title: "Distinguish NULL from zero", narration: "The fourth employee's experience is unknown. COUNT(*) would count all four rows, but AVG skips this NULL and divides by three.", activeRowIds: ["d"], sqlSnippet: "AVG(experience_years)" },
      { type: "AGGREGATE_COLLAPSE", title: "Average the known values", narration: "The known values sum to 8. Round 8 / 3 to two decimal places.", activeRowIds: ["a", "b", "c"], sqlSnippet: "ROUND(AVG(experience_years), 2)", emit: 1 },
    ],
  },
  "group-by-having": {
    tables: [table("Courses", [pk(text("student")), pk(text("class"))], [
      ["m1", "Ada", "Math"], ["a1", "Ada", "Art"], ["m2", "Ben", "Math"], ["m3", "Cy", "Math"],
      ["a2", "Dee", "Art"], ["m4", "Dee", "Math"], ["m5", "Eli", "Math"],
    ])],
    columns: [text("class")],
    result: [["math-out", "Math"]],
    intro: "Find classes with at least five enrolled students. GROUP BY forms the groups before HAVING tests their counts.",
    finish: "Math is the only class that passes. COUNT(student) is used for filtering, not shown as an output column.",
    steps: [
      { type: "GROUP_ROW", title: "Group by class", narration: "The five Math rows form one group even though they are interleaved with Art rows.", activeRowIds: ["m1", "m2", "m3", "m4", "m5"], sqlSnippet: "GROUP BY class" },
      { type: "EVALUATE_PREDICATE", title: "Keep the Math group", narration: "Math has exactly five students, so it passes the inclusive >= 5 condition.", activeRowIds: ["m1", "m2", "m3", "m4", "m5"], sqlSnippet: "HAVING COUNT(student) >= 5", passedCondition: true, emit: 1 },
      { type: "EVALUATE_PREDICATE", title: "Reject the entire Art group", narration: "Art has two students. HAVING removes the group, not individual Art rows before counting.", activeRowIds: ["a1", "a2"], passedCondition: false },
    ],
  },
  "conditional-aggregation": {
    tables: [table("Transactions", [pk(int("id")), date("trans_date"), text("country"), text("state")], [
      ["a", 1, "2024-01-02", "US", "approved"], ["b", 2, "2024-01-30", "US", "declined"],
      ["c", 3, "2024-01-15", "CA", "declined"], ["d", 4, "2024-02-01", "US", "approved"],
    ])],
    columns: [text("month"), text("country"), bigint("trans_count"), bigint("approved_count")],
    result: [["jan-us", "2024-01", "US", 2, 1], ["jan-ca", "2024-01", "CA", 1, 0], ["feb-us", "2024-02", "US", 1, 1]],
    intro: "Count all transactions and approved transactions separately within each month and country.",
    finish: "FILTER applies only to approved_count. Putting state = 'approved' in a query-level WHERE would change trans_count and remove the January CA group.",
    steps: [
      { type: "GROUP_ROW", title: "Count January US two ways", narration: "Both rows feed trans_count. Only the approved row feeds approved_count.", activeRowIds: ["a", "b"], sqlSnippet: "COUNT(*) FILTER (WHERE state = 'approved')", emit: 1 },
      { type: "GROUP_ROW", title: "Keep a group with zero approvals", narration: "January CA still has one transaction, even though its filtered count is zero.", activeRowIds: ["c"], emit: 1 },
      { type: "GROUP_ROW", title: "Start a separate group in February", narration: "The February US transaction is not counted in January. It contributes to both counts in its own group.", activeRowIds: ["d"], sqlSnippet: "GROUP BY 1, 2", emit: 1 },
    ],
  },
  subqueries: {
    tables: [table("Sales", [pk(int("sale_id")), int("product_id"), int("year"), int("quantity"), int("price")], [
      ["a", 1, 10, 2024, 2, 45], ["b", 2, 10, 2022, 3, 40], ["c", 3, 20, 2024, 1, 60],
      ["d", 4, 10, 2022, 1, 42], ["e", 5, 20, 2025, 4, 65],
    ])],
    columns: [int("product_id"), int("first_year"), int("quantity"), int("price")],
    result: [["b-out", 10, 2022, 3, 40], ["d-out", 10, 2022, 1, 42], ["c-out", 20, 2024, 1, 60]],
    intro: "The inner query finds the first year per product. The outer query retrieves the individual sales in those years.",
    finish: "Both product 10 sales from 2022 qualify. The subquery picks a year per product, not a single sale.",
    steps: [
      { type: "GROUP_ROW", title: "Compute the first year per product", narration: "The subquery's two rows are (10, 2022) and (20, 2024), each from the minimum year in its group.", activeRowIds: ["b", "d", "c"], sqlSnippet: "SELECT product_id, MIN(year) FROM Sales GROUP BY product_id" },
      { type: "EVALUATE_PREDICATE", title: "Test both fields as a pair", narration: "Sale 1 is from 2024, but the 2024 pair is for product 20, not product 10. Sale 5 is from neither first year.", activeRowIds: ["a", "e"], passedCondition: false, sqlSnippet: "WHERE (product_id, year) IN ((10, 2022), (20, 2024))" },
      { type: "EMIT_RESULT", title: "Return every matching sale", narration: "Read quantity and price from the original rows, not from the grouped subquery.", activeRowIds: ["b", "d", "c"], sqlSnippet: "SELECT product_id, year AS first_year, quantity, price", emit: 3 },
    ],
  },
  union: {
    tables: [table("RequestAccepted", [pk(int("requester_id")), pk(int("accepter_id"))], [
      ["a", 1, 2], ["b", 1, 3], ["c", 2, 4],
    ])],
    columns: [int("id")],
    result: [["a-req", 1], ["b-req", 1], ["c-req", 2], ["a-acc", 2], ["b-acc", 3], ["c-acc", 4]],
    intro: "Stack two one-column queries: one for requesters and one for accepters. This is not a join.",
    finish: "UNION ALL keeps six rows, including repeated IDs. Plain UNION would keep only four distinct IDs. The first SELECT supplies the output name id.",
    steps: [
      { type: "EMIT_RESULT", title: "Read all requester IDs", narration: "The first branch contributes 1, 1 and 2, with no deduplication.", activeRowIds: ["a", "b", "c"], sqlSnippet: "SELECT requester_id AS id FROM RequestAccepted", emit: 3 },
      { type: "EMIT_RESULT", title: "Add all accepter IDs", narration: "The second branch adds 2, 3 and 4 even though 2 appears in the first branch. This step order explains the two branches; SQL does not guarantee result order here.", activeRowIds: ["a", "b", "c"], sqlSnippet: "UNION ALL SELECT accepter_id FROM RequestAccepted", emit: 3 },
    ],
  },
  ctes: {
    tables: [table("Customer", [pk(int("customer_id")), pk(date("visited_on")), int("amount")], [
      ["a", 1, "2024-07-31", 20], ["b", 2, "2024-07-31", 35], ["c", 1, "2024-08-01", 15],
    ])],
    columns: [date("visited_on"), bigint("amount")],
    result: [["july-out", "2024-07-31", 55], ["aug-out", "2024-08-01", 15]],
    intro: "The WITH clause names a daily summary that the outer query can read.",
    finish: "The two daily totals are returned from daily. That name is available only within this statement, not as a stored table.",
    steps: [
      { type: "GROUP_ROW", title: "Build daily's two groups", narration: "The CTE groups Customer by date. July 31 gets 20 + 35 = 55 and August 1 gets 15.", activeRowIds: ["a", "b", "c"], sqlSnippet: "SELECT visited_on, SUM(amount) AS amount FROM Customer GROUP BY visited_on" },
      { type: "EMIT_RESULT", title: "Read the named result", narration: "SELECT * FROM daily returns the summary columns visited_on and amount. It does not read Customer directly.", activeRowIds: ["a", "b", "c"], sqlSnippet: "SELECT * FROM daily", emit: 2 },
    ],
  },
  "window-functions": {
    tables: [table("Queue", [pk(int("turn")), text("person_name"), int("weight")], [
      ["ben", 2, "Ben", 320], ["dee", 4, "Dee", 190], ["ada", 1, "Ada", 400], ["cy", 3, "Cy", 280],
    ])],
    columns: [text("person_name")],
    result: [["cy-out", "Cy"]],
    intro: "Compute a running weight by boarding turn, then find the last person who fits within 1000.",
    finish: "Cy is last among the qualifying rows. The window adds a total to each row; it does not collapse the queue into one row.",
    steps: [
      { type: "SCAN_ROW", title: "Compute a total at each turn", narration: "Read turn order, not display order. The running totals for Ada, Ben, Cy and Dee are 400, 720, 1000 and 1190.", activeRowIds: ["ada", "ben", "cy", "dee"], sqlSnippet: "SUM(weight) OVER (ORDER BY turn) AS total_weight" },
      { type: "EVALUATE_PREDICATE", title: "Filter the computed totals in the outer query", narration: "Dee exceeds 1000. Cy is exactly at the limit and stays in contention.", activeRowIds: ["dee"], passedCondition: false, sqlSnippet: "WHERE total_weight <= 1000" },
      { type: "EMIT_RESULT", title: "Return the highest remaining total's person", narration: "Cy's total of 1000 is higher than Ben's 720 and Ada's 400. Keep Cy alone.", activeRowIds: ["cy"], sqlSnippet: "ORDER BY total_weight DESC LIMIT 1", emit: 1 },
    ],
  },
  "ranking-functions": {
    tables: [table("Employee", [pk(int("id")), text("name"), int("salary"), int("departmentid")], [
      ["ada", 1, "Ada", 9000, 1], ["ben", 2, "Ben", 9000, 1],
      ["cy", 3, "Cy", 8000, 1], ["dee", 4, "Dee", 7000, 2],
    ])],
    columns: [text("name"), bigint("rn"), bigint("rnk"), bigint("dense_rnk")],
    result: [["a-out", "Ada", 1, 1, 1], ["b-out", "Ben", 2, 1, 1], ["c-out", "Cy", 3, 3, 2], ["d-out", "Dee", 1, 1, 1]],
    sql: "SELECT name,\n       ROW_NUMBER() OVER (PARTITION BY departmentId ORDER BY salary DESC, id) AS rn,\n       RANK() OVER (PARTITION BY departmentId ORDER BY salary DESC) AS rnk,\n       DENSE_RANK() OVER (PARTITION BY departmentId ORDER BY salary DESC) AS dense_rnk\nFROM Employee\nORDER BY departmentId, salary DESC, id;",
    intro: "Compare the three ranking functions on the same salaries. Each department gets an independent ranking.",
    finish: "ROW_NUMBER distinguishes tied rows, RANK shares a rank and leaves a gap, and DENSE_RANK shares a rank without a gap.",
    steps: [
      { type: "EMIT_RESULT", title: "Compare how the functions handle a tie", narration: "Ada and Ben both earn 9000 in department 1. Their row numbers are 1 and 2 (id breaks the tie only for ROW_NUMBER), but both rank values are 1 for each employee.", activeRowIds: ["ada", "ben"], emit: 2 },
      { type: "EMIT_RESULT", title: "Spot the rank gap after the tie", narration: "Cy is the third row but has the second distinct salary. RANK gives 3; DENSE_RANK gives 2.", activeRowIds: ["cy"], emit: 1 },
      { type: "EMIT_RESULT", title: "Restart in department 2", narration: "Dee gets 1 from all three functions because Dee is first in a different department.", activeRowIds: ["dee"], sqlSnippet: "PARTITION BY departmentId", emit: 1 },
    ],
  },
  "distinct-on": {
    tables: [table("Products", [pk(int("product_id")), pk(date("change_date")), int("new_price")], [
      ["a-new", 1, "2019-08-17", 35], ["b-old", 2, "2019-07-30", 12], ["a-old", 1, "2019-07-29", 20],
      ["a-at", 1, "2019-08-16", 30], ["c-new", 3, "2019-08-19", 19],
    ])],
    columns: [int("product_id"), int("new_price")],
    result: [["a-out", 1, 30], ["b-out", 2, 12]],
    intro: "Find the latest eligible price for each product on or before August 16, 2019.",
    finish: "Product 1 returns price 30 and product 2 returns 12. Product 3 has no eligible change, so it produces no row.",
    steps: [
      { type: "EVALUATE_PREDICATE", title: "Exclude changes after the cutoff", narration: "The August 17 and August 19 changes are not eligible. August 16 itself is eligible.", activeRowIds: ["a-new", "c-new"], passedCondition: false, sqlSnippet: "WHERE change_date <= DATE '2019-08-16'" },
      { type: "GROUP_ROW", title: "Put the latest eligible change first", narration: "Sort by product_id, then by newest change. For product 1, August 16 comes before July 29.", activeRowIds: ["a-at", "a-old"], sqlSnippet: "ORDER BY product_id, change_date DESC" },
      { type: "EMIT_RESULT", title: "Keep the first row of each product", narration: "DISTINCT ON keeps the August 16 row for product 1 and the July 30 row for product 2.", activeRowIds: ["a-at", "b-old"], sqlSnippet: "SELECT DISTINCT ON (product_id) product_id, new_price", emit: 2 },
    ],
  },
  "delete-and-dml": {
    tables: [as(person, "p"), as(person, "q")],
    relations: [edge("query", 0, "email", 1, "email"), edge("query", 0, "id", 1, "id")],
    columns: [int("id"), text("email")],
    result: [["1-kept", 1, "a@ex.com"], ["4-kept", 4, "b@ex.com"]],
    intro: "DELETE uses p as the target and q as a second alias for the same table. The result box will show the surviving rows, not a DELETE return value.",
    finish: "Person now contains IDs 1 and 4. The DELETE itself does not return rows because it has no RETURNING clause.",
    steps: [
      { type: "JOIN_MATCH", title: "Find a smaller ID for the first duplicate", narration: "The target p.id = 2 matches q.id = 1 on email, and 2 > 1, so it is marked for removal.", matchedRowPair: ["p-2", "q-1"], sqlSnippet: "WHERE p.email = q.email AND p.id > q.id" },
      { type: "JOIN_MATCH", title: "Find a smaller ID for the next duplicate", narration: "Target ID 3 matches both smaller IDs 1 and 2 for the same email, but is deleted only once.", matchedRowPair: ["p-3", "q-1"] },
      { type: "EVALUATE_PREDICATE", title: "Remove the marked target rows", narration: "Only target IDs 2 and 3 have a same-email match with a lower ID.", activeRowIds: ["p-2", "p-3"], passedCondition: false, sqlSnippet: "DELETE FROM Person p USING Person q" },
      { type: "EMIT_RESULT", title: "Show Person after the deletion", narration: "ID 1 has no smaller ID with the same email, and ID 4 has no duplicate. This separate SELECT shows the remaining table.", activeRowIds: ["p-1", "p-4"], sqlSnippet: "SELECT id, email FROM Person ORDER BY id;", emit: 2 },
    ],
  },
};

/** Return the hand-authored ERD walkthrough for a catalog concept. */
export function getConceptErdScenario(concept: Concept): ConceptScenario {
  const example = Object.hasOwn(examples, concept.slug) ? examples[concept.slug] : undefined;
  if (!example) throw new Error(`No ERD scenario for concept "${concept.slug}"`);

  const result = rows(example.columns, example.result);
  let emitted = 0;
  return {
    title: concept.title,
    tables: example.tables,
    erdRelations: example.relations ?? [],
    outputColumns: example.columns,
    steps: [
      { id: 0, type: "SCAN_ROW", title: "Read the example", narration: example.intro, resultRowsSnapshot: [] },
      ...example.steps.map(({ emit = 0, ...step }, i) => {
        emitted += emit;
        return { ...step, id: i + 1, resultRowsSnapshot: result.slice(0, emitted) };
      }),
      {
        id: example.steps.length + 1,
        type: "COMPLETE",
        title: concept.slug === "delete-and-dml" ? "Final table" : "Final result",
        narration: example.finish,
        sqlSnippet: example.sql ?? concept.example.sql,
        resultRowsSnapshot: result,
      },
    ],
  };
}