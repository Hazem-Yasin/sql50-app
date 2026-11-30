"use client";

/**
 * ProblemViewer.tsx
 *
 * Shared execution viewer for detail pages. The SVG ERD is available by
 * default; the heavy Three.js view loads only when selected.
 */

import dynamic from "next/dynamic";
import { useState } from "react";
import type { ConceptScenario } from "@/components/sql-3d-engine/concept-scenarios";
import { ErdViewer } from "@/components/sql-3d-engine/ErdViewer";

// Dynamically import the full 3D viewer — skips SSR entirely
const Sql3DViewer = dynamic(
  () =>
    import("@/components/sql-3d-engine/Sql3DViewer").then((m) => ({
      default: m.Sql3DViewer,
    })),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          height: "420px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "10px",
          color: "var(--muted)",
          fontSize: "0.9rem",
          fontFamily: "ui-monospace, monospace",
        }}
      >
        Loading 3D Visualizer…
      </div>
    ),
  }
);

export function ProblemViewer({ erdScenario, scenario, previewOnly = false }: {
  erdScenario: ConceptScenario;
  scenario?: ConceptScenario;
  previewOnly?: boolean;
}) {
  const [view, setView] = useState<"erd" | "3d">("erd");

  return (
    <>
      {scenario && (
        <div className="execution-views" role="group" aria-label="Execution view">
          <button type="button" aria-pressed={view === "erd"} onClick={() => setView("erd")}>Animated ERD</button>
          <button type="button" aria-pressed={view === "3d"} onClick={() => setView("3d")}>3D view</button>
        </div>
      )}
      {view === "3d" && scenario ? (
        <Sql3DViewer
          title={scenario.title}
          customTables={scenario.tables}
          outputColumns={scenario.outputColumns}
          outputPosition={scenario.outputPosition}
          customSteps={scenario.steps}
        />
      ) : <ErdViewer scenario={erdScenario} previewOnly={previewOnly} />}
    </>
  );
}
