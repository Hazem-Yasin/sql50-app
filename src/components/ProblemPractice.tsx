"use client";

import { useState } from "react";
import type { ConceptScenario } from "@/components/sql-3d-engine/concept-scenarios";
import type { DbLab } from "@/data/db-labs/types";
import { DbLabPanel } from "./DbLabPanel";
import { ProblemViewer } from "./ProblemViewer";

interface ProblemPracticeProps {
  erdScenario: ConceptScenario;
  scenario?: ConceptScenario;
  lab?: DbLab;
  solution: string;
}

export function ProblemPractice({ erdScenario, scenario, lab, solution }: ProblemPracticeProps) {
  const [revealed, setRevealed] = useState(false);
  const schemaPreview: ConceptScenario = {
    title: erdScenario.title,
    tables: erdScenario.tables,
    erdRelations: [],
    steps: [
      { id: 0, type: "CREATE_TABLE", title: "Explore the sample tables", narration: "Start with the data you have. What should one row in your result represent?" },
      ...erdScenario.tables.map((table, index) => ({
        id: index + 1,
        type: "SCAN_ROW" as const,
        title: `Inspect ${table.name}`,
        narration: "Look at these sample rows. Which columns matter for the result you need?",
        activeRowIds: table.rows.map((row) => row.id),
      })),
    ],
  };

  return (
    <>
      <h2>Animated ERD</h2>
      <p className="muted">
        {revealed ? "Step through the query example with the sample tables." : <>
          The sample tables are available now. The walkthrough and result unlock with the <a href="#solution">reference solution</a>.
        </>}
      </p>
      <ProblemViewer key={revealed ? "walkthrough" : "schema"}
        erdScenario={revealed ? erdScenario : schemaPreview} scenario={revealed ? scenario : undefined} />

      {lab && <>
        <h2>Practice database</h2>
        <DbLabPanel id={lab.id} issue={lab.issue} seed={lab.seed} solution={revealed ? solution : undefined} />
      </>}

      <section id="solution" aria-labelledby="solution-heading" className="problem-solution">
        <h2 id="solution-heading">PostgreSQL solution</h2>
        <div className="card">
          <p className="solution-state" role="status">{revealed ? "Solution revealed" : "🔒 Solution hidden"}</p>
          <p>{revealed
            ? "Compare this reference query with your own. It was tested on the site’s examples, not LeetCode’s hidden tests."
            : "Try it yourself first. Write a first draft or work through one sample row. If you’re stuck, you can still reveal the solution."}</p>
          <button type="button" className="study-action" aria-expanded={revealed} aria-controls="reference-sql"
            onClick={() => setRevealed((open) => !open)}>
            {revealed ? "Hide solution" : "Reveal solution and walkthrough"}
          </button>
          <div id="reference-sql" hidden={!revealed}>{revealed && <pre><code>{solution}</code></pre>}</div>
        </div>
      </section>
    </>
  );
}
