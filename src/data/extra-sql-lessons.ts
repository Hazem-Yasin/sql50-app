import type { Concept } from "./concepts";

export const extraSqlLessons: Concept[] = [
  {
    slug: "tables-rows-columns",
    title: "Tables, rows, and columns",
    group: "Foundations",
    level: "Beginner",
    summary: "A table stores rows with named, typed columns. Decide what one row represents before you define the columns.",
    explanation: [
      "A table of library branches can use one row per branch, with columns for its code, name, and number of study desks. The column definitions describe the table; the rows are the data currently in it.",
      "A query returns its own set of rows and columns. Selecting two columns does not remove the other columns from the table.",
    ],
    example: {
      sql: `CREATE TEMP TABLE lesson_branches (
  branch_code text,
  branch_name text,
  study_desks integer
);
INSERT INTO lesson_branches (branch_code, branch_name, study_desks)
VALUES ('CEN', 'Central', 24), ('EAS', 'East', 12);

SELECT branch_name, study_desks
FROM lesson_branches
ORDER BY branch_name;`,
      note: "Run the whole block in one session. The first two statements create and fill a temporary practice table; the query shows two rows and two columns.",
    },
    pitfalls: [
      "A table does not promise insertion order. Use ORDER BY when order matters.",
      "Naming a column branch_code does not make it unique. A key constraint is what enforces uniqueness.",
    ],
    problems: [],
    prerequisites: [],
  },
  {
    slug: "postgres-data-types",
    title: "Choosing PostgreSQL data types",
    group: "Foundations",
    level: "Beginner",
    summary: "Pick types that match what your values mean and how you need to compare or calculate with them.",
    explanation: [
      "Use integer for whole counts, numeric for exact decimals, boolean for true/false flags, and text for names or codes. Add constraints separately for rules such as a count that cannot be negative.",
      "Use date for a calendar day and timestamptz for an instant, such as when a payment arrived. PostgreSQL displays a timestamptz in the session time zone unless you explicitly convert it; it does not retain the original zone or offset.",
    ],
    example: {
      sql: `SELECT '0042'::text AS receipt_code,
       19.95::numeric(10,2) * 3 AS total,
       true AS paid,
       DATE '2026-04-10' AS service_date,
       TIMESTAMPTZ '2026-04-10 09:30:00+02:00'
         AT TIME ZONE 'UTC' AS paid_at_utc;`,
      note: "This query needs no tables. The code keeps its leading zeros, the total is exactly 59.85, and the payment time is shown as 07:30 UTC.",
    },
    pitfalls: [
      "Do not store amounts or dates as text when you need arithmetic or chronological comparisons.",
      "real and double precision are approximate. Use numeric when exact decimal arithmetic matters, and remember that numeric(10,2) rounds excess fractional digits on input.",
    ],
    problems: [],
    prerequisites: ["tables-rows-columns"],
  },
  {
    slug: "create-table",
    title: "CREATE TABLE and column constraints",
    group: "Schema design",
    level: "Beginner",
    summary: "Define a table with column names, types, defaults, and rules that apply no matter who writes the data.",
    explanation: [
      "CREATE TABLE defines the shape of a stored row. NOT NULL requires a value, CHECK tests a rule, and DEFAULT supplies a value when an insert omits the column or explicitly asks for DEFAULT.",
      "An identity column generates identifiers; a PRIMARY KEY constraint makes those identifiers unique and non-null. In this demo, TEMP keeps the table confined to the current session. Omit TEMP for a regular table in an application schema.",
    ],
    example: {
      sql: `CREATE TEMP TABLE lesson_books (
  book_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL,
  copies integer NOT NULL DEFAULT 0 CHECK (copies >= 0)
);

INSERT INTO lesson_books (title)
VALUES ('Learning PostgreSQL')
RETURNING book_id, title, copies;`,
      note: "The row gets a generated ID and starts with zero copies. A negative copy count is rejected.",
    },
    pitfalls: [
      "A CHECK condition can pass when its result is unknown. Pair CHECK (copies >= 0) with NOT NULL if a missing count is invalid.",
      "An explicit NULL does not trigger the default. Here it is rejected by NOT NULL.",
    ],
    problems: [],
    prerequisites: ["postgres-data-types", "null-handling"],
  },
  {
    slug: "table-keys",
    title: "Primary, unique, and foreign keys",
    group: "Schema design",
    level: "Beginner",
    summary: "A primary key identifies a row, a unique constraint prevents duplicate values, and a foreign key checks that a referenced row exists.",
    explanation: [
      "A table has at most one primary key, which may span multiple columns. Keep a stable primary key for references, and use UNIQUE for other identifiers that must not repeat, such as a SKU.",
      "A foreign key can point to a primary key or another suitable unique key. Multiple child rows may reference the same parent, so one supplier can supply many products.",
    ],
    example: {
      sql: `CREATE TEMP TABLE lesson_suppliers (
  supplier_id integer PRIMARY KEY,
  name text NOT NULL
);
CREATE TEMP TABLE lesson_products (
  product_id integer PRIMARY KEY,
  sku text NOT NULL UNIQUE,
  supplier_id integer NOT NULL REFERENCES lesson_suppliers (supplier_id)
);

INSERT INTO lesson_suppliers VALUES (1, 'North Supply');
INSERT INTO lesson_products VALUES (10, 'CABLE-2M', 1), (11, 'PLUG-USB', 1);`,
      note: "Both products can refer to supplier 1. Reusing either SKU or inserting a product with a nonexistent supplier ID is rejected.",
    },
    pitfalls: [
      "A nullable foreign key can be NULL without matching a parent. Add NOT NULL when the relationship is required.",
      "PostgreSQL does not automatically index the referencing columns of a foreign key. Consider an index there for lookups or when parent rows are frequently deleted or their keys updated.",
    ],
    problems: [],
    prerequisites: ["create-table"],
  },
  {
    slug: "relational-modeling",
    title: "Modeling one-to-many and many-to-many relationships",
    group: "Schema design",
    level: "Intermediate",
    summary: "Store each entity once and use foreign keys to express how rows relate, rather than repeating lists or names.",
    explanation: [
      "For one-to-many, put a foreign key on the many side. For many-to-many, create a junction table with a foreign key to each side: a member can join many teams, and a team can have many members.",
      "The junction row represents one membership. Its composite primary key prevents the same member from joining the same team twice; details that vary by membership, such as role, belong there.",
    ],
    example: {
      sql: `CREATE TEMP TABLE lesson_teams (id integer PRIMARY KEY, name text NOT NULL);
CREATE TEMP TABLE lesson_members (id integer PRIMARY KEY, name text NOT NULL);
CREATE TEMP TABLE lesson_memberships (
  team_id integer REFERENCES lesson_teams (id),
  member_id integer REFERENCES lesson_members (id),
  role text NOT NULL,
  PRIMARY KEY (team_id, member_id)
);

INSERT INTO lesson_teams VALUES (1, 'Support'), (2, 'Training');
INSERT INTO lesson_members VALUES (7, 'Mina');
INSERT INTO lesson_memberships VALUES (1, 7, 'Lead'), (2, 7, 'Volunteer');

SELECT t.name AS team, m.name AS member, tm.role
FROM lesson_memberships AS tm
JOIN lesson_teams AS t ON t.id = tm.team_id
JOIN lesson_members AS m ON m.id = tm.member_id
ORDER BY t.id;`,
      note: "Mina is stored once but appears in two membership rows, with a different role on each team.",
    },
    pitfalls: [
      "Avoid comma-separated member IDs. Foreign keys cannot validate each item in a text list, and joining becomes harder.",
      "A surrogate membership ID alone does not prevent duplicate memberships. Keep a uniqueness rule on the team/member pair.",
    ],
    problems: [],
    prerequisites: ["table-keys", "inner-join"],
  },
  {
    slug: "alter-table",
    title: "ALTER TABLE and schema migrations",
    group: "Schema design",
    level: "Intermediate",
    summary: "Change an existing table in steps that account for old rows, new writes, and application compatibility.",
    explanation: [
      "ALTER TABLE can add, rename, or remove columns and change constraints. To make a new field required, decide what it means for existing rows, backfill those rows, and then enforce NOT NULL.",
      "A default applies to future inserts that omit the column. Setting a default on an existing column does not rewrite its old NULL values.",
    ],
    example: {
      sql: `CREATE TEMP TABLE lesson_devices (id integer PRIMARY KEY);
INSERT INTO lesson_devices VALUES (1);

ALTER TABLE lesson_devices ADD COLUMN status text;
ALTER TABLE lesson_devices ALTER COLUMN status SET DEFAULT 'pending';
UPDATE lesson_devices SET status = 'pending' WHERE status IS NULL;
ALTER TABLE lesson_devices ALTER COLUMN status SET NOT NULL;

SELECT id, status FROM lesson_devices;`,
      note: "The existing device is backfilled to 'pending'; future inserts that omit status also get 'pending'.",
    },
    pitfalls: [
      "A concurrent writer can insert an explicit NULL while the column is still nullable. Coordinate application changes and backfill before enforcing the rule.",
      "ALTER TABLE can take strong locks, and validation or backfills can be costly. Test migrations at realistic scale before applying them to a busy table.",
    ],
    problems: [],
    prerequisites: ["create-table"],
  },
  {
    slug: "insert-returning",
    title: "INSERT and RETURNING",
    group: "Working with data",
    level: "Beginner",
    summary: "Add rows with INSERT and retrieve generated IDs or defaults with RETURNING, without a separate query.",
    explanation: [
      "List the columns you are supplying, then give one VALUES tuple per row. Omitted columns use their defaults if available, otherwise NULL, subject to constraints.",
      "RETURNING reports the rows actually inserted. It can return database-generated values such as an identity key or a default status.",
    ],
    example: {
      sql: `CREATE TEMP TABLE lesson_tickets (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subject text NOT NULL,
  status text NOT NULL DEFAULT 'open'
);

INSERT INTO lesson_tickets (subject)
VALUES ('Printer jam'), ('Replace keyboard')
RETURNING id, subject, status;`,
      note: "The result contains both new tickets with generated IDs and status 'open'.",
    },
    pitfalls: [
      "Leaving out the column list ties the values to the table's declared column order.",
      "Do not query MAX(id) to find the row you inserted. It might belong to someone else's insert; use RETURNING instead.",
    ],
    problems: [],
    prerequisites: ["create-table"],
  },
  {
    slug: "update-returning",
    title: "UPDATE with WHERE and RETURNING",
    group: "Working with data",
    level: "Beginner",
    summary: "Change only the rows that meet a condition, and return the rows PostgreSQL actually updated.",
    explanation: [
      "SET computes the new values, and WHERE chooses the rows to change. An expression like units = units - 1 uses the stored value, so the application does not have to read the count and calculate a replacement separately.",
      "Put guard conditions in the UPDATE itself. Here, zero returned rows means no stock row met both the SKU and availability conditions.",
    ],
    example: {
      sql: `CREATE TEMP TABLE lesson_stock (
  sku text PRIMARY KEY,
  units integer NOT NULL CHECK (units >= 0)
);
INSERT INTO lesson_stock VALUES ('MUG', 2), ('PLATE', 0);

UPDATE lesson_stock
SET units = units - 1
WHERE sku = 'MUG' AND units > 0
RETURNING sku, units;`,
      note: "The update returns MUG with 1 unit remaining. PLATE is unchanged.",
    },
    pitfalls: [
      "Without WHERE, UPDATE targets every row. Check the predicate before running it against real data.",
      "A preview SELECT is useful, but another transaction can change data before the UPDATE. Keep the safety check in the UPDATE's WHERE clause.",
    ],
    problems: [],
    prerequisites: ["insert-returning", "where-and-operators"],
  },
  {
    slug: "upsert-on-conflict",
    title: "UPSERT with ON CONFLICT",
    group: "Working with data",
    level: "Intermediate",
    summary: "Insert a row, update the matching row, or skip it if a uniqueness conflict occurs.",
    explanation: [
      "Use INSERT ... ON CONFLICT (key) DO UPDATE when an import should replace selected values for an existing key. The target must match a suitable unique index or constraint, such as the primary key here.",
      "Inside DO UPDATE, EXCLUDED refers to the proposed row; the target table holds the existing row. Use DO NOTHING instead when duplicates should be ignored without changing stored values.",
    ],
    example: {
      sql: `CREATE TEMP TABLE lesson_catalog (
  sku text PRIMARY KEY,
  price numeric(10,2) NOT NULL CHECK (price >= 0)
);
INSERT INTO lesson_catalog VALUES ('MUG', 9.50);

INSERT INTO lesson_catalog (sku, price)
VALUES ('MUG', 10.00), ('PLATE', 6.25)
ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price
RETURNING sku, price;`,
      note: "MUG is updated to 10.00 and PLATE is inserted at 6.25. RETURNING shows both changes.",
    },
    pitfalls: [
      "Checking for a row and then choosing INSERT or UPDATE in application code can race with another writer. Let the database resolve the uniqueness conflict.",
      "In one DO UPDATE batch, duplicate input keys can try to update the same row twice and cause an error. Deduplicate the input first.",
    ],
    problems: [],
    prerequisites: ["table-keys", "update-returning"],
  },
  {
    slug: "sql-views",
    title: "Views as reusable queries",
    group: "Working with data",
    level: "Intermediate",
    summary: "Give a query a name so callers can reuse the same columns and filters without copying its SQL.",
    explanation: [
      "An ordinary view stores a query definition, not a separate copy of its result. Querying it reads the underlying data visible to your transaction.",
      "Use a view to centralize rules such as which jobs count as open. Callers can still filter, join, or sort the view's rows like rows from a table.",
    ],
    example: {
      sql: `CREATE TEMP TABLE lesson_jobs (id integer PRIMARY KEY, state text NOT NULL);
INSERT INTO lesson_jobs VALUES (1, 'open'), (2, 'closed');

CREATE TEMP VIEW lesson_open_jobs AS
SELECT id FROM lesson_jobs WHERE state = 'open';

SELECT id FROM lesson_open_jobs ORDER BY id;
UPDATE lesson_jobs SET state = 'open' WHERE id = 2;
SELECT id FROM lesson_open_jobs ORDER BY id;`,
      note: "The first read returns ID 1; after the update, the same view returns IDs 1 and 2 without a refresh.",
    },
    pitfalls: [
      "An ordinary view does not cache its results or make a slow query fast. A materialized view stores a result and needs a refresh to reflect later changes.",
      "Use ORDER BY in the query that reads the view when callers depend on a specific order.",
    ],
    problems: [],
    prerequisites: ["select-from", "update-returning"],
  },
  {
    slug: "transaction-basics",
    title: "Transactions: BEGIN, COMMIT, and ROLLBACK",
    group: "Transactions",
    level: "Beginner",
    summary: "Group related writes into one unit so they commit together or are discarded together.",
    explanation: [
      "BEGIN opens a transaction. COMMIT makes its changes permanent; ROLLBACK discards its uncommitted changes. Use one transaction when a change such as moving stock requires more than one write.",
      "In autocommit mode, standalone statements commit individually unless they are inside an explicit transaction. Before committing a real transfer, check that both updates affected the expected rows; updating zero rows is not an SQL error.",
    ],
    example: {
      sql: `CREATE TEMP TABLE lesson_bins (
  bin text PRIMARY KEY,
  units integer NOT NULL CHECK (units >= 0)
);
INSERT INTO lesson_bins VALUES ('A', 8), ('B', 3);

BEGIN;
UPDATE lesson_bins SET units = units - 2 WHERE bin = 'A';
UPDATE lesson_bins SET units = units + 2 WHERE bin = 'B';
COMMIT;

SELECT bin, units FROM lesson_bins ORDER BY bin;`,
      note: "The committed balances are A = 6 and B = 5. In a fresh session, replace COMMIT with ROLLBACK to see the starting balances A = 8 and B = 3.",
    },
    pitfalls: [
      "Committing the debit and credit separately can leave a half-finished transfer if the second write fails.",
      "After most statement errors inside an explicit PostgreSQL transaction, subsequent statements fail until you roll back the transaction or roll back to an earlier savepoint.",
    ],
    problems: [],
    prerequisites: ["update-returning"],
  },
  {
    slug: "transaction-savepoints",
    title: "Savepoints and partial rollback",
    group: "Transactions",
    level: "Intermediate",
    summary: "Mark a point inside a transaction so you can undo part of the work without discarding everything.",
    explanation: [
      "SAVEPOINT names a point in the current transaction. ROLLBACK TO SAVEPOINT undoes changes since that point but leaves the transaction open.",
      "A savepoint can protect earlier work when an optional step fails or is abandoned. RELEASE SAVEPOINT removes the marker; only COMMIT makes the transaction's changes permanent.",
    ],
    example: {
      sql: `CREATE TEMP TABLE lesson_tasks (name text PRIMARY KEY);

BEGIN;
INSERT INTO lesson_tasks VALUES ('Pack order');
SAVEPOINT gift_option;
INSERT INTO lesson_tasks VALUES ('Add gift wrap');
ROLLBACK TO SAVEPOINT gift_option;
RELEASE SAVEPOINT gift_option;
COMMIT;

SELECT name FROM lesson_tasks;`,
      note: "Only 'Pack order' remains after commit. The gift-wrap task was added after the savepoint and was undone.",
    },
    pitfalls: [
      "If a statement fails and no savepoint was set beforehand, you cannot create one to recover the earlier work in that transaction.",
      "Releasing a savepoint is not a commit. A later full ROLLBACK still discards the earlier work.",
    ],
    problems: [],
    prerequisites: ["transaction-basics"],
  },
  {
    slug: "transaction-isolation",
    title: "Isolation levels and snapshots",
    group: "Transactions",
    level: "Advanced",
    summary: "Isolation controls which changes from concurrent transactions your statements can see.",
    explanation: [
      "At READ COMMITTED, PostgreSQL's default, each SELECT sees a snapshot taken at the start of that statement. Two reads in one transaction can therefore see different committed data.",
      "At REPEATABLE READ, queries see the same snapshot from the first query or data change, plus the transaction's own changes. SERIALIZABLE goes further: PostgreSQL may abort a transaction rather than let concurrent transactions commit with a result that could not happen in any serial order.",
    ],
    example: {
      sql: `-- Setup in session B (committed before step 1)
CREATE TABLE lesson_isolation_orders (id integer PRIMARY KEY);
INSERT INTO lesson_isolation_orders VALUES (1);

-- 1. Session A
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT count(*) FROM lesson_isolation_orders; -- 1

-- 2. Session B
INSERT INTO lesson_isolation_orders VALUES (2); -- commit before step 3

-- 3. Session A
SELECT count(*) FROM lesson_isolation_orders; -- still 1
COMMIT;
SELECT count(*) FROM lesson_isolation_orders; -- now 2

-- Cleanup in session B
DROP TABLE lesson_isolation_orders;`,
      note: "Run the labeled blocks in order in two connections to the same disposable database, with autocommit enabled. If you rerun using READ COMMITTED, session A's second count is 2.",
    },
    pitfalls: [
      "BEGIN alone does not freeze what every query sees. At READ COMMITTED, a later query can see rows committed since the previous query.",
      "REPEATABLE READ does not prevent every concurrency anomaly. When you receive a serialization failure (SQLSTATE 40001), retry the whole transaction, not just the last statement.",
    ],
    problems: [],
    prerequisites: ["transaction-basics"],
  },
  {
    slug: "row-level-locks",
    title: "Row locks and SELECT FOR UPDATE",
    group: "Transactions",
    level: "Advanced",
    summary: "Lock a row when you need to read it and act on it before another transaction can change it.",
    explanation: [
      "SELECT ... FOR UPDATE takes a row lock that lasts until the transaction ends in this example. Another writer targeting the same row waits by default, but an ordinary SELECT can still read the last committed version.",
      "When one conditional UPDATE can express the operation, use it directly: UPDATE already locks the row it changes. FOR UPDATE is useful when the decision needs multiple statements in the same transaction.",
    ],
    example: {
      sql: `-- Setup in session A (with autocommit)
CREATE TABLE lesson_workshops (
  id integer PRIMARY KEY,
  seats_left integer NOT NULL CHECK (seats_left >= 0)
);
INSERT INTO lesson_workshops VALUES (1, 1);

-- 1. Session A: lock and inspect the last seat, then pause
BEGIN;
SELECT seats_left FROM lesson_workshops WHERE id = 1 FOR UPDATE;

-- 2. Session B: this waits for A's transaction
BEGIN ISOLATION LEVEL READ COMMITTED;
UPDATE lesson_workshops SET seats_left = seats_left - 1
WHERE id = 1 AND seats_left > 0
RETURNING seats_left;

-- 3. While B waits, session A takes the last seat
UPDATE lesson_workshops SET seats_left = seats_left - 1 WHERE id = 1;
COMMIT;

-- 4. Session B: UPDATE returned no rows
COMMIT;

-- Cleanup in session A
DROP TABLE lesson_workshops;`,
      note: "Use two connections to the same disposable database. When A commits, B wakes up and rechecks its WHERE condition against the new row version, which has no seats left.",
    },
    pitfalls: [
      "In autocommit, a standalone SELECT FOR UPDATE releases its locks when the statement's transaction ends, before a later UPDATE can use them.",
      "Keep lock-holding transactions short. When several rows must be locked, acquire them in a consistent order to reduce deadlocks.",
    ],
    problems: [],
    prerequisites: ["transaction-isolation"],
  },
  {
    slug: "btree-indexes",
    title: "B-tree indexes and column order",
    group: "Query performance",
    level: "Intermediate",
    summary: "A B-tree index can speed up selective equality and range filters and sometimes return rows in the requested order.",
    explanation: [
      "Choose index columns from the queries you run. A multicolumn B-tree is generally most efficient when the query constrains its leading columns. Here, the account ID narrows the search, and the timestamp lets PostgreSQL scan that account's newest events first.",
      "Indexes occupy storage and add write overhead. Primary key and unique constraints already create supporting indexes in PostgreSQL, so check for an existing index before adding another.",
    ],
    example: {
      sql: `CREATE TEMP TABLE lesson_events (account_id integer, occurred_at timestamptz);
INSERT INTO lesson_events
SELECT n % 1000, TIMESTAMPTZ '2026-04-10 00:00:00+00' + n * INTERVAL '1 second'
FROM generate_series(1, 50000) AS g(n);

CREATE INDEX ON lesson_events (account_id, occurred_at DESC);
ANALYZE lesson_events;

SELECT occurred_at
FROM lesson_events
WHERE account_id = 42
ORDER BY occurred_at DESC
LIMIT 5;`,
      note: "The index matches the account filter and newest-first order. Add EXPLAIN before the SELECT to see the chosen plan; PostgreSQL can still choose another plan if it estimates that it is cheaper.",
    },
    pitfalls: [
      "An index on (account_id, occurred_at) is not generally a good substitute for an index on occurred_at when the main query filters by time across all accounts.",
      "Adding an index to every column pays maintenance costs even for indexes your queries rarely use.",
    ],
    problems: [],
    prerequisites: ["table-keys", "where-and-operators", "order-by-limit"],
  },
  {
    slug: "explain-analyze",
    title: "Reading EXPLAIN and EXPLAIN ANALYZE",
    group: "Query performance",
    level: "Intermediate",
    summary: "Inspect how PostgreSQL plans a query, then measure how that plan actually runs.",
    explanation: [
      "EXPLAIN shows the planner's chosen steps and estimates. Costs are relative planner units, not milliseconds. A sequential scan can be the right choice when the query needs a large share of the table.",
      "EXPLAIN (ANALYZE, BUFFERS) executes the query and adds actual timings, row counts, and buffer usage. Compare estimated and actual rows at each node; actual rows and times are averages per loop when a node runs repeatedly.",
    ],
    example: {
      sql: `CREATE TEMP TABLE lesson_requests (id integer PRIMARY KEY, path text NOT NULL);
INSERT INTO lesson_requests
SELECT n, '/request/' || n FROM generate_series(1, 20000) AS g(n);
ANALYZE lesson_requests;

EXPLAIN (ANALYZE, BUFFERS)
SELECT path FROM lesson_requests WHERE id = 7000;`,
      note: "Check whether the plan uses the primary-key index and compare its row estimate with the one row found. Timing and buffer counts vary by run.",
    },
    pitfalls: [
      "EXPLAIN ANALYZE really runs the statement. On UPDATE, INSERT, or DELETE it performs writes, so use plain EXPLAIN when you only want a plan, or measure against disposable data.",
      "A plan from a tiny sample can differ from production. Test with representative data and current statistics.",
    ],
    problems: [],
    prerequisites: ["btree-indexes"],
  },
];