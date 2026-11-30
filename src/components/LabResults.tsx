"use client";

import type { QueryResult } from "@/lib/sql-wasm";
import type { SampleCheckResult } from "@/lib/sample-check";

interface LabResultsProps {
  info: string[];
  sql: string;
  setSql: (s: string) => void;
  run: () => void;
  checkQuery: () => void;
  check: SampleCheckResult | null;
  checking: boolean;
  busy: boolean;
  canRun: boolean;
  solution?: string;
  result: QueryResult | null;
  ms: number | null;
}

const MAX_SHOWN = 100;

/** Query box, run buttons and result table for an existing lab database. */
export function LabResults({ info, sql, setSql, run, checkQuery, check, checking, busy, canRun, solution, result, ms }: LabResultsProps) {
  return (
    <>
      {info.length > 0 && <p className="muted" style={{ fontSize: "0.82rem" }}>
        {info.join(" · ")}
      </p>}
      <textarea
        value={sql}
        aria-label="Your SQL query"
        readOnly={busy}
        onChange={(e) => setSql(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            if (canRun) run();
            else checkQuery();
          }
        }}
        placeholder="Write your PostgreSQL query here"
        rows={6}
        style={{
          width: "100%",
          boxSizing: "border-box",
          fontFamily: "ui-monospace, monospace",
          fontSize: "0.88rem",
          padding: "10px 12px",
          background: "#020617",
          color: "#38bdf8",
          border: "1px solid #334155",
          borderRadius: "6px",
        }}
      />
      <p style={{ margin: "8px 0", display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="study-action" onClick={checkQuery} disabled={busy || !sql.trim()}>
          {checking ? "Checking sample…" : "Check my query"}
        </button>
        {canRun && <button type="button" className="study-action" onClick={run} disabled={busy || !sql.trim()}>
          Run on practice database
        </button>}
        {solution && <button type="button" className="study-action" disabled={busy} onClick={() => setSql(solution)}>
          Fill in reference solution
        </button>}
      </p>
      <div role="status">
        {checking && <p className="muted">Running on a fresh sample database…</p>}
        {check && <p className="sample-feedback" data-status={check.status}><strong>{
          check.status === "pass" ? "Passed sample check" : check.status === "fail" ? "Sample doesn’t match" : "Couldn’t check query"
        }.</strong> {check.message}</p>}
      </div>

      {result?.error && <p style={{ color: "#fca5a5" }}>{result.error}</p>}
      {result && !result.error && (
        <>
          <p className="muted" style={{ fontSize: "0.82rem" }}>
            {result.rowCount.toLocaleString()} row{result.rowCount === 1 ? "" : "s"}
            {ms !== null ? ` · ${ms} ms` : ""}
            {result.rows.length > MAX_SHOWN ? ` · showing first ${MAX_SHOWN}` : ""}
          </p>
          {result.columns.length > 0 && (
            <div style={{ overflow: "auto", maxHeight: 360 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
                <thead>
                  <tr>
                    {result.columns.map((c) => (
                      <th key={c} style={{ textAlign: "left", padding: "6px 10px", color: "#38bdf8" }}>
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.slice(0, MAX_SHOWN).map((row, i) => (
                    <tr key={i} style={{ borderTop: "1px solid var(--border)" }}>
                      {result.columns.map((c) => (
                        <td key={c} style={{ padding: "5px 10px" }}>
                          {row[c] === null ? "NULL" : String(row[c])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}
