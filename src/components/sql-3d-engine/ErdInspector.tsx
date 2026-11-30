import type { KeyboardEvent } from "react";
import type { ErdBox } from "./erd-layout";
import type { TableRow } from "./types";

export type ErdSelection =
  | { kind: "table"; box: string }
  | { kind: "column"; box: string; name: string }
  | { kind: "row"; box: string; id: string };

export function pickable(label: string, pressed: boolean, onPick: () => void) {
  return {
    role: "button",
    tabIndex: 0,
    "aria-label": label,
    "aria-pressed": pressed,
    onClick: onPick,
    onKeyDown(event: KeyboardEvent<SVGGElement>) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (!event.repeat) onPick();
      }
    },
  };
}

export function ErdInspector({ selection, box, row, rowCount, lines, onClear }: {
  selection?: ErdSelection;
  box?: ErdBox;
  row?: TableRow;
  rowCount: number;
  lines: string[];
  onClear: () => void;
}) {
  const column = selection?.kind === "column" ? box?.columns.find((c) => c.name === selection.name) : undefined;
  const title = column ? `${box?.title}.${column.name}` : row ? `${box?.title} · Row details` : box?.title;

  return (
    <div className="erd-inspector" aria-label="Diagram inspector">
      <div role="status">
        {!box ? <p>Click or tap a table header, column, or row to inspect it. You can also use Tab and Enter.</p> : (
          <>
            <p><strong>{title}</strong></p>
            {column && <p>{column.sqlType ?? column.type}{column.isPrimary ? " · Primary key" : ""}{column.isForeign ? " · Foreign key" : ""}</p>}
            {selection?.kind === "table" && <p>{box.columns.length} columns · {rowCount} {box.isResult ? "result rows at this step" : "sample rows"}</p>}
            {row && <dl>{box.columns.map(({ name }) => (
              <div key={name}><dt>{name}</dt><dd>{String(row.values[name] ?? "NULL")}</dd></div>
            ))}</dl>}
            {lines.length > 0 && <ul>{lines.map((line) => <li key={line}>{line}</li>)}</ul>}
          </>
        )}
      </div>
      {box && <button type="button" className="sql3d-btn" onClick={onClear}>Clear selection</button>}
    </div>
  );
}