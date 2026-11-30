"use client";

import { useState } from "react";
import type { ConceptScenario } from "@/components/sql-3d-engine/concept-scenarios";
import type { DbLab } from "@/data/db-labs/types";
import type { SampleFixture } from "@/lib/sample-check";
import { DbLabPanel } from "./DbLabPanel";
import { ProblemViewer } from "./ProblemViewer";

interface ProblemPracticeProps {
  erdScenario: ConceptScenario;
  scenario?: ConceptScenario;
  lab?: DbLab;
  sample: SampleFixture;
  solution: string;
}

export function ProblemPractice({ erdScenario, scenario, lab, sample, solution }: ProblemPracticeProps) {
  const [revealed, setRevealed] = useState(false);
  const schemaPreview: ConceptScenario = {
    title: erdScenario.title,
    tables: erdScenario.tables,
    erdRelations: [],
    steps: [{ id: 0, type: "CREATE_TABLE", title: "Sample tables only", narration: "" }],
  };

  return (
    <>
      <section aria-labelledby="problem-erd-heading">
        <h2 id="problem-erd-heading">{revealed ? "Animated ERD" : "Sample tables"}</h2>
        <div className="erd-mode-notice">
          <div role="status">
            <strong>{revealed ? "Full walkthrough unlocked" : "🔒 Full ERD locked"}</strong>
            <p>{revealed
              ? "Press Play or Next to follow the data from the sample tables into the result."
              : "This preview shows the input tables only. Try the problem first, then reveal the solution to see the animated walkthrough, data-flow arrows, and result."}</p>
          </div>
          <button type="button" className="study-action" aria-expanded={revealed}
            aria-controls="problem-erd-panel reference-sql" onClick={() => setRevealed((open) => !open)}>
            {revealed ? "Hide solution and full ERD" : "Reveal solution and full ERD"}
          </button>
        </div>
        <div id="problem-erd-panel">
          <ProblemViewer key={revealed ? "walkthrough" : "schema"} previewOnly={!revealed}
            erdScenario={revealed ? erdScenario : schemaPreview} scenario={revealed ? scenario : undefined} />
        </div>
      </section>

      <h2>Practice database</h2>
      <DbLabPanel lab={lab} sample={sample} solution={revealed ? solution : undefined} />

      <section id="solution" aria-labelledby="solution-heading" className="problem-solution">
        <h2 id="solution-heading">PostgreSQL solution</h2>
        <div className="card">
          <p className="solution-state" role="status">{revealed ? "Solution revealed" : "🔒 Solution hidden"}</p>
          <p>{revealed
            ? "Compare this reference query with your own. It was tested on the site’s examples, not LeetCode’s hidden tests."
            : "Try it yourself first. Write a first draft or work through one sample row. If you’re stuck, you can still reveal the solution."}</p>
          <button type="button" className="study-action" aria-expanded={revealed} aria-controls="problem-erd-panel reference-sql"
            onClick={() => setRevealed((open) => !open)}>
            {revealed ? "Hide solution" : "Reveal solution and walkthrough"}
          </button>
          <div id="reference-sql" hidden={!revealed}>{revealed && <pre><code>{solution}</code></pre>}</div>
        </div>
      </section>
    </>
  );
}
