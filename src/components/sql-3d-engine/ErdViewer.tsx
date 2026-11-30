"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { ConceptScenario } from "./concept-scenarios";
import { buildErdLayout, colY, ERD, type ErdBox } from "./erd-layout";
import type { CellValue } from "./types";
import { ErdInspector, pickable, type ErdSelection } from "./ErdInspector";

interface ErdViewerProps {
  scenario: ConceptScenario;
  previewOnly?: boolean;
}

const GREEN = "#10b981";
const RED = "#ef4444";
const AMBER = "#f59e0b";

function fmt(v: CellValue | undefined): string {
  if (v === null || v === undefined) return "NULL";
  const s = String(v);
  return s.length > 9 ? s.slice(0, 8) + "…" : s;
}

function edgePath(a: ErdBox, ay: number, b: ErdBox, by: number): string {
  const aLeftOfB = a.x + a.w <= b.x;
  const bLeftOfA = b.x + b.w <= a.x;
  if (a === b) {
    const x = a.x + a.w;
    return `M ${x} ${ay} C ${x + 48} ${ay - (ay === by ? 15 : 0)}, ${x + 48} ${by + (ay === by ? 15 : 0)}, ${x} ${by}`;
  }
  const x1 = aLeftOfB ? a.x + a.w : bLeftOfA ? a.x : a.x + a.w;
  const x2 = aLeftOfB ? b.x : bLeftOfA ? b.x + b.w : b.x + b.w;
  const gap = Math.abs(x2 - x1);
  const direction = x2 >= x1 ? 1 : -1;
  if (gap > ERD.gapX + 1) {
    // Route over intervening tables rather than through their headers or rows.
    const bend = direction * 18;
    const top = 14;
    return `M ${x1} ${ay} Q ${x1 + bend} ${ay} ${x1 + bend} ${ay - 14} V ${top + 8} Q ${x1 + bend} ${top} ${x1 + 2 * bend} ${top} H ${x2 - 2 * bend} Q ${x2 - bend} ${top} ${x2 - bend} ${top + 8} V ${by - 14} Q ${x2 - bend} ${by} ${x2} ${by}`;
  }
  const dx = Math.max(40, gap / 2) * direction;
  return `M ${x1} ${ay} C ${x1 + dx} ${ay}, ${x2 - dx} ${by}, ${x2} ${by}`;
}

