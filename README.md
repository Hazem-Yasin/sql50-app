# SQL Workbench

A hands-on PostgreSQL course, with LeetCode's [SQL 50](https://leetcode.com/studyplan/top-sql-50/) as a separate practice track.

---

## Features

- **Interactive 3D SQL Engine (`/playground`)**: A WebGL/Three.js sandbox with an in-browser SQL interpreter. Write queries or select presets (Self Join, Inner Join, Cross Join, Group By & Having, Window/Ranking, WHERE filtering) to watch 3D tables spawn, records scan, relation arcs form, and results stream onto the 3D Output Platform.
- **Learn SQL (`/` and `/concepts`)**: A control-panel workspace with collapsible folders and scrollable lessons. Each lesson shows its sections in order, with an “On this page” outline for direct links. The original 28 concepts keep their animated ERDs; 16 additional lessons cover foundations, schema design, data changes, transactions, and query performance with practical PostgreSQL examples.
- **Light and dark themes**: The site follows the system setting initially and remembers a manual choice in the current browser. Diagrams and code surfaces keep their own high-contrast styling.
- **SQL 50 Practice (`/problems`, `/problems/[id]`)**: Browse all 50 problems from seven collapsible category folders, on both the overview and individual problem pages. Problems have English and Egyptian Arabic explanations, sample tables, and practice tools. **Reveal solution and full ERD** unlocks the reference SQL, animated walkthrough, and lab autofill. Cyan arrows show input-to-result flow, with row-level links where the walkthrough identifies the contributing rows.
- **LeetCode 75 (`/algorithms`)**: All 75 problems from LeetCode's [LeetCode 75](https://leetcode.com/studyplan/leetcode-75/) plan, in 22 groups. There are 27 topic lessons (Big-O, recursion, two pointers, DP, graphs and more). Each problem page has English and Egyptian Arabic hints, the topics to study first, target complexity and common mistakes. The **Python solution is hidden until you reveal it**; it is a nudge, not security, because the site is static and the code ships in the page data. All 75 solutions live in `algorithms/leetcode75/solutions/` and pass 75 tests in `algorithms/leetcode75/tests/` (LeetCode's examples plus edge cases, not its hidden tests). Run them with `cd algorithms/leetcode75; $env:PYTHONPATH='.'; python -m unittest discover -s tests`. `npm run build` regenerates `src/data/dsa-solutions.json` from those files. The plan data is committed in `src/data/leetcode75.json`; refresh it with `node scripts/fetch-leetcode75.mjs`.

---

## Practice and progress

In any 2D ERD, click a table header, column, or row for details. The inspector highlights the relationships or row flows shown in that step. Locked problems still show only sample inputs, and animation effects respect reduced motion.

Before the certificate, practice at your own pace: the `INNER JOIN`, `LEFT JOIN`, and `GROUP BY and HAVING` lessons include inline prediction questions. In any SQL 50 problem, open **Practice SQL** and use **Check my query** to compare your work with a fresh copy of the sample, without creating the larger lab or revealing the solution. A sample pass is not LeetCode acceptance.

**Continue learning** remembers your last lesson. Lessons you mark as reviewed and problems that pass a sample check are counted separately in the folder sidebar. Progress stays in the current browser; no sign-up, sign-in, or sync.

## Completion certificate

Pass the SQL fundamentals quiz on `/certificate` (8 out of 10) to personalize a self-reported SQL 50 milestone and download a PNG or an 11-second clip. Quiz success is saved in the current browser; it does not verify LeetCode submissions. The animation assembles the SQL badge from every problem title in study-plan order, then reveals the certificate. Names and exports stay in the browser. The clip uses MP4 where the browser supports recording it, otherwise WebM. This is not an official LeetCode credential.

For an editable 3D version of the animation, see [the Blender scene instructions](blender/README.md).

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack, React 19)
- **3D Graphics Engine**: Three.js, OrbitControls, custom Canvas Textures & Raycasting
- **Language**: TypeScript 5.9 (Strict mode)
- **Styling**: Pure CSS with dark mode support (no heavy UI libraries)
- **Deployment**: Static Site Generation (SSG) for Vercel (zero runtime database or environment variables required)

---

## Getting Started & Commands

```bash
npm install
npm run dev              # local dev server on http://localhost:3000
npm run generate         # db/sql50_database.sql -> src/data/problems.json
npm run check:concepts   # validates lesson prerequisites and links to problem solutions
npm run typecheck        # tsc --noEmit
npm run lint             # ESLint 10 flat config
npm run build            # prebuild (generate + check), then prerender routes
node scripts/check-practice-samples.mjs  # exercise the learner's sample checker (Node 24)
```

---

## Project Structure

| Path | Description |
|---|---|
| `src/components/sql-3d-engine/` | Self-contained 3D engine: `SceneManager.ts`, `mesh-generators.ts`, `concept-scenarios.ts`, `sql-interpreter.ts`, `Sql3DViewer.tsx` |
| `src/app/concepts/[slug]/` | Static individual concept pages with embedded 3D viewer |
| `src/app/playground/` | Live 3D SQL playground with interactive query console |
| `src/app/problems/[id]/` | Problem solution pages |
| `db/sql50_database.sql` | Single source of truth for problem definitions & solutions |
| `scripts/generate-data.mjs` | Parses SQL database script into `src/data/problems.json` |
| `scripts/check-concepts.mjs` | Concept coverage and keyword validation engine |
| `docs/3D_SQL_ENGINE.md` | Architecture and spatial design documentation for the 3D visualizer |

---

## Future Roadmap

- [ ] **WASM SQL Engine Integration**: Embed WebAssembly SQLite / PGlite in the client to support 100% full-spec SQL (CTEs, recursive queries, window framing, subqueries) in the 3D canvas.
- [ ] **3D Visualizations on Problem Pages (`/problems/[id]`)**: Embed 3D visual step animations for LeetCode problem test cases directly in the problem detail view.
- [ ] **Physics & Particle FX**: Add particle beams and gravity physics for rows falling into table grids and merging into result sets.
- [ ] **Multi-Dialect Solutions**: Add MySQL and SQL Server (T-SQL) tabs alongside PostgreSQL solutions.
- [ ] **Solution Verification**: Automated test runner verifying all 50 PostgreSQL solutions against real database test suites.
