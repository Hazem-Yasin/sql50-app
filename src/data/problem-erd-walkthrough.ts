import type { CellValue, ExecutionStep, TableRow, TableSchema } from "@/components/sql-3d-engine/types";

type Step = Omit<ExecutionStep, "id">;
type Values = Record<string, CellValue>;

function matching(rows: TableRow[], values: Values): TableRow[] {
  return rows.filter((row) => Object.entries(values).every(([k, v]) => row.values[k] === v));
}

// Selected logical examples, not a trace of the database's plan or evaluation order.
export function problemErdWalkthrough(id: number, tables: TableSchema[], result: TableRow[]): Step[] | undefined {
  const rows = (table: string, values: Values = {}) => matching(tables.find((t) => t.name === table)!.rows, values);
  const ids = (selection: TableRow[]) => selection.map((row) => row.id);
  const pair = (left: TableRow[], right: TableRow[]): [string, string] | undefined =>
    left[0] && right[0] ? [left[0].id, right[0].id] : undefined;

  switch (id) {
    case 1378: {
      const example = { id: 3 };
      return [{
        type: "JOIN_MATCH",
        title: "Match an employee to a unique ID",
        narration: "Jonathan's Employees row matches EmployeeUNI on id = 3, so the projected unique_id is 1.",
        sqlSnippet: "LEFT JOIN EmployeeUNI eu ON e.id = eu.id",
        matchedRowPair: pair(rows("Employees", example), rows("EmployeeUNI", example)),
      }, {
        type: "EVALUATE_PREDICATE",
        title: "Keep employees without a match",
        narration: "Alice and Bob have no EmployeeUNI record. LEFT JOIN keeps their names and fills in NULL for unique_id.",
        activeRowIds: ids([...rows("Employees", { id: 1 }), ...rows("Employees", { id: 7 })]),
      }];
    }
    case 1068:
      return [{
        type: "JOIN_MATCH",
        title: "Two sales refer to the same product",
        narration: "Both rows with product_id 100 get the name Nokia. Each still contributes its own year and price.",
        sqlSnippet: "ON s.product_id = p.product_id",
        matchedRowPair: pair(rows("Sales", { sale_id: 1 }), rows("Product", { product_id: 100 })),
        activeRowIds: ids(rows("Sales", { product_id: 100 })),
        resultRowsSnapshot: matching(result, { product_name: "Nokia" }),
      }, {
        type: "EVALUATE_PREDICATE",
        title: "Unmatched products don't return a row",
        narration: "No sales refer to Samsung (300), so Samsung is absent from the inner join result.",
        activeRowIds: ids(rows("Product", { product_id: 300 })),
        passedCondition: false,
        resultRowsSnapshot: matching(result, { product_name: "Nokia" }),
      }];
    case 1581: {
      const transactions = rows("Transactions", { visit_id: 5 });
      return [{
        type: "JOIN_MATCH",
        title: "Distinguish matched and unmatched visits",
        narration: `Visit 5 has ${transactions.length} matching transactions. None of these joined rows pass the later IS NULL filter.`,
        sqlSnippet: "ON v.visit_id = t.visit_id",
        matchedRowPair: pair(rows("Visits", { visit_id: 5 }), transactions),
        activeRowIds: ids(transactions),
      }, {
        type: "GROUP_ROW",
        title: "Count only visits without a transaction",
        narration: "Visits 7 and 8 have no transaction. Both belong to customer 54 and survive the NULL filter, so that customer's count is 2.",
        sqlSnippet: "WHERE t.transaction_id IS NULL GROUP BY v.customer_id",
        activeRowIds: ids([...rows("Visits", { visit_id: 7 }), ...rows("Visits", { visit_id: 8 })]),
        resultRowsSnapshot: matching(result, { customer_id: 54 }),
      }];
    }
    case 197:
      return [{
        type: "JOIN_MATCH",
        title: "Pair two dates from the same table",
        narration: "The today and yesterday aliases both refer to Weather. Jan 2 matches Jan 1 because their dates are one day apart.",
        sqlSnippet: "ON today.recordDate = yesterday.recordDate + 1",
        matchedRowPair: pair(rows("Weather", { id: 2 }), rows("Weather", { id: 1 })),
      }, {
        type: "EVALUATE_PREDICATE",
        title: "Keep the warmer day",
        narration: "Jan 2 is warmer than Jan 1 (25 > 10). Jan 3 is cooler than Jan 2; Jan 4 is warmer than Jan 3.",
        sqlSnippet: "WHERE today.temperature > yesterday.temperature",
        activeRowIds: ids([...rows("Weather", { id: 2 }), ...rows("Weather", { id: 4 })]),
      }];
    case 1661: {
      const firstProcess = { machine_id: 0, process_id: 0 };
      return [{
        type: "JOIN_MATCH",
        title: "Pair each start with its matching end",
        narration: "For machine 0, process 0, the end minus the start is 1.520 − 0.712 = 0.808. Both IDs must match; the aliases pick different activity types.",
        sqlSnippet: "ON s.machine_id = e.machine_id AND s.process_id = e.process_id",
        matchedRowPair: pair(rows("Activity", { ...firstProcess, activity_type: "start" }), rows("Activity", { ...firstProcess, activity_type: "end" })),
      }, {
        type: "AGGREGATE_COLLAPSE",
        title: "Average durations by machine",
        narration: "Machine 0 has durations of 0.808 and 0.980. Their average rounded to three decimals is 0.894.",
        sqlSnippet: "ROUND(AVG(e.timestamp - s.timestamp), 3)",
        activeRowIds: ids(rows("Activity", { machine_id: 0 })),
        resultRowsSnapshot: matching(result, { machine_id: 0 }),
      }];
    }
    case 577:
      return [{
        type: "JOIN_MATCH",
        title: "Look up each employee's bonus",
        narration: "Dan matches a Bonus row with 500. Brad and John have no bonus row, so the left join gives them NULL bonuses.",
        sqlSnippet: "LEFT JOIN Bonus b ON e.empId = b.empId",
        matchedRowPair: pair(rows("Employee", { empId: 2 }), rows("Bonus", { empId: 2 })),
      }, {
        type: "EVALUATE_PREDICATE",
        title: "Keep low or missing bonuses",
        narration: "500 passes and NULL passes explicitly via IS NULL. Thomas's 2000 bonus does not qualify.",
        sqlSnippet: "WHERE b.bonus < 1000 OR b.bonus IS NULL",
        activeRowIds: ids([...rows("Employee", { empId: 4 }), ...rows("Bonus", { empId: 4 })]),
        passedCondition: false,
      }];
    case 1280: {
      const alice = rows("Students", { student_id: 1 });
      const math = rows("Subjects", { subject_name: "Math" });
      const exams = rows("Examinations", { student_id: 1, subject_name: "Math" });
      const bob = rows("Students", { student_id: 2 });
      const bobMath = matching(result, { student_id: 2, subject_name: "Math" })[0];
      return [{
        type: "JOIN_MATCH",
        title: "Form every student–subject pair",
        narration: `CROSS JOIN produces ${rows("Students").length * rows("Subjects").length} pairs before matching any exams. Alice and Math are one example. There is no column predicate between Students and Subjects.`,
        sqlSnippet: "FROM Students s CROSS JOIN Subjects sub",
        matchedRowPair: pair(alice, math),
      }, {
        type: "JOIN_MATCH",
        title: "Match exams on both IDs and subject names",
        narration: `${exams.length} exam rows match Alice and Math. Both count because each row is an attendance event, not a unique student–subject record.`,
        sqlSnippet: "ON e.student_id = s.student_id AND e.subject_name = sub.subject_name",
        matchedRowPair: pair(exams, alice),
        activeRowIds: ids([...math, ...exams]),
      }, {
        type: "AGGREGATE_COLLAPSE",
        title: "Count matching exams; keep zeroes",
        narration: "Bob and Math survive the left join with NULL on the Examinations side. COUNT(e.subject_name) returns zero rather than counting that placeholder row.",
        sqlSnippet: "COUNT(e.subject_name) AS attended_exams",
        resultRowsSnapshot: [bobMath],
        resultFlow: [{ sourceRowIds: ids([...bob, ...math]), resultRowId: bobMath.id }],
      }];
    }
    case 570: {
      const manager = rows("Employee", { id: 101 });
      const reports = rows("Employee", { managerId: 101 });
      return [{
        type: "JOIN_MATCH",
        title: "Use Employee as both worker and manager",
        narration: "Dan's managerId matches John's id (101). This is a self-join: e and m are two roles for the same table, not separate tables.",
        sqlSnippet: "JOIN Employee e ON e.managerId = m.id",
        matchedRowPair: pair(rows("Employee", { id: 102 }), manager),
      }, {
        type: "GROUP_ROW",
        title: "Group by manager and count direct reports",
        narration: `In this sample, ${reports.length} rows reference John. HAVING applies the threshold to each manager's group, not to individual workers.`,
        sqlSnippet: "GROUP BY m.id, m.name HAVING COUNT(*) >= 5",
        activeRowIds: ids([...manager, ...reports]),
      }];
    }
    case 1934: {
      const example = { user_id: 2 };
      const requests = rows("Confirmations", example);
      const shown = result.filter((r) => r.values.user_id === 2 || r.values.user_id === 6);
      return [{
        type: "JOIN_MATCH",
        title: "Match confirmations to signups",
        narration: "User 2 has one confirmed request and one timeout. User 6 has no matching confirmation rows; LEFT JOIN still retains the signup.",
        sqlSnippet: "LEFT JOIN Confirmations c ON s.user_id = c.user_id",
        matchedRowPair: pair(rows("Signups", example), rows("Confirmations", example)),
        activeRowIds: ids(rows("Signups", { user_id: 6 })),
      }, {
        type: "AGGREGATE_COLLAPSE",
        title: "Average the indicators 1 and 0",
        narration: "Confirmed means 1 and timeout means 0. User 2 averages (1 + 0) / 2 = 0.50. User 6 has no non-NULL indicator, so COALESCE gives 0.00.",
        sqlSnippet: "ROUND(COALESCE(AVG((c.action = 'confirmed')::int), 0), 2)",
        resultRowsSnapshot: shown,
        resultFlow: shown.map((output) => ({
          sourceRowIds: ids([
            ...rows("Signups", { user_id: output.values.user_id }),
            ...(output.values.user_id === 2 ? requests : []),
          ]),
          resultRowId: output.id,
        })),
      }];
    }
    case 1251: {
      const product = { product_id: 1 };
      return [{
        type: "JOIN_MATCH",
        title: "Find the price in effect on the purchase date",
        narration: "Product 1 sold 100 units on Feb 25 at 5 each. The March 1 purchase matches a different price window and costs 20 per unit.",
        sqlSnippet: "u.purchase_date BETWEEN p.start_date AND p.end_date",
        matchedRowPair: pair(rows("UnitsSold", { ...product, units: 100 }), rows("Prices", { ...product, price: 5 })),
      }, {
        type: "AGGREGATE_COLLAPSE",
        title: "Weight the prices by units sold",
        narration: "Product 1 has revenue 100 × 5 + 15 × 20 = 800 across 115 units. Dividing gives 6.96, not the unweighted average of 5 and 20.",
        sqlSnippet: "SUM(p.price * u.units)::numeric / NULLIF(SUM(u.units), 0)",
        activeRowIds: ids([...rows("Prices", product), ...rows("UnitsSold", product)]),
        resultRowsSnapshot: matching(result, product),
      }];
    }
    case 1075: {
      const khaled = { employee_id: 1 };
      const project = { project_id: 1 };
      return [{
        type: "JOIN_MATCH",
        title: "Attach experience to each project assignment",
        narration: "Khaled appears on two projects. Each assignment matches the same Employee row, contributing his three years of experience to that project.",
        sqlSnippet: "ON p.employee_id = e.employee_id",
        matchedRowPair: pair(rows("Project", { ...project, ...khaled }), rows("Employee", khaled)),
      }, {
        type: "AGGREGATE_COLLAPSE",
        title: "Average the experience within each project",
        narration: "Project 1 has three members with 3, 2, and 1 years of experience. Their average is 2.00 years.",
        sqlSnippet: "ROUND(AVG(e.experience_years), 2)",
        activeRowIds: ids(rows("Project", project)),
        resultRowsSnapshot: matching(result, project),
      }];
    }
    case 2356:
      return result.map((output, index): Step => {
        const teacherId = output.values.teacher_id;
        const group = rows("Teacher", { teacher_id: teacherId });
        const subjects = [...new Set(group.map((row) => row.values.subject_id))];
        return {
          type: "AGGREGATE_COLLAPSE",
          title: `Count distinct subjects for teacher ${teacherId}`,
          narration: teacherId === 1
            ? "Subject 2 appears in two departments but counts once. Subjects 2 and 3 give a total of 2."
            : `This teacher has ${subjects.length} distinct subjects: ${subjects.join(", ")}. The group contributes one result row.`,
          sqlSnippet: "COUNT(DISTINCT subject_id) AS cnt",
          resultRowsSnapshot: result.slice(0, index + 1),
          resultFlow: [{ sourceRowIds: ids(group), resultRowId: output.id }],
        };
      });
    case 180:
      return [{
        type: "JOIN_MATCH",
        title: "Find equal values at the next two IDs",
        narration: "The three Logs aliases point to the same table. Starting with id 1, both ids 2 and 3 exist and have the same num, so 1 is a consecutive value.",
        sqlSnippet: "l2.id = l1.id + 1 AND l2.num = l1.num",
        matchedRowPair: pair(rows("Logs", { id: 1 }), rows("Logs", { id: 2 })),
        activeRowIds: ids(rows("Logs", { id: 3 })),
      }];
    case 196:
      return [{
        type: "JOIN_MATCH",
        title: "Find the duplicate with a greater ID",
        narration: "Rows 1 and 3 share an email. Row 3 qualifies for deletion because 3 > 1; row 1 has no smaller matching row and stays.",
        sqlSnippet: "WHERE p.email = q.email AND p.id > q.id",
        matchedRowPair: pair(rows("Person", { id: 3 }), rows("Person", { id: 1 })),
      }];
    case 1667: {
      // Adapt the string example from the hand-authored 3D walkthrough, with
      // only the two names in this fixture.
      return rows("Users").map((row, i): Step => {
        const name = String(row.values.name);
        const head = name[0];
        const tail = name.slice(1);
        return {
          type: "EMIT_RESULT",
          title: `Normalize ${name}`,
          narration: `Uppercase '${head}' and lowercase '${tail}'; concatenate to get '${head.toUpperCase() + tail.toLowerCase()}'.`,
          sqlSnippet: "UPPER(LEFT(name, 1)) || LOWER(SUBSTRING(name FROM 2))",
          activeRowIds: [row.id],
          resultRowsSnapshot: result.slice(0, i + 1),
          resultFlow: [{ sourceRowIds: [row.id], resultRowId: result[i].id }],
        };
      });
    }
  }
}