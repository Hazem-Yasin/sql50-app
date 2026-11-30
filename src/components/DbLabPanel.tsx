"use client";

/**
 * DbLabPanel.tsx
 *
 * Collapsed-by-default SQL editor with a disposable sample checker and an
 * optional, separately seeded practice database.
 */

import { useState } from "react";
import { createLabDb, describeLabDb, runLabQuery } from "@/lib/lab-db";
import type { QueryResult } from "@/lib/sql-wasm";
import type { SampleCheckResult, SampleFixture } from "@/lib/sample-check";
import type { DbLab } from "@/data/db-labs/types";
import { recordSamplePass } from "@/lib/study-progress";
import { LabResults } from "./LabResults";
import { LAB_SIZES, scaleSeed } from "@/data/db-labs/scale";

interface DbLabPanelProps {
  lab?: DbLab;
  sample: SampleFixture;
  solution?: string;
}

type Status = "empty" | "creating" | "ready" | "error";

export function DbLabPanel({ lab, sample, solution }: DbLabPanelProps) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("empty");
  const [info, setInfo] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sql, setSql] = useState("");
  const [result, setResult] = useState<QueryResult | null>(null);
  const [ms, setMs] = useState<number | null>(null);
  const [sizeKey, setSizeKey] = useState("standard");
  const [check, setCheck] = useState<SampleCheckResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [running, setRunning] = useState(false);
  const busy = checking || running || status === "creating";

  const create = async () => {
    if (!lab || busy) return;
    setStatus("creating");
    setError(null);
    setResult(null);
    try {
      const t0 = performance.now();
      const factor = LAB_SIZES.find((s) => s.key === sizeKey)?.factor ?? 1;
      await createLabDb(lab.id, scaleSeed(lab.seed, factor));
      setInfo(await describeLabDb(lab.id));
      setMs(Math.round(performance.now() - t0));
      setStatus("ready");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus("error");
    }
  };

  const run = async () => {
    if (!lab || busy || !sql.trim() || status !== "ready") return;
    setRunning(true);
    const t0 = performance.now();
    setError(null);
    try {
      const r = await runLabQuery(lab.id, sql);
      setMs(Math.round(performance.now() - t0));
      setResult(r);
      if (!r.error) setInfo(await describeLabDb(lab.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(false);
    }
  };

  async function checkQuery() {
    if (busy || !sql.trim()) return;
    setChecking(true);
    setCheck(null);
    try {
      const { checkSampleQuery } = await import("@/lib/sample-check");
      const feedback = await checkSampleQuery(sample, sql);
      setCheck(feedback);
      if (feedback.status === "pass") recordSamplePass(sample.id);
    } catch {
      setCheck({ status: "error", message: "The sample checker could not start. Try again." });
    } finally {
      setChecking(false);
    }
  }

  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "10px",
        margin: "1rem 0",
      }}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        style={{
          width: "100%",
          textAlign: "left",
          padding: "12px 16px",
          background: "transparent",
          color: "var(--text)",
          border: "none",
          cursor: "pointer",
          fontSize: "0.95rem",
          fontWeight: 600,
        }}
      >
        {open ? "▾" : "▸"} Practice SQL
      </button>

      {open && (
        <div style={{ padding: "0 16px 16px" }}>
          <p className="muted" style={{ marginTop: 0 }}>
            <strong>Check my query</strong> uses a fresh copy of the small sample. You don&apos;t need to create a database first. A pass here is not a LeetCode submission result.
          </p>
          {lab && (
            <>
              <p className="muted"><strong>Large practice database:</strong> {lab.issue}</p>
              <details>
                <summary style={{ cursor: "pointer" }}>Show the setup query</summary>
                <pre><code>{scaleSeed(lab.seed, LAB_SIZES.find((s) => s.key === sizeKey)?.factor ?? 1).trim()}</code></pre>
              </details>
              <p style={{ marginBottom: 8, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <select value={sizeKey} onChange={(e) => setSizeKey(e.target.value)} disabled={busy}
                  aria-label="Database size" className="study-action">
                  {LAB_SIZES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                </select>
                <button type="button" className="study-action" onClick={create} disabled={busy}>
                  {status === "creating" ? "Creating…" : status === "ready" ? "Reset database" : "Create database"}
                </button>
              </p>
            </>
          )}
          {error && <p style={{ color: "#fca5a5" }}>{error}</p>}
          <LabResults
            info={info}
            sql={sql}
            setSql={(value) => { setSql(value); setCheck(null); }}
            run={run}
            checkQuery={checkQuery}
            check={check}
            checking={checking}
            busy={busy}
            canRun={status === "ready"}
            solution={solution}
            result={result}
            ms={ms}
          />
        </div>
      )}
    </div>
  );
}
