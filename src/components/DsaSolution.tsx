"use client";

import { useState } from "react";

export function DsaSolution({ code }: { code: string }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <section id="solution" aria-labelledby="dsa-solution-heading" className="problem-solution">
      <h2 id="dsa-solution-heading">Python solution</h2>
      <div className="card">
        <p className="solution-state" role="status">{revealed ? "Solution revealed" : "🔒 Solution hidden"}</p>
        <p>{revealed
          ? "Compare this with your own attempt. It passed our own test cases (LeetCode's examples plus edge cases), not LeetCode's hidden tests."
          : "Try it yourself first. Sketch the approach from the hints, then code one small example by hand. If you're stuck, you can still reveal it."}</p>
        <button type="button" className="study-action" aria-expanded={revealed} aria-controls="dsa-reference-code"
          onClick={() => setRevealed((open) => !open)}>
          {revealed ? "Hide solution" : "Reveal Python solution"}
        </button>
        <div id="dsa-reference-code" hidden={!revealed}>
          {revealed && <pre tabIndex={0} aria-label="Python solution"><code>{code}</code></pre>}
        </div>
      </div>
    </section>
  );
}