export function ErdViewer({ scenario, previewOnly = false }: ErdViewerProps) {
  const layout = useMemo(() => buildErdLayout(scenario), [scenario]);
  const arrowId = useId();
  const diagram = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selection, setSelection] = useState<ErdSelection>();

  const last = scenario.steps.length - 1;
  const index = Math.min(step, last);
  const current = scenario.steps[index];
  const isPlaying = playing && index < last;

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setTimeout(() => setStep(index + 1), 1800);
    return () => window.clearTimeout(id);
  }, [index, isPlaying]);

  function goTo(next: number) {
    setPlaying(false);
    setStep(next);
    setSelection((item) => item?.kind === "row" ? undefined : item);
  }

  if (!current) return null;
  const active = new Set(current.activeRowIds ?? []);
  if (current.matchedRowPair) current.matchedRowPair.forEach((id) => active.add(id));
  current.resultFlow?.forEach(({ sourceRowIds }) => sourceRowIds.forEach((id) => active.add(id)));
  const rejected = current.passedCondition === false;
  const rowColor = rejected ? RED : current.matchedRowPair || current.passedCondition ? GREEN : AMBER;
  const resultRows = current.resultRowsSnapshot ?? [];
  const resultBox = layout.boxes.find((b) => b.isResult);
  const visibleResults = resultRows.slice(-ERD.maxResultRows);
  const selectedBox = layout.boxes.find((box) => box.key === selection?.box);
  const selectedRow = selection?.kind === "row" && selectedBox
    ? (selectedBox.isResult ? visibleResults : selectedBox.rows).find((row) => row.id === selection.id)
    : undefined;

  function isPicked(item: ErdSelection) {
    if (item.box !== selection?.box) return false;
    if (item.kind === "column") return selection.kind === "column" && item.name === selection.name;
    if (item.kind === "row") return selection.kind === "row" && item.id === selection.id;
    return selection.kind === "table";
  }

  function inspect(item: ErdSelection, label: string) {
    return pickable(label, isPicked(item), () => {
      setPlaying(false);
      setSelection(isPicked(item) ? undefined : item);
    });
  }

  function sourcePreview(box: ErdBox) {
    if (box.rows.length <= ERD.maxRows) return box.rows;
    const selected = box.rows.filter((row) => active.has(row.id)).slice(0, ERD.maxRows);
    const ids = new Set(selected.map((row) => row.id));
    for (const row of box.rows) {
      if (ids.size === ERD.maxRows) break;
      ids.add(row.id);
    }
    return box.rows.filter((row) => ids.has(row.id));
  }

  function rowPos(rowId: string): { box: ErdBox; y: number } | null {
    for (const b of layout.boxes) {
      const i = sourcePreview(b).findIndex((r) => r.id === rowId);
      if (i >= 0) {
        const y = b.y + ERD.headH + b.columns.length * ERD.colH + 10 + i * ERD.rowH + ERD.rowH / 2;
        return { box: b, y };
      }
    }
    return null;
  }

  const pair = current.matchedRowPair?.map(rowPos);
  const leftRow = pair?.[0];
  const rightRow = pair?.[1];
  const previousResults = new Set(scenario.steps[index - 1]?.resultRowsSnapshot?.map((row) => row.id));
  const hasNewResults = resultRows.some((row) => !previousResults.has(row.id));
  const flowPaths: { key: string; path: string; label: string; from: string; to: string; sourceId?: string; resultId?: string }[] = [];
  if (!previewOnly && resultBox && current.resultFlow) {
    for (const { sourceRowIds, resultRowId } of current.resultFlow) {
      const i = visibleResults.findIndex((row) => row.id === resultRowId);
      if (i < 0) continue;
      const y = resultBox.y + ERD.headH + resultBox.columns.length * ERD.colH + 10 + (i + .5) * ERD.rowH;
      for (const id of sourceRowIds) {
        const source = rowPos(id);
        if (source) flowPaths.push({ key: `${id}-${resultRowId}`, path: edgePath(source.box, source.y, resultBox, y), label: `${source.box.title} sample row contributes to this result row`, from: source.box.key, to: resultBox.key, sourceId: id, resultId: resultRowId });
      }
    }
  } else if (!previewOnly && resultBox && hasNewResults) {
    // No row-level provenance was authored for this step: show a table-level flow only.
    for (const box of layout.boxes.filter((b) => !b.isResult)) {
      flowPaths.push({ key: box.key, path: edgePath(box, box.y + ERD.headH / 2, resultBox, resultBox.y + ERD.headH / 2), label: `${box.title} is an input to this query result`, from: box.key, to: resultBox.key });
    }
  }
  const boxByKey = (k: string) => layout.boxes.find((b) => b.key === k)!;
  function columnConnected(box: string, name: string, r: { from: string; fromCol: string; to: string; toCol: string }) {
    return (r.from === box && r.fromCol === name) || (r.to === box && r.toCol === name);
  }
  const selectedRelations = layout.relations.filter((r) => selection?.kind === "table"
    ? r.from === selection.box || r.to === selection.box
    : selection?.kind === "column" && columnConnected(selection.box, selection.name, r));
  const selectedFlow = new Set(flowPaths.filter((flow) => selection?.kind === "row"
    ? (flow.from === selection.box && flow.sourceId === selection.id) || (flow.to === selection.box && flow.resultId === selection.id)
    : selection?.kind === "table" && (flow.from === selection.box || flow.to === selection.box)));
  const selectedMatch = selection?.kind === "row" && current.matchedRowPair?.includes(selection.id);
  const relatedRows = new Set<string>();
  if (selectedMatch) current.matchedRowPair?.forEach((id) => relatedRows.add(id));
  for (const { sourceId, resultId } of selectedFlow) {
    if (sourceId) relatedRows.add(sourceId);
    if (resultId) relatedRows.add(resultId);
  }
  const inspectorLines = [...new Set([
    ...selectedRelations.map((r) => `${r.kind === "foreign-key" ? "Foreign key" : "Query comparison"}: ${boxByKey(r.from).title}.${r.fromCol} → ${boxByKey(r.to).title}.${r.toCol}`),
    ...(selectedMatch ? [rejected ? "This row is part of a comparison that did not match." : "This row is paired with another row in this step."] : []),
    ...[...selectedFlow].map((flow) => flow.label),
  ])];

  return (
    <section className="sql3d-container erd-viewer" aria-label={previewOnly ? "Sample table preview" : "Animated ERD player"}>
      <div className="sql3d-header">
        <div className="sql3d-title-group">
          {!previewOnly && <span className="sql3d-status-dot" />}
          <h3 className="sql3d-title">{scenario.title.replace(/^3D Visual Simulation: /, "")}</h3>
        </div>
        <span className="erd-count">{previewOnly ? "Sample tables only" : `Step ${index + 1} of ${last + 1}`}</span>
      </div>
      <div ref={diagram} className="erd-diagram" tabIndex={0} role="group" aria-label="Schema diagram; scroll horizontally if needed"
        onKeyDown={(event) => { if (event.key === "Escape") setSelection(undefined); }}>
        <svg
          role="group"
          aria-label={`Query diagram with ${scenario.tables.map((table) => table.name).join(", ")}${resultBox ? " and Result" : ""}`}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          style={{
            display: "block",
            margin: "0 auto",
            width: "100%",
            maxWidth: layout.width,
            minWidth: Math.ceil(layout.width * 0.82),
            height: "auto",
            fontFamily: "ui-monospace, monospace",
          }}
        >
          {flowPaths.length > 0 && <defs>
            <marker id={arrowId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M 0 1 L 9 5 L 0 9 Z" fill="#22d3ee" />
            </marker>
          </defs>}
          {/* Schema relationships and query comparisons use different colors. */}
          {layout.relations.map((r, i) => {
            const a = boxByKey(r.from);
            const b = boxByKey(r.to);
            const ai = a.columns.findIndex((c) => c.name === r.fromCol);
            const bi = b.columns.findIndex((c) => c.name === r.toCol);
            return (
              <path
                key={i}
                className={r.kind === "query" ? "erd-query-edge" : "erd-key-edge"}
                data-inspected={selectedRelations.includes(r)}
                d={edgePath(a, colY(a, ai), b, colY(b, bi))}
                fill="none"
                stroke={r.kind === "query" ? "#60a5fa" : "#94a3b8"}
                strokeWidth={selectedRelations.includes(r) ? 3 : 1.8}
                strokeDasharray={r.kind === "query" ? "6 4" : undefined}
              >
                <title>{a.title}.{r.fromCol} → {b.title}.{r.toCol}</title>
              </path>
            );
          })}

          {/* table boxes */}
          {layout.boxes.map((b) => {
            const rowsTop = b.y + ERD.headH + b.columns.length * ERD.colH + 10;
            const rows = b.isResult ? resultRows : b.rows;
            const cap = b.isResult ? ERD.maxResultRows : ERD.maxRows;
            const visibleRows = b.isResult ? rows.slice(-cap) : sourcePreview(b);
            return (
              <g key={b.key}>
                <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="8" fill="#0f172a" stroke={b.color} strokeWidth="1.6" />
                <g className="erd-pick" {...inspect({ kind: "table", box: b.key }, `Inspect ${b.title} table`)}>
                  <path
                    d={`M ${b.x} ${b.y + ERD.headH} V ${b.y + 8} Q ${b.x} ${b.y} ${b.x + 8} ${b.y} H ${b.x + b.w - 8} Q ${b.x + b.w} ${b.y} ${b.x + b.w} ${b.y + 8} V ${b.y + ERD.headH} Z`}
                    fill={b.color}
                    opacity="0.32"
                  />
                  <rect className="erd-pick-target" x={b.x + 2} y={b.y + 2} width={b.w - 4} height={ERD.headH - 2} rx="6" />
                  <text x={b.x + 12} y={b.y + 22} fontSize="13" fontWeight="700" fill="#fff">
                    {b.title.length > 28 ? b.title.slice(0, 27) + "…" : b.title}
                  </text>
                </g>

                {b.columns.map((c, i) => (
                  <g key={c.name} className="erd-pick" data-related={selectedRelations.some((r) => columnConnected(b.key, c.name, r))}
                    {...inspect({ kind: "column", box: b.key, name: c.name }, `Inspect ${b.title}.${c.name}`)}>
                    <rect className="erd-pick-target" x={b.x + 4} y={colY(b, i) - ERD.colH / 2 + 1} width={b.w - 8} height={ERD.colH - 2} rx="4" />
                    <text x={b.x + 12} y={colY(b, i) + 4} fontSize="11.5" fill="#e2e8f0">
                      {c.isPrimary ? "PK " : c.isForeign ? "FK " : ""}
                      {c.name}
                    </text>
                    <text x={b.x + b.w - 12} y={colY(b, i) + 4} fontSize="10" fill="#9aafc5" textAnchor="end">
                      {c.sqlType ?? c.type}
                    </text>
                  </g>
                ))}

                {rows.length > 0 && (
                  <line x1={b.x + 8} x2={b.x + b.w - 8} y1={rowsTop - 5} y2={rowsTop - 5} stroke="#1e293b" />
                )}
                {visibleRows.map((r, i) => {
                  const y = rowsTop + i * ERD.rowH;
                  const on = b.isResult || active.has(r.id);
                  const color = b.isResult ? GREEN : rowColor;
                  const text = b.columns.map((c) => fmt(r.values[c.name])).join(" · ");
                  return (
                    <g key={r.id} className={b.isResult ? "erd-pick erd-result-row" : "erd-pick"} data-related={relatedRows.has(r.id)}
                      {...inspect({ kind: "row", box: b.key, id: r.id }, `Inspect ${b.title} row ${i + 1}: ${b.columns.map((c) => fmt(r.values[c.name])).join(", ")}`)}>
                      <title>{b.columns.map((c) => `${c.name}: ${r.values[c.name] ?? "NULL"}`).join(" · ")}</title>
                      <rect
                        className="erd-row-highlight"
                        x={b.x + 4}
                        y={y}
                        width={b.w - 8}
                        height={ERD.rowH - 2}
                        rx="4"
                        fill={on ? color : "transparent"}
                        fillOpacity={on ? 0.28 : 1}
                        stroke={on ? color : "none"}
                      />
                      <rect className="erd-pick-target" x={b.x + 4} y={y} width={b.w - 8} height={ERD.rowH - 2} rx="4" />
                      {on && !b.isResult && <rect key={index} className="erd-step-flash" x={b.x + 4} y={y} width={b.w - 8} height={ERD.rowH - 2} rx="4" fill={color} />}
                      <text x={b.x + 10} y={y + 13} fontSize="10.5" fill={on ? "#fff" : "#94a3b8"}>
                        {text.length > 32 ? text.slice(0, 31) + "…" : text}
                      </text>
                    </g>
                  );
                })}
                {rows.length > cap && (
                  <text x={b.x + 10} y={rowsTop + cap * ERD.rowH + 12} fontSize="10" fill="#94a3b8">
                    {b.isResult ? `Last ${cap} of ${rows.length} rows` : `+ ${rows.length - cap} more rows`}
                  </text>
                )}
              </g>
            );
          })}

          {/* match link between two matched rows */}
          {leftRow && rightRow && (
            <path
              key={index}
              className="erd-match-link"
              data-inspected={selectedMatch}
              d={edgePath(leftRow.box, leftRow.y, rightRow.box, rightRow.y)}
              pathLength={1}
              fill="none"
              stroke={rejected ? RED : GREEN}
              strokeWidth="2.4"
            />
          )}
          {flowPaths.map((flow) => (
            <path key={`${index}-${flow.key}`} className="erd-flow-arrow" data-inspected={selectedFlow.has(flow)} d={flow.path} pathLength={1}
              fill="none" stroke="#22d3ee" strokeWidth="2.4" markerEnd={`url(#${arrowId})`}>
              <title>{flow.label}</title>
            </path>
          ))}
        </svg>
      </div>
      {!previewOnly && (layout.relations.length > 0 || (leftRow && rightRow) || flowPaths.length > 0) && (
        <p className="erd-legend">
          {layout.relations.some((r) => r.kind === "foreign-key") && <span>Solid: foreign key</span>}
          {layout.relations.some((r) => r.kind === "query") && <span>Dashed: query comparison</span>}
          {leftRow && rightRow && <span>{rejected ? "Red: rows compared, no match" : "Green: rows paired in this step"}</span>}
          {flowPaths.length > 0 && <span className="erd-flow-key">Cyan arrows: {current.resultFlow ? "sample rows contributing to an output row" : "input tables → query result"}</span>}
        </p>
      )}
      <ErdInspector selection={selection} box={selectedBox} row={selectedRow}
        rowCount={selectedBox?.isResult ? resultRows.length : selectedBox?.rows.length ?? 0}
        lines={inspectorLines} onClear={() => { setSelection(undefined); diagram.current?.focus({ preventScroll: true }); }} />

      {!previewOnly && (
        <>
          <div className="sql3d-narration-box" aria-live={isPlaying ? "off" : "polite"}>
            <h4 className="sql3d-step-title">{current.title}</h4>
            <p className="sql3d-narration-text">{current.narration}</p>
            {current.sqlSnippet && <pre className="erd-sql"><code>{current.sqlSnippet}</code></pre>}
          </div>
          <div className="sql3d-controls-bar">
            <div className="sql3d-btn-group">
              <button type="button" className="sql3d-btn" onClick={() => goTo(0)}>Restart</button>
              <button type="button" className="sql3d-btn" disabled={index === 0} onClick={() => goTo(index - 1)}>Prev</button>
              <button type="button" className="sql3d-btn sql3d-btn-primary" disabled={last === 0} onClick={() => {
                if (isPlaying) setPlaying(false);
                else {
                  setSelection((item) => item?.kind === "row" ? undefined : item);
                  if (index === last) setStep(0);
                  setPlaying(true);
                }
              }}>{isPlaying ? "Pause" : index === last ? "Replay" : "Play"}</button>
              <button type="button" className="sql3d-btn" disabled={index === last} onClick={() => goTo(index + 1)}>Next</button>
            </div>
            <input className="erd-scrubber" type="range" min={1} max={last + 1} value={index + 1}
              disabled={last === 0} aria-label="ERD playback step" onChange={(event) => goTo(Number(event.target.value) - 1)} />
          </div>
        </>
      )}
    </section>
  );
}
